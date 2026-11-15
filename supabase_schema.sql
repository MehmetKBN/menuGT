-- ============================================================================
-- menuGT - Yerel İşletmeler İçin Hızlı Menü / Katalog Oluşturucu
-- Veritabanı Şeması, İndeksler, Kota Trigger'ları, RLS Politikaları ve Storage
-- ============================================================================

-- UUID üretimi için gerekli eklenti
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABLOLARIN OLUŞTURULMASI VE VERİ BÜTÜNLÜĞÜ (CHECK & UNIQUE)
-- ============================================================================

-- 1.1. businesses (İşletmeler Tablosu)
CREATE TABLE IF NOT EXISTS public.businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE CONSTRAINT businesses_slug_format_check CHECK (slug ~ '^[a-z0-9-]+$' AND pg_catalog.char_length(slug) >= 2 AND pg_catalog.char_length(slug) <= 60),
    logo_url TEXT,
    template_id TEXT NOT NULL DEFAULT 'minimal' CHECK (template_id IN ('minimal', 'visual_grid', 'dark_pub')),
    theme_color TEXT NOT NULL DEFAULT '#EA580C',
    wifi_name TEXT,
    wifi_password TEXT,
    instagram_username TEXT,
    working_hours TEXT,
    currency TEXT NOT NULL DEFAULT '₺',
    plan_tier TEXT NOT NULL DEFAULT 'free',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_businesses_slug ON public.businesses(slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_businesses_user_id ON public.businesses(user_id);

-- 1.2. categories (Kategoriler Tablosu)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL CONSTRAINT categories_name_length_check CHECK (pg_catalog.char_length(name) >= 1 AND pg_catalog.char_length(name) <= 100),
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true
);

CREATE INDEX IF NOT EXISTS idx_categories_business_id ON public.categories(business_id);
CREATE INDEX IF NOT EXISTS idx_categories_sort_order ON public.categories(business_id, sort_order);

-- 1.3. products (Ürünler Tablosu)
CREATE TABLE IF NOT EXISTS public.products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID NOT NULL REFERENCES public.categories(id) ON DELETE CASCADE,
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL CONSTRAINT products_name_length_check CHECK (pg_catalog.char_length(name) >= 1 AND pg_catalog.char_length(name) <= 150),
    description TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CONSTRAINT products_price_range_check CHECK (price >= 0 AND price <= 9999999.99),
    image_url TEXT,
    is_available BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_products_business_id ON public.products(business_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON public.products(category_id, sort_order);

-- ============================================================================
-- 2. SÜTUN BAZLI YETKİLENDİRME (COLUMN-LEVEL PRIVILEGES) VE TABLO İZİNLERİ
-- ============================================================================
REVOKE SELECT ON public.businesses FROM anon;

GRANT SELECT (
    id,
    business_name,
    slug,
    logo_url,
    template_id,
    theme_color,
    currency,
    wifi_name,
    wifi_password,
    instagram_username,
    working_hours,
    created_at
) ON public.businesses TO anon;

GRANT SELECT ON public.categories, public.products TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.businesses, public.categories, public.products TO authenticated;

-- ============================================================================
-- 3. GÜVENLİ İŞLETME SAHİPLİĞİ DOĞRULAMA FONKSİYONU (is_business_owner)
-- ============================================================================
CREATE OR REPLACE FUNCTION public.is_business_owner(p_business_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = ''
STABLE
AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.businesses b
        WHERE b.id = p_business_id
          AND b.user_id = auth.uid()
    );
$$;

REVOKE ALL ON FUNCTION public.is_business_owner(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_business_owner(uuid) TO anon, authenticated;

-- ============================================================================
-- 4. TAM NİTELEMELİ (search_path = '') SECURITY DEFINER TRIGGER FONKSİYONLARI
-- ============================================================================

-- 4.1. Değiştirilemez İşletme Alanları Koruması (plan_tier, slug, user_id)
CREATE OR REPLACE FUNCTION public.protect_business_immutable_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    jwt_role TEXT := COALESCE(
        NULLIF(pg_catalog.current_setting('request.jwt.claim.role', true), ''),
        (NULLIF(pg_catalog.current_setting('request.jwt.claims', true), '')::pg_catalog.jsonb ->> 'role'),
        ''
    );
    is_client_request BOOLEAN := (
        auth.uid() IS NOT NULL
        OR jwt_role IN ('anon', 'authenticated')
        OR SESSION_USER IN ('anon', 'authenticated')
        OR CURRENT_USER IN ('anon', 'authenticated')
    );
BEGIN
    IF is_client_request THEN
        IF TG_OP = 'INSERT' THEN
            NEW.plan_tier := 'free';
        ELSIF TG_OP = 'UPDATE' THEN
            IF NEW.user_id IS DISTINCT FROM OLD.user_id
               OR NEW.slug IS DISTINCT FROM OLD.slug
               OR NEW.plan_tier IS DISTINCT FROM OLD.plan_tier THEN
                RAISE EXCEPTION 'Güvenlik ihlali: user_id, slug ve plan_tier alanları istemci tarafından değiştirilemez.'
                    USING ERRCODE = '42501';
            END IF;
            NEW.user_id := OLD.user_id;
            NEW.slug := OLD.slug;
            NEW.plan_tier := OLD.plan_tier;
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_business_immutable_fields ON public.businesses;
CREATE TRIGGER trg_protect_business_immutable_fields
    BEFORE INSERT OR UPDATE ON public.businesses
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_business_immutable_fields();

REVOKE ALL ON FUNCTION public.protect_business_immutable_fields() FROM PUBLIC, anon, authenticated;

-- 4.2. Maksimum 15 Kategori Kotası Trigger'ı (FOR UPDATE Eşzamanlılık Kilidi İle)
CREATE OR REPLACE FUNCTION public.enforce_category_quota()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    current_count INTEGER;
BEGIN
    PERFORM 1
    FROM public.businesses
    WHERE id = NEW.business_id
    FOR UPDATE;

    SELECT COUNT(*) INTO current_count
    FROM public.categories
    WHERE business_id = NEW.business_id;

    IF current_count >= 15 THEN
        RAISE EXCEPTION 'Maksimum kategori sınırına (15 kategori) ulaştınız.'
            USING ERRCODE = 'P0001';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_category_quota ON public.categories;
CREATE TRIGGER trg_enforce_category_quota
    BEFORE INSERT ON public.categories
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_category_quota();

REVOKE ALL ON FUNCTION public.enforce_category_quota() FROM PUBLIC, anon, authenticated;

-- 4.3. Maksimum 100 Ürün Kotası Trigger'ı (FOR UPDATE Eşzamanlılık Kilidi İle)
CREATE OR REPLACE FUNCTION public.enforce_product_quota()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    current_count INTEGER;
BEGIN
    PERFORM 1
    FROM public.businesses
    WHERE id = NEW.business_id
    FOR UPDATE;

    SELECT COUNT(*) INTO current_count
    FROM public.products
    WHERE business_id = NEW.business_id;

    IF current_count >= 100 THEN
        RAISE EXCEPTION 'Maksimum ürün sınırına (100 ürün) ulaştınız.'
            USING ERRCODE = 'P0001';
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_product_quota ON public.products;
CREATE TRIGGER trg_enforce_product_quota
    BEFORE INSERT ON public.products
    FOR EACH ROW
    EXECUTE FUNCTION public.enforce_product_quota();

REVOKE ALL ON FUNCTION public.enforce_product_quota() FROM PUBLIC, anon, authenticated;

-- ============================================================================
-- 5. ROW LEVEL SECURITY (RLS) GÜVENLİK POLİTİKALARI
-- ============================================================================
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
    pol record;
BEGIN
    FOR pol IN
        SELECT policyname, tablename
        FROM pg_catalog.pg_policies
        WHERE schemaname = 'public'
          AND tablename IN ('businesses', 'categories', 'products')
    LOOP
        EXECUTE pg_catalog.format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
    END LOOP;
END $$;

-- 5.1. businesses Tablosu Politikaları
CREATE POLICY "Herkes isletmeleri gorebilir"
    ON public.businesses
    FOR SELECT
    USING (true);

CREATE POLICY "Kullanicilar kendi isletmelerini olusturabilir"
    ON public.businesses
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Kullanicilar kendi isletmelerini guncelleyebilir"
    ON public.businesses
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Kullanicilar kendi isletmelerini silebilir"
    ON public.businesses
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- 5.2. categories Tablosu Politikaları
CREATE POLICY "Herkes kategorileri gorebilir"
    ON public.categories
    FOR SELECT
    USING (
        is_active = true
        OR public.is_business_owner(business_id)
    );

CREATE POLICY "Isletme sahibi kategori ekleyebilir"
    ON public.categories
    FOR INSERT
    TO authenticated
    WITH CHECK (public.is_business_owner(business_id));

CREATE POLICY "Isletme sahibi kategoriyi guncelleyebilir"
    ON public.categories
    FOR UPDATE
    TO authenticated
    USING (public.is_business_owner(business_id))
    WITH CHECK (public.is_business_owner(business_id));

CREATE POLICY "Isletme sahibi kategoriyi silebilir"
    ON public.categories
    FOR DELETE
    TO authenticated
    USING (public.is_business_owner(business_id));

-- 5.3. products Tablosu Politikaları
CREATE POLICY "Herkes urunleri gorebilir"
    ON public.products
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.categories c
            WHERE c.id = products.category_id
              AND c.business_id = products.business_id
              AND c.is_active = true
        )
        OR public.is_business_owner(business_id)
    );

CREATE POLICY "Isletme sahibi urun ekleyebilir"
    ON public.products
    FOR INSERT
    TO authenticated
    WITH CHECK (
        public.is_business_owner(business_id)
        AND EXISTS (
            SELECT 1 FROM public.categories c
            WHERE c.id = products.category_id
              AND c.business_id = products.business_id
        )
    );

CREATE POLICY "Isletme sahibi urunu guncelleyebilir"
    ON public.products
    FOR UPDATE
    TO authenticated
    USING (public.is_business_owner(business_id))
    WITH CHECK (
        public.is_business_owner(business_id)
        AND EXISTS (
            SELECT 1 FROM public.categories c
            WHERE c.id = products.category_id
              AND c.business_id = products.business_id
        )
    );

CREATE POLICY "Isletme sahibi urunu silebilir"
    ON public.products
    FOR DELETE
    TO authenticated
    USING (public.is_business_owner(business_id));

-- ============================================================================
-- 6. SUPABASE STORAGE (menu-images BUCKET VE SIKI KLASÖR SAHİPLİĞİ YETKİLERİ)
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'menu-images',
    'menu-images',
    true,
    5242880,
    ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

DROP POLICY IF EXISTS "Herkes menu gorsellerini gorebilir" ON storage.objects;
CREATE POLICY "Herkes menu gorsellerini gorebilir"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'menu-images');

DROP POLICY IF EXISTS "Giris yapmis kullanicilar gorsel yukleyebilir" ON storage.objects;
CREATE POLICY "Giris yapmis kullanicilar gorsel yukleyebilir"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'menu-images'
        AND auth.uid() IS NOT NULL
        AND CASE
            WHEN (storage.foldername(name))[1] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
            THEN public.is_business_owner(((storage.foldername(name))[1])::uuid)
            ELSE false
        END
    );

DROP POLICY IF EXISTS "Kullanicilar kendi gorsellerini guncelleyebilir" ON storage.objects;
CREATE POLICY "Kullanicilar kendi gorsellerini guncelleyebilir"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'menu-images'
        AND auth.uid() IS NOT NULL
        AND CASE
            WHEN (storage.foldername(name))[1] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
            THEN public.is_business_owner(((storage.foldername(name))[1])::uuid)
            ELSE false
        END
    )
    WITH CHECK (
        bucket_id = 'menu-images'
        AND auth.uid() IS NOT NULL
        AND CASE
            WHEN (storage.foldername(name))[1] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
            THEN public.is_business_owner(((storage.foldername(name))[1])::uuid)
            ELSE false
        END
    );

DROP POLICY IF EXISTS "Kullanicilar kendi gorsellerini silebilir" ON storage.objects;
CREATE POLICY "Kullanicilar kendi gorsellerini silebilir"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'menu-images'
        AND auth.uid() IS NOT NULL
        AND CASE
            WHEN (storage.foldername(name))[1] ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
            THEN public.is_business_owner(((storage.foldername(name))[1])::uuid)
            ELSE false
        END
    );
