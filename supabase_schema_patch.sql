-- ============================================================================
-- menuGT - Veritabanı Güvenlik, Kota, RLS ve Sütun Yetki Yaması (v4 - Final)
-- Mevcut verilerinizi SİLMEDEN doğrudan Supabase SQL Editor'de çalıştırabilirsiniz.
-- ============================================================================

-- ============================================================================
-- 1. VERİ BÜTÜNLÜĞÜ, NOT NULL VE FORMAT KISITLAMALARI (CHECK & UNIQUE)
-- ============================================================================

-- Zorunlu NOT NULL kısıtlamaları
ALTER TABLE public.businesses ALTER COLUMN slug SET NOT NULL;
ALTER TABLE public.categories ALTER COLUMN name SET NOT NULL;
ALTER TABLE public.products ALTER COLUMN name SET NOT NULL;
ALTER TABLE public.products ALTER COLUMN price SET NOT NULL;

-- 1.1. businesses: slug benzersizlik (UNIQUE) ve format kontrolü
CREATE UNIQUE INDEX IF NOT EXISTS idx_businesses_slug ON public.businesses(slug);

ALTER TABLE public.businesses
DROP CONSTRAINT IF EXISTS businesses_slug_format_check;

ALTER TABLE public.businesses
ADD CONSTRAINT businesses_slug_format_check
CHECK (slug ~ '^[a-z0-9-]+$' AND pg_catalog.char_length(slug) >= 2 AND pg_catalog.char_length(slug) <= 60);

-- 1.2. categories: isim uzunluğu kontrolü (1 - 100 karakter)
ALTER TABLE public.categories
DROP CONSTRAINT IF EXISTS categories_name_length_check;

ALTER TABLE public.categories
ADD CONSTRAINT categories_name_length_check
CHECK (pg_catalog.char_length(name) >= 1 AND pg_catalog.char_length(name) <= 100);

-- 1.3. products: negatif fiyat engeli (0 - 9.999.999,99) ve isim uzunluğu (1 - 150 karakter)
ALTER TABLE public.products
DROP CONSTRAINT IF EXISTS products_price_range_check;

ALTER TABLE public.products
ADD CONSTRAINT products_price_range_check
CHECK (price >= 0 AND price <= 9999999.99);

ALTER TABLE public.products
DROP CONSTRAINT IF EXISTS products_name_length_check;

ALTER TABLE public.products
ADD CONSTRAINT products_name_length_check
CHECK (pg_catalog.char_length(name) >= 1 AND pg_catalog.char_length(name) <= 150);

-- ============================================================================
-- 2. SÜTUN BAZLI YETKİLENDİRME (COLUMN-LEVEL PRIVILEGES) VE TABLO İZİNLERİ
-- Anonim (anon) rolünün businesses tablosundaki user_id ve plan_tier sütunlarını
-- doğrudan REST API üzerinden okumasını engeller (42501 permission denied).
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
-- anon rolünün businesses.user_id sütununa doğrudan SELECT yetkisi olmadığı için,
-- RLS politikaları içinde yetki hatası (42501) oluşmadan sahiplik kontrolü sağlar.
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
            -- İstemci dışarıdan 'pro' vb. gönderse bile her zaman 'free' olarak kaydedilir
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
    -- Eşzamanlılık (Race Condition) kilidi: Önce ilgili işletme satırını transaction boyunca kilitle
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
    -- Eşzamanlılık (Race Condition) kilidi: Tutarlı kilit sırası için önce public.businesses satırını kilitle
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
-- 5. ESKİ ÇAKIŞAN RLS POLİTİKALARININ TAM TEMİZLİĞİ VE SERTLEŞTİRİLMİŞ RLS
-- ============================================================================
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Tablolardaki unutulmuş/eski tüm politikaları dinamik olarak temizle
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

-- 5.1. businesses Politikaları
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

-- 5.2. categories Politikaları
-- Anonim ziyaretçiler YALNIZCA is_active = true olanları görebilir.
-- İşletme sahibi ise public.is_business_owner(business_id) ile kendi işletmesinin tüm kategorilerini görebilir.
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

-- 5.3. products Politikaları
-- Anonim ziyaretçiler YALNIZCA bağlı olduğu kategorisi aktif (c.is_active = true) olan ürünleri görebilir.
-- İşletme sahibi ise public.is_business_owner(business_id) ile kendi işletmesinin tüm ürünlerini görebilir.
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
-- 6. STORAGE (menu-images) SIKI KLASÖR SAHİPLİĞİ POLİTİKALARI
-- auth.uid() = owner kaldırılarak yalnızca public.is_business_owner(...) zorunlu kılındı.
-- ============================================================================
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
