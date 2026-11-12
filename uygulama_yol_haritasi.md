# Yapay Zeka (Antigravity) İçin Adım Adım Geliştirme İzlencesi (Implementation Roadmap)

Bu doküman, **Hızlı Menü / Katalog Oluşturucu** projesinin yapay zeka (AI) asistanı ile sıfırdan başlayıp yayına hazır hale gelene kadar hangi sırayla kodlanacağını gösteren **Uygulama İzlencesidir (Execution Plan)**.

> **Altın Kural:** Yapay zekaya asla tüm adımları aynı anda verme. Bir adımı ver, çıktıyı test et, hatasız çalıştığından emin olduktan sonra bir sonraki adıma geç.

---

## AŞAMA 0: Ön Hazırlık ve Supabase Kurulumu (Bunu Sen Yapacaksın)
Yapay zeka kod yazmaya başlamadan önce veritabanı evini hazırlamamız gerekiyor:
1. [Supabase](https://supabase.com) üzerinde ücretsiz bir hesap aç ve yeni bir proje oluştur.
2. Proje içindeki **Project Settings > API** kısmından `Project URL` ve `anon public key` bilgilerini bir yere not et (Yapay zeka bunları `.env` dosyasına koymamızı isteyecek).
3. Supabase içinde **SQL Editor** kısmını aç (Adım 1'de yapay zekanın üreteceği veritabanı kodlarını buraya yapıştıracağız).

---

## AŞAMA 1: Veritabanı, Güvenlik (RLS) ve Depolama Kurulumu
**Amaç:** Uygulamanın temelini (tabloları ve güvenlik kurallarını) hatasız kurmak.

* **Yapay Zekaya Yaptırılacaklar:**
  1. PRD dokümanındaki `businesses`, `categories` ve `products` tablolarını oluşturacak PostgreSQL (SQL) kodunu yazdır.
  2. **Çok Kritik (RLS - Row Level Security):** Güvenlik kurallarını yazdır:
     * *Okuma (SELECT):* Herkes (müşteriler dahil) menüleri, kategorileri ve ürünleri okuyabilir.
     * *Yazma/Düzenleme/Silme (INSERT, UPDATE, DELETE):* Sadece giriş yapmış kullanıcı (`auth.uid() = user_id`), sadece kendi işletmesine ait verileri değiştirebilir.
  3. Supabase Storage üzerinde `menu-images` adında herkese açık (public) bir fotoğraf klasörü (bucket) oluşturacak SQL veya kurulum adımlarını yazdır.
* **Kontrol Noktası (Done Kriteri):** Supabase'de tablolar oluştu mu? `slug` ve `user_id` alanları gerçekten `UNIQUE` (benzersiz) olarak işaretlendi mi?

---

## AŞAMA 2: Proje İskeleti ve Kimlik Doğrulama (Auth)
**Amaç:** Kullanıcının sisteme kayıt olabilmesi ve giriş yapabilmesi.

* **Yapay Zekaya Yaptırılacaklar:**
  1. Next.js (App Router) + Tailwind CSS + Lucide Icons + Supabase İstemcisi (`@supabase/supabase-js`) ile temel proje iskeletini kurdur.
  2. `/login` ve `/register` sayfalarını (veya tek bir birleşik giriş ekranını) tasarlattır.
  3. E-posta/Şifre ile kayıt ve giriş fonksiyonlarını bağlat.
  4. "Google ile Giriş Yap" (OAuth) butonunu ve yönlendirme (callback) yapısını kurdur.
  5. **Korumalı Rotalar (Protected Routes):** Giriş yapmamış bir kullanıcı `/dashboard` adresine gitmeye çalışırsa otomatik olarak `/login` sayfasına atılsın.
* **Kontrol Noktası:** Kendi e-postanla kayıt olup giriş yapabiliyor musun? Çıkış yap (Logout) butonu çalışıyor mu?

---

## AŞAMA 3: Hızlı Kurulum Sihirbazı (Onboarding) ve "Slug" Kontrolü
**Amaç:** Giriş yapan kullanıcının ilk işletmesini oluşturması ve benzersiz linkini (`slug`) alması.

* **Yapay Zekaya Yaptırılacaklar:**
  1. Kullanıcı `/dashboard`'a girdiğinde sistem önce veritabanına baksın: *"Bu kullanıcının (`user_id`) kayıtlı bir işletmesi var mı?"*
  2. Yoksa kullanıcıya **İşletme Kurulum Ekranı (Onboarding)** gösterilsin.
  3. **Akıllı Slug Motoru:** Kullanıcı "İşletme Adı" kutusuna *Yumru Cafe* yazdığında, altındaki link kutusuna otomatik olarak Türkçe karakterlerden arındırılmış `yumru-cafe` yazılsın.
  4. Sistem anlık (debounce ile 500ms bekleyerek) veritabanından bu `slug`'ın dolu olup olmadığını kontrol etsin. Doluysa kırmızı uyarı verip altına tıklanabilir 3 alternatif (`yumru-cafe-merkez`, `yumru-cafe-1`, `yumru-cafe-tr`) sunsun.
  5. Başlangıç şablonu seçimi (`minimal`, `visual_grid`, `dark_pub`) yaptırılıp işletme kaydedilsin.
* **Kontrol Noktası:** İkinci bir hesap açıp aynı işletme adını girdiğinde sistem çakışmayı yakalayıp alternatif öneriyor mu?

---

## AŞAMA 4: Yönetim Paneli - Kategori ve Ürün Yönetimi (CRUD)
**Amaç:** İşletme sahibinin menüsünü doldurabilmesi ve fotoğrafların sunucuyu şişirmeden yüklenmesi.

* **Yapay Zekaya Yaptırılacaklar:**
  1. Sol tarafta (mobilde altta) sekmeli bir Yönetim Paneli (Dashboard) menüsü kurdur: *Menü Yönetimi*, *Tasarım & Bilgiler*, *QR Kod*.
  2. **Kategori Modülü:** Kategori ekleme, isim düzenleme, silme ve sıralama (`sort_order`). Maksimum 15 kategori kontrolü.
  3. **Ürün Modülü:** Seçili kategoriye ürün ekleme (Ad, Fiyat, Açıklama, Fotoğraf). Maksimum 100 ürün kontrolü.
  4. **Görsel Sıkıştırma (Çok Önemli):** Kullanıcı telefonundan 8 MB'lık bir yemek fotoğrafı seçtiğinde, `browser-image-compression` kütüphanesi ile bu fotoğrafı tarayıcıda **WebP formatına ve maksimum 400 KB'a** düşürüp ardından Supabase Storage'a yüklet.
  5. **Pratik Şalterler:** Ürün listesinde modal açmaya gerek kalmadan tek tıkla **"Tükendi / Gizle" (`is_available`)** şalteri ve hızlı fiyat düzenleme alanı.
* **Kontrol Noktası:** Kategori ve ürün ekleniyor mu? Yüklenen fotoğraf Supabase Storage'a düşük boyutlu olarak gidiyor mu? "Tükendi" şalteri veritabanını anında güncelliyor mu?

---

## AŞAMA 5: İşletme Bilgileri ve Tasarım Özelleştirme
**Amaç:** Kafenin ekstra bilgilerini girmek ve şablon/renk seçimi yapmak.

* **Yapay Zekaya Yaptırılacaklar:**
  1. **İşletme Bilgileri Formu:** Logo yükleme, Wi-Fi Adı, Wi-Fi Şifresi, Instagram kullanıcı adı, Çalışma Saatleri ve Para Birimi (`₺`, `$`, `€`) güncelleme ekranı.
  2. **Tasarım Seçici:** 3 ana şablon (`minimal`, `visual_grid`, `dark_pub`) arasında geçiş yapma kartları ve ana vurgu rengini (`theme_color`) seçebileceği renk paleti.
* **Kontrol Noktası:** Bilgileri değiştirip "Kaydet" dediğinde veritabanındaki `businesses` tablosu güncelleniyor mu?

---

## AŞAMA 6: Müşteri Menü Arayüzü (Public Menu View - `/m/:slug`)
**Amaç:** Kafeye gelen müşterinin QR kodu okuttuğunda göreceği ultra hızlı, şık mobil sayfa.

* **Yapay Zekaya Yaptırılacaklar:**
  1. `/m/[slug]` dinamik rotasını oluştur. Eğer geçersiz bir `slug` girilirse şık bir "Menü Bulunamadı" sayfası göster.
  2. **Üst Alan (Header):** İşletme logosu, adı, çalışma saatleri, Instagram ikonu ve tıklandığında şifreyi panoya kopyalayan **"Wi-Fi Şifresi"** hap (pill) butonu.
  3. **Yapışkan (Sticky) Kategori Barı:** Sayfa aşağı kaydırıldıkça ekranın üstünde sabit kalan, yatay kaydırılabilir kategori butonları.
  4. **3 Şablonun Kodlanması:** İşletmenin seçtiği `template_id` ve `theme_color` değerine göre ürünleri ekrana basan 3 farklı görünüm bileşeni:
     * *Minimalist:* Noktalı fiyat hizalamalı sade liste.
     * *Görsel Restoran:* Büyük fotoğraflı 2'li veya geniş kart yapısı.
     * *Gece / Pub:* Koyu arka plan, neon/altın sarısı metinler.
  5. `is_available = false` olan ürünlerin üzerini soluklaştırıp **"Tükendi"** rozeti koy.
* **Kontrol Noktası:** Cep telefonundan girdiğinde sayfa 1 saniyeden kısa sürede açılıyor mu? Şablonu panelden değiştirdiğinde müşteri ekranı da anında değişiyor mu?

---

## AŞAMA 7: QR Kod Üretici ve Baskıya Hazır Masa Kartı (Teslimat)
**Amaç:** İşletme sahibine masalara koyabileceği çıktıyı teslim etmek.

* **Yapay Zekaya Yaptırılacaklar:**
  1. Yönetim panelindeki **QR Kod & Paylaşım** sekmesini kodlat.
  2. İşletmenin canlı linkini (`domain.com/m/yumru-cafe`) kopyalama butonu ve `qrcode.react` ile üretilen yüksek çözünürlüklü QR kod.
  3. **"Sadece QR Kodu İndir (PNG)"** butonu.
  4. **"Masa Kartı İndir (PDF / PNG)"** özelliği: Ekranda A6 boyutunda şık bir kart şablonu (Üstte Logo ve İşletme Adı, ortada büyük QR Kod, altında *"Menümüzü görmek için telefonunuzun kamerasını okutun"* yazısı ve en altta Wi-Fi şifresi) oluşturup bunu tek tıkla baskıya hazır görsel/PDF olarak indirt.
* **Kontrol Noktası:** İndirilen QR kodu kendi telefonunun kamerasıyla okuttuğunda doğrudan oluşturduğun menüye gidiyor mu?

---

## AŞAMA 8: Karşılama Sayfası (Landing Page) ve Yayına Alma (Deploy)
**Amaç:** Ürünü dış dünyaya tanıtmak ve gerçek bir alan adında (domain) çalıştırmak.

* **Yapay Zekaya Yaptırılacaklar:**
  1. Ana dizine (`/`) esnafı ikna edecek, uygulamanın nasıl çalıştığını 3 adımda anlatan, örnek menüleri gösteren modern bir **Landing Page (Tanıtım Sayfası)** kodlat.
  2. Sayfaya "Ücretsiz Menünü Oluştur" ve "Giriş Yap" butonlarını eklet.
* **Canlıya Alma (Senin Yapacağın Son Adım):**
  1. Kodları GitHub'a yükle.
  2. Vercel hesabına bağla, Supabase `.env` anahtarlarını Vercel'e gir ve **"Deploy"** tuşuna bas.