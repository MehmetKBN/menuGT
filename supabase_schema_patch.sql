-- ============================================================================
-- menuGT - Veritabanı Güvenlik, Kota ve Storage Yaması (Patch)
-- Mevcut verilerinizi SİLMEDEN doğrudan Supabase SQL Editor'de çalıştırabilirsiniz.
-- ============================================================================

-- 1. SLUG FORMAT KISITLAMASI (Sadece küçük harf, rakam ve tire, 2-60 karakter)
ALTER TABLE public.businesses
DROP CONSTRAINT IF EXISTS businesses_slug_format_check;

ALTER TABLE public.businesses
ADD CONSTRAINT businesses_slug_format_check
CHECK (slug ~ '^[a-z0-9-]+$' AND char_length(slug) >= 2 AND char_length(slug) <= 60);

-- ============================================================================
-- 2. DEĞİŞTİRİLEMEZ ALAN KORUMASI (slug, plan_tier, user_id)
-- Kullanıcının tarayıcı konsolundan kendi paketini (plan_tier) veya sabit
-- menü linkini (slug) değiştirmesini veritabanı seviyesinde engeller.
-- ============================================================================
CREATE OR REPLACE FUNCTION public.protect_business_immutable_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- İstemci (authenticated user) tarafından yapılan güncellemelerde
    -- user_id, slug ve plan_tier alanlarını eski değerlerinde kilitle:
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

-- ============================================================================
-- 3. KATEGORİ KOTASI TRIGGER'I (Maksimum 15 Kategori / İşletme)
-- ============================================================================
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

-- ============================================================================
-- 4. ÜRÜN KOTASI TRIGGER'I (Maksimum 100 Ürün / İşletme)
-- ============================================================================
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
-- 5. GÜÇLENDİRİLMİŞ ÜRÜN RLS POLİTİKALARI (Kategori - İşletme Eşleşme Doğrulaması)
-- ============================================================================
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

-- ============================================================================
-- 6. GÜÇLENDİRİLMİŞ STORAGE (menu-images) KLASÖR SAHİPLİĞİ POLİTİKALARI
-- Sadece ilgili işletmenin sahibi kendi {business_id}/... klasörüne yükleme ve silme yapabilir
-- ============================================================================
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

