-- ============================================================================
-- menuGT - Yerel İşletmeler İçin Hızlı Menü / Katalog Oluşturucu
-- Veritabanı Şeması, İndeksler, Kota Trigger'ları, RLS Politikaları ve Storage
-- ============================================================================

-- UUID üretimi için gerekli eklenti
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. TABLOLARIN OLUŞTURULMASI
-- ============================================================================

-- 1.1. businesses (İşletmeler Tablosu)
CREATE TABLE IF NOT EXISTS public.businesses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    business_name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE CONSTRAINT businesses_slug_format_check CHECK (slug ~ '^[a-z0-9-]+$' AND char_length(slug) >= 2 AND char_length(slug) <= 60),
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

-- Hızlı menü erişimi (/m/:slug) ve kullanıcı sorguları için indeksler
CREATE UNIQUE INDEX IF NOT EXISTS idx_businesses_slug ON public.businesses(slug);
CREATE UNIQUE INDEX IF NOT EXISTS idx_businesses_user_id ON public.businesses(user_id);

-- 1.2. categories (Kategoriler Tablosu)
CREATE TABLE IF NOT EXISTS public.categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    business_id UUID NOT NULL REFERENCES public.businesses(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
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
    name TEXT NOT NULL,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    image_url TEXT,
    is_available BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_products_business_id ON public.products(business_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_sort_order ON public.products(category_id, sort_order);

-- ============================================================================
-- 2. VERİTABANI SEVİYESİ KOTA VE GÜVENLİK TRIGGER'LARI
-- ============================================================================

-- 2.1. Değiştirilemez İşletme Alanları Koruması (slug, plan_tier, user_id)
CREATE OR REPLACE FUNCTION public.protect_business_immutable_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    IF auth.uid() IS NOT NULL THEN
        NEW.user_id := OLD.user_id;
        NEW.slug := OLD.slug;
        NEW.plan_tier := OLD.plan_tier;
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_protect_business_immutable_fields ON public.businesses;
CREATE TRIGGER trg_protect_business_immutable_fields
    BEFORE UPDATE ON public.businesses
    FOR EACH ROW
    EXECUTE FUNCTION public.protect_business_immutable_fields();

-- 2.2. Maksimum 15 Kategori Kotası Trigger'ı
CREATE OR REPLACE FUNCTION public.enforce_category_quota()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_count INTEGER;
BEGIN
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

-- 2.3. Maksimum 100 Ürün Kotası Trigger'ı
CREATE OR REPLACE FUNCTION public.enforce_product_quota()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    current_count INTEGER;
BEGIN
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

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS) GÜVENLİK POLİTİKALARI
-- ============================================================================

-- Tablolarda RLS'i aktif et
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- 3.1. businesses Tablosu Politikaları
-- ----------------------------------------------------------------------------

-- Herkes (anonim müşteriler dahil) işletme bilgilerini okuyabilir
DROP POLICY IF EXISTS "Herkes isletmeleri gorebilir" ON public.businesses;
CREATE POLICY "Herkes isletmeleri gorebilir"
    ON public.businesses
    FOR SELECT
    USING (true);

-- Sadece giriş yapmış kullanıcı kendi adına işletme ekleyebilir (1 Hesap = 1 İşletme UNIQUE ile korunur)
DROP POLICY IF EXISTS "Kullanicilar kendi isletmelerini olusturabilir" ON public.businesses;
CREATE POLICY "Kullanicilar kendi isletmelerini olusturabilir"
    ON public.businesses
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- Sadece işletme sahibi kendi işletmesini güncelleyebilir
DROP POLICY IF EXISTS "Kullanicilar kendi isletmelerini guncelleyebilir" ON public.businesses;
CREATE POLICY "Kullanicilar kendi isletmelerini guncelleyebilir"
    ON public.businesses
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Sadece işletme sahibi kendi işletmesini silebilir
DROP POLICY IF EXISTS "Kullanicilar kendi isletmelerini silebilir" ON public.businesses;
CREATE POLICY "Kullanicilar kendi isletmelerini silebilir"
    ON public.businesses
    FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- ----------------------------------------------------------------------------
-- 3.2. categories Tablosu Politikaları
-- ----------------------------------------------------------------------------

-- Herkes kategorileri okuyabilir
DROP POLICY IF EXISTS "Herkes kategorileri gorebilir" ON public.categories;
CREATE POLICY "Herkes kategorileri gorebilir"
    ON public.categories
    FOR SELECT
    USING (true);

-- Sadece ilgili işletmenin sahibi kategori ekleyebilir
DROP POLICY IF EXISTS "Isletme sahibi kategori ekleyebilir" ON public.categories;
CREATE POLICY "Isletme sahibi kategori ekleyebilir"
    ON public.categories
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = categories.business_id
              AND b.user_id = auth.uid()
        )
    );

-- Sadece ilgili işletmenin sahibi kategoriyi güncelleyebilir
DROP POLICY IF EXISTS "Isletme sahibi kategoriyi guncelleyebilir" ON public.categories;
CREATE POLICY "Isletme sahibi kategoriyi guncelleyebilir"
    ON public.categories
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = categories.business_id
              AND b.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = categories.business_id
              AND b.user_id = auth.uid()
        )
    );

-- Sadece ilgili işletmenin sahibi kategoriyi silebilir
DROP POLICY IF EXISTS "Isletme sahibi kategoriyi silebilir" ON public.categories;
CREATE POLICY "Isletme sahibi kategoriyi silebilir"
    ON public.categories
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = categories.business_id
              AND b.user_id = auth.uid()
        )
    );

-- ----------------------------------------------------------------------------
-- 3.3. products Tablosu Politikaları
-- ----------------------------------------------------------------------------

-- Herkes ürünleri okuyabilir
DROP POLICY IF EXISTS "Herkes urunleri gorebilir" ON public.products;
CREATE POLICY "Herkes urunleri gorebilir"
    ON public.products
    FOR SELECT
    USING (true);

-- Sadece ilgili işletmenin sahibi, kendi işletmesine ait bir kategoriye ürün ekleyebilir
DROP POLICY IF EXISTS "Isletme sahibi urun ekleyebilir" ON public.products;
CREATE POLICY "Isletme sahibi urun ekleyebilir"
    ON public.products
    FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = products.business_id
              AND b.user_id = auth.uid()
        )
        AND EXISTS (
            SELECT 1 FROM public.categories c
            WHERE c.id = products.category_id
              AND c.business_id = products.business_id
        )
    );

-- Sadece ilgili işletmenin sahibi ürünü güncelleyebilir
DROP POLICY IF EXISTS "Isletme sahibi urunu guncelleyebilir" ON public.products;
CREATE POLICY "Isletme sahibi urunu guncelleyebilir"
    ON public.products
    FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = products.business_id
              AND b.user_id = auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = products.business_id
              AND b.user_id = auth.uid()
        )
        AND EXISTS (
            SELECT 1 FROM public.categories c
            WHERE c.id = products.category_id
              AND c.business_id = products.business_id
        )
    );

-- Sadece ilgili işletmenin sahibi ürünü silebilir
DROP POLICY IF EXISTS "Isletme sahibi urunu silebilir" ON public.products;
CREATE POLICY "Isletme sahibi urunu silebilir"
    ON public.products
    FOR DELETE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id = products.business_id
              AND b.user_id = auth.uid()
        )
    );

-- ============================================================================
-- 4. SUPABASE STORAGE (menu-images BUCKET VE YETKİLERİ)
-- ============================================================================

-- 'menu-images' adında herkese açık (public) bucket oluştur
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'menu-images',
    'menu-images',
    true,
    5242880, -- Maksimum 5MB sunucu sınırı (İstemcide 400-500KB WebP olarak sıkıştırılır)
    ARRAY['image/webp', 'image/jpeg', 'image/png', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage nesneleri için politikalar:
-- 1) Herkes 'menu-images' içindeki görselleri görüntüleyebilir
DROP POLICY IF EXISTS "Herkes menu gorsellerini gorebilir" ON storage.objects;
CREATE POLICY "Herkes menu gorsellerini gorebilir"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'menu-images');

-- 2) Giriş yapmış kullanıcılar sadece kendi işletme klasörlerine ({business_id}/...) görsel yükleyebilir
DROP POLICY IF EXISTS "Giris yapmis kullanicilar gorsel yukleyebilir" ON storage.objects;
CREATE POLICY "Giris yapmis kullanicilar gorsel yukleyebilir"
    ON storage.objects
    FOR INSERT
    TO authenticated
    WITH CHECK (
        bucket_id = 'menu-images'
        AND auth.uid() IS NOT NULL
        AND EXISTS (
            SELECT 1 FROM public.businesses b
            WHERE b.id::text = (storage.foldername(name))[1]
              AND b.user_id = auth.uid()
        )
    );

-- 3) Giriş yapmış kullanıcılar kendi işletme görsellerini güncelleyebilir
DROP POLICY IF EXISTS "Kullanicilar kendi gorsellerini guncelleyebilir" ON storage.objects;
CREATE POLICY "Kullanicilar kendi gorsellerini guncelleyebilir"
    ON storage.objects
    FOR UPDATE
    TO authenticated
    USING (
        bucket_id = 'menu-images'
        AND (
            auth.uid() = owner
            OR EXISTS (
                SELECT 1 FROM public.businesses b
                WHERE b.id::text = (storage.foldername(name))[1]
                  AND b.user_id = auth.uid()
            )
        )
    )
    WITH CHECK (
        bucket_id = 'menu-images'
        AND (
            auth.uid() = owner
            OR EXISTS (
                SELECT 1 FROM public.businesses b
                WHERE b.id::text = (storage.foldername(name))[1]
                  AND b.user_id = auth.uid()
            )
        )
    );

-- 4) Giriş yapmış kullanıcılar kendi işletme görsellerini silebilir
DROP POLICY IF EXISTS "Kullanicilar kendi gorsellerini silebilir" ON storage.objects;
CREATE POLICY "Kullanicilar kendi gorsellerini silebilir"
    ON storage.objects
    FOR DELETE
    TO authenticated
    USING (
        bucket_id = 'menu-images'
        AND (
            auth.uid() = owner
            OR EXISTS (
                SELECT 1 FROM public.businesses b
                WHERE b.id::text = (storage.foldername(name))[1]
                  AND b.user_id = auth.uid()
            )
        )
    );
