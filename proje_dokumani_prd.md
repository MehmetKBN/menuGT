# Yerel İşletmeler İçin Hızlı Menü / Katalog Oluşturucu - PRD (Ürün Gereksinim Dokümanı)

## 1. Proje Özeti ve Vizyon
Yerel işletmelerin (kafe, restoran, lokanta, pub vb.) teknik bilgiye veya tasarım yeteneğine ihtiyaç duymadan dakikalar içinde mobil uyumlu, şık bir dijital menü/katalog oluşturmasını ve bunu QR kod ile müşterilerine sunmasını sağlayan bir SaaS (Software as a Service) platformu.

* **Geliştirme Yöntemi:** Yapay Zeka destekli kodlama (Antigravity).
* **Hedef Kitle:** Küçük ve orta ölçekli yerel işletme sahipleri (Esnaf).
* **Temel Prensip:** Sıfır karmaşa, mobil öncelikli (mobile-first) tasarım, suistimale kapalı güvenli yapı.

---

## 2. Teknoloji Yığını (Tech Stack)
* **Frontend & Framework:** Next.js (App Router) veya Vite + React, Tailwind CSS, Lucide Icons.
* **Backend & Veritabanı:** Supabase (PostgreSQL).
* **Kimlik Doğrulama (Auth):** Supabase Auth (E-posta/Şifre + Google OAuth ile tek tıkla giriş).
* **Depolama (Storage):** Supabase Storage (Menü ve ürün görselleri ile işletme logoları için).
* **Görsel Optimizasyonu:** `browser-image-compression` (Fotoğrafları sunucuya yüklemeden önce tarayıcıda WebP formatına ve maksimum 300-500 KB boyutuna düşürmek için).
* **QR & Çıktı Araçları:** `qrcode.react` (QR üretimi) ve `html2canvas` / `jspdf` (Baskıya hazır A5/A6 masa kartı PDF çıktısı için).
* **Barındırma (Hosting):** Vercel (Ana domain üzerinden yayın).

---

## 3. Sistem Kuralları ve Suistimal Önlemleri (MVP)
1. **Zorunlu Üyelik:** Hesapsız (anonim) menü oluşturulamaz. Veritabanı ve depolama alanı suistimalini önlemek için kullanıcı önce kayıt olmalıdır.
2. **1 Hesap = 1 İşletme Kuralı:** Başlangıçta her kullanıcı hesabı yalnızca 1 adet işletme profili ve 1 adet benzersiz link (`slug`) oluşturabilir.
3. **Varsayılan Kota (Ücretsiz / Başlangıç Limiti):**
   * İşletme başına maksimum **15 Kategori**.
   * İşletme başına maksimum **100 Ürün**.
   * Görsel başına maksimum **500 KB** (İstemci tarafında otomatik sıkıştırma ile).
4. **URL Yapısı ve Slug Çakışması (Slug Collision):**
   * Menüler `domain.com/m/:slug` adresinde yayınlanır (Örn: `domain.com/m/yumru-cafe`).
   * İşletmenin görünen adı (`business_name`) aynı olabilir (birden fazla "Yumru Cafe" bulunabilir) ancak `slug` veritabanında **UNIQUE (Benzersiz)** olmak zorundadır.
   * Kullanıcı işletme adını yazarken sistem arka planda anlık kontrol yapar. Eğer `yumru-cafe` doluysa sistem otomatik olarak `yumru-cafe-merkez`, `yumru-cafe-igdir`, `yumru-cafe-2` gibi tıklanabilir alternatifler önerir.

---

## 4. Veritabanı Şeması (Supabase PostgreSQL)

### 4.1. `businesses` (İşletmeler Tablosu)
* `id` (UUID, Primary Key)
* `user_id` (UUID, Foreign Key -> auth.users.id, **UNIQUE** - *1 hesap 1 işletme kuralı için*)
* `business_name` (Text, Zorunlu - Örn: "Yumru Cafe")
* `slug` (Text, Zorunlu, **UNIQUE**, İndeksli - Örn: "yumru-cafe")
* `logo_url` (Text, Opsiyonel)
* `template_id` (Text, Varsayılan: `'minimal'` - Seçenekler: `'minimal'`, `'visual_grid'`, `'dark_pub'`)
* `theme_color` (Text, Varsayılan: `'#EA580C'` - Marka vurgu rengi)
* `wifi_name` (Text, Opsiyonel)
* `wifi_password` (Text, Opsiyonel)
* `instagram_username` (Text, Opsiyonel)
* `working_hours` (Text, Opsiyonel - Örn: "08:00 - 23:00")
* `currency` (Text, Varsayılan: `'₺'`)
* `plan_tier` (Text, Varsayılan: `'free'` - *İlerideki paket seçimi altyapısı için hazır sütun*)
* `created_at` (Timestamp)

### 4.2. `categories` (Kategoriler Tablosu)
* `id` (UUID, Primary Key)
* `business_id` (UUID, Foreign Key -> businesses.id, On Delete Cascade)
* `name` (Text, Zorunlu - Örn: "Sıcak İçecekler")
* `sort_order` (Integer, Varsayılan: 0 - Sıralama için)
* `is_active` (Boolean, Varsayılan: `true`)

### 4.3. `products` (Ürünler Tablosu)
* `id` (UUID, Primary Key)
* `category_id` (UUID, Foreign Key -> categories.id, On Delete Cascade)
* `business_id` (UUID, Foreign Key -> businesses.id, On Delete Cascade)
* `name` (Text, Zorunlu - Örn: "Çay")
* `description` (Text, Opsiyonel - Örn: "Taze demlenmiş Rize çayı")
* `price` (Numeric, Zorunlu - Örn: 25.00)
* `image_url` (Text, Opsiyonel)
* `is_available` (Boolean, Varsayılan: `true` - **"Tükendi / Geçici Gizle" şalteri için**)
* `sort_order` (Integer, Varsayılan: 0)

---

## 5. Kullanıcı Akışları ve Özellikler

### 5.1. İşletme Sahibi Paneli (Dashboard)
1. **Giriş & Kayıt:** E-posta/Şifre veya "Google ile Devam Et" butonu.
2. **Hızlı Kurulum Sihirbazı (Onboarding):** İlk kez giren kullanıcıdan İşletme Adı, Benzersiz Link (`slug`) ve Şablon seçimi istenir.
3. **Menü Yönetimi:**
   * Kategori ekleme, silme, isim değiştirme.
   * Ürün ekleme (İsim, Fiyat, Açıklama, Otomatik Sıkıştırmalı Fotoğraf).
   * **Hızlı İşlemler:** Ürün kartı üzerinde tek tıkla fiyat güncelleme ve **"Stokta Yok / Tükendi"** şalteri (`is_available`).
4. **Tasarım & İşletme Bilgileri:**
   * 3 hazır şablondan birini seçme ve ana tema rengini değiştirme (Canlı önizleme ile).
   * Wi-Fi şifresi, Instagram adresi ve çalışma saatlerini girme.
5. **QR Kod ve Teslimat Merkezi:**
   * Menünün canlı linki (`domain.com/m/slug`).
   * Salt QR Kod indirme (PNG/SVG).
   * **Baskıya Hazır Masa Kartı (PDF):** Üzerinde işletme logosu, adı, QR kodu, *"Menümüzü görmek için kameranızı okutun"* yazısı ve altında Wi-Fi bilgisi bulunan şık bir masa kartı çıktısı.

### 5.2. Müşteri Arayüzü (Public Menu View - `/m/:slug`)
* **Mobil Öncelikli:** Tamamen cep telefonu ekranlarına göre optimize edilmiş, uygulama hissi veren hızlı arayüz.
* **Üst Bilgi (Header):** İşletme logosu, adı, çalışma saatleri, Instagram linki ve tıklandığında kopyalanabilen **Wi-Fi Şifresi** kutucuğu.
* **Kategori Barı:** Sayfa aşağı kaydırıldıkça üstte sabit kalan (sticky), yatay kaydırılabilir kategori seçici.
* **Ürün Listesi:** Seçilen şablona göre ürünlerin listelenmesi. `is_available = false` olan ürünler ya listede "Tükendi" etiketiyle soluk görünür ya da gizlenir.

---

## 6. Tasarım Şablonları (Patterns)
Kullanıcıların tasarımı bozmasını engellemek için 3 sabit ama şık şablon sunulur:
1. **Minimalist Kafe (`minimal`):** Görselsiz veya küçük ikonlu, noktalı fiyat hizalamalı, tipografi odaklı, çok hızlı okunan klasik liste.
2. **Görsel Restoran (`visual_grid`):** Yemek fotoğraflarının ön planda olduğu, iştah açıcı modern kart görünümü.
3. **Gece / Pub (`dark_pub`):** Koyu arka plan (Dark Mode), neon/altın sarısı fiyat ve başlık vurguları.

---

## 7. Geliştirme Fazları (Antigravity Yol Haritası)
* **Faz 1:** Proje kurulumu, Supabase bağlantısı, veritabanı tablolarının ve güvenlik kurallarının (RLS) oluşturulması.
* **Faz 2:** Kimlik doğrulama (Auth) ve İşletme Oluşturma (Slug çakışma kontrolü ile birlikte) ekranları.
* **Faz 3:** Yönetim Paneli - Kategori ve Ürün CRUD işlemleri + İstemci taraflı görsel sıkıştırma ve yükleme.
* **Faz 4:** Müşteri Menü Sayfası (`/m/:slug`) ve 3 farklı tasarım şablonunun kodlanması.
* **Faz 5:** QR Kod üretici ve baskıya hazır Masa Kartı (PDF/PNG) indirme modülü.

---

## 8. Gelecek Vizyonu & Bekletilen Özellikler (Pre-Launch / Faz 2+)
*Bu bölümdeki özellikler şu an kodlanmayacaktır; ancak veritabanı ve mimari buna uygun bırakılmıştır. Uygulama yayına alınmadan hemen önce veya yayından sonra eklenecektir:*
1. **Paket ve Plan Seçimi (Fiyatlandırma):**
   * `businesses` tablosundaki `plan_tier` sütunu üzerinden kontrol edilecek.
   * **Ücretsiz / Başlangıç Planı:** Maksimum 50-100 ürün, standart şablonlar, menü altında küçük *"Powered by [SeninMarkan]"* yazısı.
   * **Pro Plan:** Sınırsız (veya 500+) ürün, markalamayı kaldırma, özel şablonlar.
2. **Ödeme Altyapısı:** Iyzico, PayTR veya Stripe entegrasyonu.
3. **Yapay Zeka (AI) ile Menü Aktarımı:** İşletmenin mevcut kağıt menüsünün fotoğrafını çekip yükleyerek Gemini API aracılığıyla tüm kategori ve ürünleri tek tıkla veritabanına aktarma.
4. **Özel Alan Adı (Custom Domain):** Pro kullanıcılara kendi domainlerini (`menum.yumrucafe.com`) bağlama imkanı.