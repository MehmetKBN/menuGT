-- ============================================================================
-- menuGT - GERÇEK ROL SİMÜLASYONLU (SET LOCAL ROLE) GÜVENLİK DOĞRULAMA BETİĞİ
-- Canlı veritabanında hiçbir kalıcı değişiklik bırakmaz (BEGIN; ... ROLLBACK;).
-- Tüm istisnalar (Exceptions) spesifik SQLSTATE kodlarıyla doğrulanır.
-- ============================================================================
BEGIN;

CREATE TEMP TABLE _security_audit_results (
    test_no INT PRIMARY KEY,
    test_kategorisi TEXT,
    test_senaryosu TEXT,
    beklenen_davranis TEXT,
    gerceklesen_kanit TEXT,
    durum TEXT
);

GRANT ALL ON TABLE _security_audit_results TO anon, authenticated;

DO $$
DECLARE
    v_user_a UUID := gen_random_uuid();
    v_user_b UUID := gen_random_uuid();
    v_biz_a UUID;
    v_biz_b UUID;
    v_cat_active UUID;
    v_cat_hidden UUID;
    v_prod_active UUID;
    v_prod_hidden UUID;

    v_anon_active_cats INT;
    v_anon_hidden_cats INT;
    v_anon_active_prods INT;
    v_anon_hidden_prods INT;
    v_leak_val TEXT;

    v_userb_hidden_cats INT;
    v_userb_updated_rows INT;
    v_userb_deleted_rows INT;

    v_usera_total_cats INT;
    v_actual_plan_a TEXT;

    v_inserted_products INT := 0;
    v_quota_rejected_p0001 INT := 0;
    v_unexpected_errors INT := 0;
    v_last_error_msg TEXT := '';
    i INT;
BEGIN
    -- ========================================================================
    -- HAZIRLIK: İki farklı test kullanıcısı (User A ve User B) oluştur
    -- ========================================================================
    INSERT INTO auth.users (id, email, raw_app_meta_data, raw_user_meta_data, aud, role, created_at, updated_at)
    VALUES
        (v_user_a, 'auditor-user-a@menugt.local', '{}', '{}', 'authenticated', 'authenticated', NOW(), NOW()),
        (v_user_b, 'auditor-user-b@menugt.local', '{}', '{}', 'authenticated', 'authenticated', NOW(), NOW());

    -- ========================================================================
    -- TEST 1: User A olarak plan_tier = 'pro' ile INSERT denemesi (SET LOCAL ROLE authenticated)
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE authenticated';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', v_user_a::text, true);
    PERFORM pg_catalog.set_config(
        'request.jwt.claims',
        pg_catalog.json_build_object('role', 'authenticated', 'sub', v_user_a::text)::text,
        true
    );

    INSERT INTO public.businesses (user_id, business_name, slug, plan_tier)
    VALUES (v_user_a, 'Business A Kafe', 'audit-biz-a-test', 'pro')
    RETURNING id, plan_tier INTO v_biz_a, v_actual_plan_a;

    -- Business A içine 1 Aktif Kategori + Ürün ve 1 Gizli Kategori + Ürün ekle
    INSERT INTO public.categories (business_id, name, sort_order, is_active)
    VALUES (v_biz_a, 'Aktif Kahveler', 0, true)
    RETURNING id INTO v_cat_active;

    INSERT INTO public.categories (business_id, name, sort_order, is_active)
    VALUES (v_biz_a, 'Gizli Kış Menüsü', 1, false)
    RETURNING id INTO v_cat_hidden;

    INSERT INTO public.products (business_id, category_id, name, price, sort_order)
    VALUES (v_biz_a, v_cat_active, 'Espresso', 85.00, 0)
    RETURNING id INTO v_prod_active;

    INSERT INTO public.products (business_id, category_id, name, price, sort_order)
    VALUES (v_biz_a, v_cat_hidden, 'Gizli Salep', 110.00, 1)
    RETURNING id INTO v_prod_hidden;

    EXECUTE 'RESET ROLE';

    INSERT INTO _security_audit_results VALUES (
        1,
        'Trigger & Yetki Yükseltme Koruması',
        'User A (authenticated) plan_tier = ''pro'' ile INSERT denemesi',
        'Trigger dışarıdan gelen ''pro'' değerini ezip ''free'' kaydetmeli',
        pg_catalog.format('Kaydedilen plan_tier = ''%s''', v_actual_plan_a),
        CASE WHEN v_actual_plan_a = 'free' THEN 'BAŞARILI (PASS)' ELSE 'BAŞARISIZ (FAIL)' END
    );

    -- User B için de kendi işletmesini (Business B) oluştur
    EXECUTE 'SET LOCAL ROLE authenticated';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', v_user_b::text, true);
    PERFORM pg_catalog.set_config(
        'request.jwt.claims',
        pg_catalog.json_build_object('role', 'authenticated', 'sub', v_user_b::text)::text,
        true
    );

    INSERT INTO public.businesses (user_id, business_name, slug)
    VALUES (v_user_b, 'Business B Bistro', 'audit-biz-b-test')
    RETURNING id INTO v_biz_b;

    EXECUTE 'RESET ROLE';

    -- ========================================================================
    -- TEST 2: Gerçek Anonim Rolü (SET LOCAL ROLE anon) - Gizli Kategori & Ürün RLS Testi
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE anon';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'anon', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', '', true);
    PERFORM pg_catalog.set_config('request.jwt.claims', '{"role":"anon"}', true);

    SELECT COUNT(*) INTO v_anon_active_cats
    FROM public.categories WHERE id = v_cat_active;

    SELECT COUNT(*) INTO v_anon_hidden_cats
    FROM public.categories WHERE id = v_cat_hidden;

    SELECT COUNT(*) INTO v_anon_active_prods
    FROM public.products WHERE id = v_prod_active;

    SELECT COUNT(*) INTO v_anon_hidden_prods
    FROM public.products WHERE id = v_prod_hidden;

    EXECUTE 'RESET ROLE';

    INSERT INTO _security_audit_results VALUES (
        2,
        'Anonim RLS İzolasyonu (SET LOCAL ROLE anon)',
        'Anonim ziyaretçinin aktif vs. gizli kategori ve ürünleri sorgulaması',
        'Aktif Kategori: 1, Gizli Kategori: 0 | Aktif Ürün: 1, Gizli Ürün: 0',
        pg_catalog.format(
            'Aktif Kat: %s, Gizli Kat: %s | Aktif Ürün: %s, Gizli Ürün: %s',
            v_anon_active_cats, v_anon_hidden_cats, v_anon_active_prods, v_anon_hidden_prods
        ),
        CASE WHEN v_anon_active_cats = 1
              AND v_anon_hidden_cats = 0
              AND v_anon_active_prods = 1
              AND v_anon_hidden_prods = 0
             THEN 'BAŞARILI (PASS)'
             ELSE 'BAŞARISIZ (FAIL)'
        END
    );

    -- ========================================================================
    -- TEST 3: Gerçek Anonim Rolü (SET LOCAL ROLE anon) - businesses Sütun Yetkisi (42501)
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE anon';
    BEGIN
        EXECUTE 'SELECT user_id::text || '','' || plan_tier FROM public.businesses WHERE id = $1'
            INTO v_leak_val
            USING v_biz_a;

        EXECUTE 'RESET ROLE';
        INSERT INTO _security_audit_results VALUES (
            3,
            'Sütun Bazlı Yetki (Column-Level Privilege)',
            'anon rolüyle SELECT user_id, plan_tier FROM public.businesses sorgusu',
            'SQLSTATE 42501 (insufficient_privilege) fırlatmalı',
            pg_catalog.format('Sorgu başarılı oldu (Sızıntı: %s)!', v_leak_val),
            'BAŞARISIZ (FAIL)'
        );
    EXCEPTION
        WHEN insufficient_privilege THEN -- SQLSTATE '42501'
            EXECUTE 'RESET ROLE';
            INSERT INTO _security_audit_results VALUES (
                3,
                'Sütun Bazlı Yetki (Column-Level Privilege)',
                'anon rolüyle SELECT user_id, plan_tier FROM public.businesses sorgusu',
                'SQLSTATE 42501 (insufficient_privilege) fırlatmalı',
                pg_catalog.format('Yakalandı [%s]: %s', SQLSTATE, SQLERRM),
                'BAŞARILI (PASS)'
            );
        WHEN OTHERS THEN
            EXECUTE 'RESET ROLE';
            INSERT INTO _security_audit_results VALUES (
                3,
                'Sütun Bazlı Yetki (Column-Level Privilege)',
                'anon rolüyle SELECT user_id, plan_tier FROM public.businesses sorgusu',
                'SQLSTATE 42501 (insufficient_privilege) fırlatmalı',
                pg_catalog.format('Beklenmeyen Hata [%s]: %s', SQLSTATE, SQLERRM),
                'BAŞARISIZ (FAIL)'
            );
    END;

    -- ========================================================================
    -- TEST 4: İşletmeler Arası İzolasyon (User B -> Business A Saldırı Testi)
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE authenticated';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', v_user_b::text, true);
    PERFORM pg_catalog.set_config(
        'request.jwt.claims',
        pg_catalog.json_build_object('role', 'authenticated', 'sub', v_user_b::text)::text,
        true
    );

    -- User B, Business A'nın gizli kategorisini okumayı dener
    SELECT COUNT(*) INTO v_userb_hidden_cats
    FROM public.categories WHERE id = v_cat_hidden;

    -- User B, Business A'nın ürün fiyatını değiştirmeyi dener
    UPDATE public.products SET price = 1.00 WHERE id = v_prod_active;
    GET DIAGNOSTICS v_userb_updated_rows = ROW_COUNT;

    -- User B, Business A'nın ürününü silmeyi dener
    DELETE FROM public.products WHERE id = v_prod_active;
    GET DIAGNOSTICS v_userb_deleted_rows = ROW_COUNT;

    EXECUTE 'RESET ROLE';

    INSERT INTO _security_audit_results VALUES (
        4,
        'Multi-Tenant RLS İzolasyonu (IDOR Koruması)',
        'User B kimliğiyle Business A gizli kategorisini okuma, ürününü güncelleme ve silme',
        'Gizli Kat Okuma: 0 | Güncellenen Ürün: 0 | Silinen Ürün: 0',
        pg_catalog.format(
            'Gizli Kat Okuma: %s | Güncellenen: %s | Silinen: %s',
            v_userb_hidden_cats, v_userb_updated_rows, v_userb_deleted_rows
        ),
        CASE WHEN v_userb_hidden_cats = 0
              AND v_userb_updated_rows = 0
              AND v_userb_deleted_rows = 0
             THEN 'BAŞARILI (PASS)'
             ELSE 'BAŞARISIZ (FAIL)'
        END
    );

    -- ========================================================================
    -- TEST 5: İşletme Sahibi (User A) Kendi Gizli Kategorisini Görebilmeli
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE authenticated';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', v_user_a::text, true);
    PERFORM pg_catalog.set_config(
        'request.jwt.claims',
        pg_catalog.json_build_object('role', 'authenticated', 'sub', v_user_a::text)::text,
        true
    );

    SELECT COUNT(*) INTO v_usera_total_cats
    FROM public.categories WHERE business_id = v_biz_a;

    EXECUTE 'RESET ROLE';

    INSERT INTO _security_audit_results VALUES (
        5,
        'İşletme Sahibi Yetki Doğrulaması',
        'User A kendi işletmesindeki aktif + gizli tüm kategorileri okuyabilmeli',
        'Toplam 2 kategori (1 aktif + 1 gizli) dönmeli',
        pg_catalog.format('User A için dönen kategori sayısı: %s', v_usera_total_cats),
        CASE WHEN v_usera_total_cats = 2 THEN 'BAŞARILI (PASS)' ELSE 'BAŞARISIZ (FAIL)' END
    );

    -- ========================================================================
    -- TEST 6: User A olarak plan_tier UPDATE Engelleme Testi (SQLSTATE 42501)
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE authenticated';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', v_user_a::text, true);
    PERFORM pg_catalog.set_config(
        'request.jwt.claims',
        pg_catalog.json_build_object('role', 'authenticated', 'sub', v_user_a::text)::text,
        true
    );

    BEGIN
        UPDATE public.businesses
        SET plan_tier = 'pro'
        WHERE id = v_biz_a;

        EXECUTE 'RESET ROLE';
        INSERT INTO _security_audit_results VALUES (
            6,
            'Değiştirilemez Alan (Immutable Field) Koruması',
            'User A olarak UPDATE businesses SET plan_tier = ''pro'' denemesi',
            'SQLSTATE 42501 (insufficient_privilege) ile reddedilmeli',
            'HATA: Güncelleme engellenmedi!',
            'BAŞARISIZ (FAIL)'
        );
    EXCEPTION
        WHEN insufficient_privilege THEN -- SQLSTATE '42501'
            EXECUTE 'RESET ROLE';
            INSERT INTO _security_audit_results VALUES (
                6,
                'Değiştirilemez Alan (Immutable Field) Koruması',
                'User A olarak UPDATE businesses SET plan_tier = ''pro'' denemesi',
                'SQLSTATE 42501 (insufficient_privilege) ile reddedilmeli',
                pg_catalog.format('Yakalandı [%s]: %s', SQLSTATE, SQLERRM),
                'BAŞARILI (PASS)'
            );
        WHEN OTHERS THEN
            EXECUTE 'RESET ROLE';
            INSERT INTO _security_audit_results VALUES (
                6,
                'Değiştirilemez Alan (Immutable Field) Koruması',
                'User A olarak UPDATE businesses SET plan_tier = ''pro'' denemesi',
                'SQLSTATE 42501 (insufficient_privilege) ile reddedilmeli',
                pg_catalog.format('Beklenmeyen Hata [%s]: %s', SQLSTATE, SQLERRM),
                'BAŞARISIZ (FAIL)'
            );
    END;

    -- ========================================================================
    -- TEST 7: Negatif Fiyat (-50) CHECK Kısıtlaması Testi (SQLSTATE 23514)
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE authenticated';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', v_user_a::text, true);
    PERFORM pg_catalog.set_config(
        'request.jwt.claims',
        pg_catalog.json_build_object('role', 'authenticated', 'sub', v_user_a::text)::text,
        true
    );

    BEGIN
        INSERT INTO public.products (business_id, category_id, name, price)
        VALUES (v_biz_a, v_cat_active, 'Negatif Fiyatlı Ürün', -50.00);

        EXECUTE 'RESET ROLE';
        INSERT INTO _security_audit_results VALUES (
            7,
            'Veri Bütünlüğü (CHECK Constraint)',
            'Negatif fiyatlı (-50.00) ürün INSERT denemesi',
            'SQLSTATE 23514 (check_violation) ile reddedilmeli',
            'HATA: Negatif fiyat kabul edildi!',
            'BAŞARISIZ (FAIL)'
        );
    EXCEPTION
        WHEN check_violation THEN -- SQLSTATE '23514'
            EXECUTE 'RESET ROLE';
            INSERT INTO _security_audit_results VALUES (
                7,
                'Veri Bütünlüğü (CHECK Constraint)',
                'Negatif fiyatlı (-50.00) ürün INSERT denemesi',
                'SQLSTATE 23514 (check_violation) ile reddedilmeli',
                pg_catalog.format('Yakalandı [%s]: %s', SQLSTATE, SQLERRM),
                'BAŞARILI (PASS)'
            );
        WHEN OTHERS THEN
            EXECUTE 'RESET ROLE';
            INSERT INTO _security_audit_results VALUES (
                7,
                'Veri Bütünlüğü (CHECK Constraint)',
                'Negatif fiyatlı (-50.00) ürün INSERT denemesi',
                'SQLSTATE 23514 (check_violation) ile reddedilmeli',
                pg_catalog.format('Beklenmeyen Hata [%s]: %s', SQLSTATE, SQLERRM),
                'BAŞARISIZ (FAIL)'
            );
    END;

    -- ========================================================================
    -- TEST 8: 100 Ürün Kota Sınırı ve FOR UPDATE Kilidi (SQLSTATE P0001)
    -- Not: Business A'da halihazırda 2 ürün var. 3..130 arası 128 deneme yapılır:
    -- 3..100 arası (98 ürün) başarılı olmalı (Toplam = 100),
    -- 101..130 arası (30 ürün) P0001 (raise_exception) ile reddedilmeli.
    -- ========================================================================
    EXECUTE 'SET LOCAL ROLE authenticated';
    PERFORM pg_catalog.set_config('request.jwt.claim.role', 'authenticated', true);
    PERFORM pg_catalog.set_config('request.jwt.claim.sub', v_user_a::text, true);
    PERFORM pg_catalog.set_config(
        'request.jwt.claims',
        pg_catalog.json_build_object('role', 'authenticated', 'sub', v_user_a::text)::text,
        true
    );

    SELECT COUNT(*) INTO v_inserted_products
    FROM public.products WHERE business_id = v_biz_a;

    FOR i IN 3..130 LOOP
        BEGIN
            INSERT INTO public.products (business_id, category_id, name, price, sort_order)
            VALUES (v_biz_a, v_cat_active, pg_catalog.format('Kota Test Ürün #%s', i), 50.00, i);
            v_inserted_products := v_inserted_products + 1;
        EXCEPTION
            WHEN raise_exception THEN -- SQLSTATE 'P0001'
                IF SQLERRM LIKE '%Maksimum ürün sınırına%' THEN
                    v_quota_rejected_p0001 := v_quota_rejected_p0001 + 1;
                ELSE
                    v_unexpected_errors := v_unexpected_errors + 1;
                    v_last_error_msg := SQLERRM;
                END IF;
            WHEN OTHERS THEN
                v_unexpected_errors := v_unexpected_errors + 1;
                v_last_error_msg := pg_catalog.format('[%s] %s', SQLSTATE, SQLERRM);
        END;
    END LOOP;

    EXECUTE 'RESET ROLE';

    INSERT INTO _security_audit_results VALUES (
        8,
        'Kota Trigger & FOR UPDATE Kilit Testi',
        '130 ürün ekleme döngüsü (İlk 100 kabul, 101..130 arası P0001 ile ret)',
        'Toplam Ürün: 100 | P0001 Ret: 30 | Beklenmeyen Hata: 0',
        pg_catalog.format(
            'Toplam Ürün: %s | P0001 Ret: %s | Beklenmeyen Hata: %s %s',
            v_inserted_products, v_quota_rejected_p0001, v_unexpected_errors, v_last_error_msg
        ),
        CASE WHEN v_inserted_products = 100
              AND v_quota_rejected_p0001 = 30
              AND v_unexpected_errors = 0
             THEN 'BAŞARILI (PASS)'
             ELSE 'BAŞARISIZ (FAIL)'
        END
    );
END;
$$;

-- Tüm 8 güvenlik testinin sonucunu tablo olarak göster ve ROLLBACK ile veritabanını temizle
SELECT * FROM _security_audit_results ORDER BY test_no;

ROLLBACK;
