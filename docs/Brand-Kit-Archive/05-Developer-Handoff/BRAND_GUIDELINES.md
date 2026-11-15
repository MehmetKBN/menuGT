# menuGT — Kurumsal Logo Teslim Paketi (Logo Handoff Package)

**Marka:** menuGT (`menugt.mehmetkaban.tr`)  
**Konsept:** Asimetrik Bento Grid QR + Tarayıcı Kadrajı (Viewfinder) & Yuvarlak Geometrik Tipografi  
**Teslimat Sürümü:** v1.0 (Production-Ready Next.js / React & Print Handoff)

## 1. Profesyonel Dosya Ağacı ve Kullanım Senaryoları

Aşağıdaki klasör mimarisi, hem **Next.js App Router (`app/` ve `public/`)** projesinde doğrudan kullanım hem de sosyal medya, uygulama mağazaları ve matbaa/fatura süreçleri için endüstri standardında yapılandırılmıştır:

```text
menuGT-Brand-Kit/
├── 01-Vector-Master-SVG/
│   ├── logo.svg                        # [Varyasyon A] Açık tema yatay ana logo (Web Header, Dokümanlar)
│   ├── logo-dark.svg                   # [Varyasyon B] Koyu tema yatay ana logo (Dark Mode Navbar, Footer)
│   ├── favicon.svg                     # [Varyasyon C] 1:1 kare Bento-QR sembolü (Modern Tarayıcı SVG Favicon)
│   ├── icon-mark-dark.svg              # 1:1 kare koyu zemin dolgulu sembol (Uygulama İkonu / Avatar)
│   └── logo-mono-black.svg             # [Varyasyon D] %100 Saf Siyah (#000000), opacity içermeyen baskı logosu
│
├── 02-Web-App-Favicons/                # Next.js /app veya /public dizinine doğrudan atılacak dosyalar
│   ├── favicon.ico                     # Multi-size (16x16, 32x32, 48x48) eski tarayıcı uyumlu ikon
│   ├── favicon-16x16.png               # Tarayıcı sekme ikonu (1x ekranlar)
│   ├── favicon-32x32.png               # Tarayıcı sekme ikonu (Retina / 2x ekranlar)
│   ├── apple-touch-icon.png            # 180x180px — iOS Safari "Ana Ekrana Ekle" ikonu (Koyu antrasit zeminli)
│   ├── android-chrome-192x192.png      # 192x192px — Android PWA / Web Manifest standart ikonu
│   ├── android-chrome-512x512.png      # 512x512px — PWA Splash Screen ve yüksek çözünürlüklü mağaza ikonu
│   └── site.webmanifest                # Tema rengi (#F97316) ve arka plan (#09090B) tanımlı PWA manifestosu
│
├── 03-Social-Media-OG/
│   ├── og-image-1200x630.png           # 1200x630px — WhatsApp, X (Twitter), LinkedIn link paylaşım önizlemesi
│   ├── social-avatar-light-800x800.png # 800x800px — Instagram, X, GitHub, Product Hunt profil fotoğrafı (Açık)
│   ├── social-avatar-dark-800x800.png  # 800x800px — Sosyal medya profil fotoğrafı (Antrasit #09090B zeminli)
│   └── social-cover-1500x500.png       # 1500x500px — X / LinkedIn kurumsal kapak görseli
│
├── 04-Print-and-Legal/
│   ├── logo-mono-black.svg             # e-Fatura, e-Arşiv, sözleşme, antetli kağıt ve lazer baskı vektörü
│   ├── icon-mono-stamp.svg             # Şirket kaşesi ve termal adisyon/fiş yazıcıları için 1:1 siyah sembol
│   └── qr-table-tent-badge.svg         # Kafe masaüstü QR kartlarının alt kısmına eklenecek "Powered by menuGT" rozeti
│
└── 05-Developer-Handoff/
    ├── MenuGTLogo.tsx                  # Next.js / React TypeScript hazır bileşeni (light, dark, mark, mono destekli)
    ├── brand-tokens.css                # Renk, tipografi ve gölge CSS değişkenleri (:root & .dark)
    └── BRAND_GUIDELINES.md             # Boşluk (Clear Space), minimum boyut ve kullanım kuralları rehberi
```

### Dosya Formatları, Boyutlar ve Kullanım Alanları Tablosu

| Dosya Adı | Format | Boyut / Oran | Renk Modu | Kullanım Senaryosu ve Teknik Konum |
| :--- | :--- | :--- | :--- | :--- |
| `logo.svg` | SVG | `340x80` (`17:4`) | `#09090B` + `#F97316` | Açık tema (Light Mode) web sitesi üst menüsü (Navbar), kullanıcı paneli (`/dashboard`) sol üst başlığı ve dijital teklif dosyaları. |
| `logo-dark.svg` | SVG | `340x80` (`17:4`) | `#FFFFFF` + `#F97316` | Koyu tema (Dark Mode) web sitesi üst menüsü, koyu antrasit (`#09090B`) footer alanı ve tanıtım videoları. |
| `favicon.svg` | SVG | `80x80` (`1:1`) | `#09090B` + `#F97316` | Next.js `app/icon.svg` dosyası olarak modern tarayıcı sekmeleri, mobil daraltılmış sidebar menüsü ve QR kod merkezi. |
| `logo-mono-black.svg` | SVG | `340x80` (`17:4`) | Saf Siyah (`#000000`) | e-Fatura / e-Arşiv şablonları, resmi sözleşmeler, siyah-beyaz lazer çıktılar, termal POS fişleri ve firma kaşesi. |
| `apple-touch-icon.png` | PNG | `180x180 px` (`1:1`) | `#09090B` Zeminli | Kafe sahiplerinin yönetim panelini iPhone/iPad ana ekranına kaydettiğinde görünen uygulama ikonu (`app/apple-icon.png`). |
| `android-chrome-512x512.png` | PNG | `512x512 px` (`1:1`) | `#09090B` Zeminli | PWA kurulum ekranı (Splash Screen) ve Android ana ekran kısayol ikonu. |
| `og-image-1200x630.png` | PNG | `1200x630 px` (`1.91:1`) | Koyu Tema + Turuncu Vurgu | `menugt.mehmetkaban.tr` bağlantısı WhatsApp, Telegram, X veya LinkedIn'de paylaşıldığında çıkan zengin önizleme kartı (`app/opengraph-image.png`). |
| `social-avatar-dark-800x800.png` | PNG | `800x800 px` (`1:1`) | `#09090B` + `#F97316` | Instagram, X, LinkedIn ve GitHub profil fotoğrafı (daire ve squircle kırpmalara karşı `%20` güvenli iç boşluklu). |

## 2. Üretime Hazır SVG Kodları (Next.js / React Uyumlu)

Aşağıdaki tüm SVG kodları **harici bir font dosyasına bağımlı kalmadan** (her cihazda, `<img>` etiketinde, Next.js `<Image>` bileşeninde ve baskıda birebir aynı görünmesi için) geometrik yuvarlak vektör yolları (`<path>`, `<rect>`, `<circle>`) ile çizilmiştir. `viewBox` oranları kusursuz hizalanmıştır.

### A. Primary Logo (Yatay / Horizontal — Light Mode: `logo.svg`)

Açık renkli (`#FFFFFF` veya `#FAFAFA`) navbar ve sayfa üstbilgileri için ana logo:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 80" width="100%" height="100%" fill="none" role="img" aria-labelledby="menugt-logo-light-title">
  <title id="menugt-logo-light-title">menuGT - Dijital QR Menü Platformu</title>
  <!-- QR Tarayıcı Kadrajı (Viewfinder Brackets) -->
  <g stroke="#09090B" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 6 22 V 16 A 10 10 0 0 1 16 6 H 22" />
    <path d="M 58 6 H 64 A 10 10 0 0 1 74 16 V 22" />
    <path d="M 6 58 V 64 A 10 10 0 0 0 16 74 H 22" />
  </g>
  <path d="M 58 74 H 64 A 10 10 0 0 0 74 64 V 58" stroke="#F97316" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />

  <!-- Asimetrik Bento Grid (QR + Mobil Menü Arayüzü) -->
  <!-- 1. Sol Üst: Ana Ürün Görseli / QR Odak Kartı -->
  <rect x="14" y="14" width="27" height="27" rx="7" fill="#09090B" />
  <rect x="21.5" y="21.5" width="12" height="12" rx="3.5" fill="#F97316" />

  <!-- 2. Sağ Üst: Menü Liste Kartı (Canlı Turuncu) -->
  <rect x="46" y="14" width="20" height="27" rx="6.5" fill="#F97316" />
  <path d="M 51.5 24 H 60.5 M 51.5 31 H 57" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />

  <!-- 3. Sol Alt: Alt QR Modülü / Kategori Rozeti -->
  <rect x="14" y="46" width="19" height="20" rx="6" fill="#09090B" />
  <rect x="20" y="52.5" width="7" height="7" rx="2.2" fill="#FFFFFF" />

  <!-- 4. Sağ Alt: Mobil Menü Buton / Aksiyon Kartı -->
  <rect x="38" y="46" width="28" height="20" rx="6" fill="#09090B" />
  <path d="M 44.5 56 H 53.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" />
  <circle cx="59.5" cy="56" r="2.6" fill="#F97316" />

  <!-- Tipografi: "menu" (Yuvarlak, Samimi, Antrasit #09090B) -->
  <g stroke="#09090B" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <!-- m -->
    <path d="M 98 31 V 55" />
    <path d="M 98 40 C 98 27, 116 27, 116 40 V 55" />
    <path d="M 116 40 C 116 27, 134 27, 134 40 V 55" />
    <!-- e -->
    <path d="M 148.5 42.5 H 170 C 170 34, 164.8 29.8, 158 29.8 C 150.5 29.8, 145.8 35.2, 145.8 42.8 C 145.8 50.5, 151 55.5, 158.8 55.5 C 163.5 55.5, 166.8 53.8, 168.8 51.2" />
    <!-- n -->
    <path d="M 182 31 V 55" />
    <path d="M 182 40 C 182 27, 202 27, 202 40 V 55" />
    <!-- u -->
    <path d="M 215.5 31 V 45 C 215.5 58.8, 235.5 58.8, 235.5 45 V 31" />
    <path d="M 235.5 31 V 55" />
  </g>

  <!-- Tipografi: "GT" (Tok, Vurgulu, Canlı Turuncu #F97316) -->
  <g stroke="#F97316" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <!-- G -->
    <path d="M 282.5 27.2 A 16.5 17.5 0 1 0 284 40.5 V 38 H 271" />
    <!-- T -->
    <path d="M 297 20.8 H 325" />
    <path d="M 311 20.8 V 55" />
  </g>
</svg>
```

### B. Primary Logo (Dark Mode — Koyu Tema: `logo-dark.svg`)

Koyu antrasit (`#09090B`) veya siyah arka planlı navbar, hero ve footer alanları için optimize edilmiş versiyon:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 80" width="100%" height="100%" fill="none" role="img" aria-labelledby="menugt-logo-dark-title">
  <title id="menugt-logo-dark-title">menuGT - Dijital QR Menü Platformu (Koyu Tema)</title>
  <!-- QR Tarayıcı Kadrajı (Viewfinder Brackets) -->
  <g stroke="#FFFFFF" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 6 22 V 16 A 10 10 0 0 1 16 6 H 22" />
    <path d="M 58 6 H 64 A 10 10 0 0 1 74 16 V 22" />
    <path d="M 6 58 V 64 A 10 10 0 0 0 16 74 H 22" />
  </g>
  <path d="M 58 74 H 64 A 10 10 0 0 0 74 64 V 58" stroke="#F97316" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />

  <!-- Asimetrik Bento Grid (QR + Mobil Menü Arayüzü) -->
  <!-- 1. Sol Üst: Ana Ürün Görseli / QR Odak Kartı -->
  <rect x="14" y="14" width="27" height="27" rx="7" fill="#FFFFFF" />
  <rect x="21.5" y="21.5" width="12" height="12" rx="3.5" fill="#F97316" />

  <!-- 2. Sağ Üst: Menü Liste Kartı (Canlı Turuncu) -->
  <rect x="46" y="14" width="20" height="27" rx="6.5" fill="#F97316" />
  <path d="M 51.5 24 H 60.5 M 51.5 31 H 57" stroke="#09090B" stroke-width="3" stroke-linecap="round" />

  <!-- 3. Sol Alt: Alt QR Modülü / Kategori Rozeti -->
  <rect x="14" y="46" width="19" height="20" rx="6" fill="#FFFFFF" />
  <rect x="20" y="52.5" width="7" height="7" rx="2.2" fill="#09090B" />

  <!-- 4. Sağ Alt: Mobil Menü Buton / Aksiyon Kartı -->
  <rect x="38" y="46" width="28" height="20" rx="6" fill="#FFFFFF" />
  <path d="M 44.5 56 H 53.5" stroke="#09090B" stroke-width="3.2" stroke-linecap="round" />
  <circle cx="59.5" cy="56" r="2.6" fill="#F97316" />

  <!-- Tipografi: "menu" (Yuvarlak, Samimi, Saf Beyaz #FFFFFF) -->
  <g stroke="#FFFFFF" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <!-- m -->
    <path d="M 98 31 V 55" />
    <path d="M 98 40 C 98 27, 116 27, 116 40 V 55" />
    <path d="M 116 40 C 116 27, 134 27, 134 40 V 55" />
    <!-- e -->
    <path d="M 148.5 42.5 H 170 C 170 34, 164.8 29.8, 158 29.8 C 150.5 29.8, 145.8 35.2, 145.8 42.8 C 145.8 50.5, 151 55.5, 158.8 55.5 C 163.5 55.5, 166.8 53.8, 168.8 51.2" />
    <!-- n -->
    <path d="M 182 31 V 55" />
    <path d="M 182 40 C 182 27, 202 27, 202 40 V 55" />
    <!-- u -->
    <path d="M 215.5 31 V 45 C 215.5 58.8, 235.5 58.8, 235.5 45 V 31" />
    <path d="M 235.5 31 V 55" />
  </g>

  <!-- Tipografi: "GT" (Tok, Vurgulu, Canlı Turuncu #F97316) -->
  <g stroke="#F97316" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <!-- G -->
    <path d="M 282.5 27.2 A 16.5 17.5 0 1 0 284 40.5 V 38 H 271" />
    <!-- T -->
    <path d="M 297 20.8 H 325" />
    <path d="M 311 20.8 V 55" />
  </g>
</svg>
```

### C. İkon Only (Mark — 1:1 Kare App Icon & Favicon: `favicon.svg`)

Favicon (`app/icon.svg`), mobil uygulama ikonu ve daraltılmış menü çubuğu için `80x80` (`1:1`) kare sembol:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="100%" height="100%" fill="none" role="img" aria-labelledby="menugt-icon-title">
  <title id="menugt-icon-title">menuGT İkon</title>
  <!-- QR Tarayıcı Kadrajı (Viewfinder Brackets) -->
  <g stroke="#09090B" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 6 22 V 16 A 10 10 0 0 1 16 6 H 22" />
    <path d="M 58 6 H 64 A 10 10 0 0 1 74 16 V 22" />
    <path d="M 6 58 V 64 A 10 10 0 0 0 16 74 H 22" />
  </g>
  <path d="M 58 74 H 64 A 10 10 0 0 0 74 64 V 58" stroke="#F97316" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />

  <!-- Asimetrik Bento Grid (QR + Mobil Menü Arayüzü) -->
  <!-- 1. Sol Üst: Ana Ürün Görseli / QR Odak Kartı -->
  <rect x="14" y="14" width="27" height="27" rx="7" fill="#09090B" />
  <rect x="21.5" y="21.5" width="12" height="12" rx="3.5" fill="#F97316" />

  <!-- 2. Sağ Üst: Menü Liste Kartı (Canlı Turuncu) -->
  <rect x="46" y="14" width="20" height="27" rx="6.5" fill="#F97316" />
  <path d="M 51.5 24 H 60.5 M 51.5 31 H 57" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />

  <!-- 3. Sol Alt: Alt QR Modülü / Kategori Rozeti -->
  <rect x="14" y="46" width="19" height="20" rx="6" fill="#09090B" />
  <rect x="20" y="52.5" width="7" height="7" rx="2.2" fill="#FFFFFF" />

  <!-- 4. Sağ Alt: Mobil Menü Buton / Aksiyon Kartı -->
  <rect x="38" y="46" width="28" height="20" rx="6" fill="#09090B" />
  <path d="M 44.5 56 H 53.5" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" />
  <circle cx="59.5" cy="56" r="2.6" fill="#F97316" />
</svg>
```

### D. Monokrom (Solid Black — Baskı, Fatura ve Kaşe: `logo-mono-black.svg`)

Fatura, resmi evrak, lazer baskı, termal fiş yazıcısı ve kaşe üretimi için **hiçbir `opacity`, `rgba` veya beyaz (`#FFFFFF`) dolgu içermeyen**, iç detayları `fill-rule="evenodd"` negatif boşluk (cutout) tekniğiyle oyulmuş `%100 Saf Siyah (#000000)` vektör:

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 80" width="100%" height="100%" fill="none" role="img" aria-labelledby="menugt-logo-mono-title">
  <title id="menugt-logo-mono-title">menuGT - Monokrom Baskı Logosu</title>
  <!-- QR Tarayıcı Kadrajı (Viewfinder Brackets - %100 Solid Black) -->
  <g stroke="#000000" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
    <path d="M 6 22 V 16 A 10 10 0 0 1 16 6 H 22" />
    <path d="M 58 6 H 64 A 10 10 0 0 1 74 16 V 22" />
    <path d="M 6 58 V 64 A 10 10 0 0 0 16 74 H 22" />
    <path d="M 58 74 H 64 A 10 10 0 0 0 74 64 V 58" />
  </g>

  <!-- Asimetrik Bento Grid (Negatif Boşluklu, Opacity İçermeyen Saf #000000) -->
  <!-- 1. Sol Üst: QR Odak Kartı (Çerçeve + Merkez Kare) -->
  <rect x="16" y="16" width="23" height="23" rx="5.5" stroke="#000000" stroke-width="4" />
  <rect x="22" y="22" width="11" height="11" rx="3" fill="#000000" />

  <!-- 2. Sağ Üst: Menü Liste Kartı (Even-Odd Negatif Kesim) -->
  <path fill="#000000" fill-rule="evenodd" clip-rule="evenodd" d="M 52.5 14 H 59.5 A 6.5 6.5 0 0 1 66 20.5 V 34.5 A 6.5 6.5 0 0 1 59.5 41 H 52.5 A 6.5 6.5 0 0 1 46 34.5 V 20.5 A 6.5 6.5 0 0 1 52.5 14 Z M 51.5 22.5 A 1.5 1.5 0 0 0 51.5 25.5 H 60.5 A 1.5 1.5 0 0 0 60.5 22.5 H 51.5 Z M 51.5 29.5 A 1.5 1.5 0 0 0 51.5 32.5 H 57 A 1.5 1.5 0 0 0 57 29.5 H 51.5 Z" />

  <!-- 3. Sol Alt: Alt QR Modülü (Çerçeve) -->
  <rect x="16" y="48" width="15" height="16" rx="4.5" stroke="#000000" stroke-width="4" />

  <!-- 4. Sağ Alt: Aksiyon Butonu Modülü (Even-Odd Negatif Kesim) -->
  <path fill="#000000" fill-rule="evenodd" clip-rule="evenodd" d="M 44 46 H 60 A 6 6 0 0 1 66 52 V 60 A 6 6 0 0 1 60 66 H 44 A 6 6 0 0 1 38 60 V 52 A 6 6 0 0 1 44 46 Z M 44.5 54.4 A 1.6 1.6 0 0 0 44.5 57.6 H 53.5 A 1.6 1.6 0 0 0 53.5 54.4 H 44.5 Z M 59.5 53.4 A 2.6 2.6 0 1 0 59.5 58.6 A 2.6 2.6 0 1 0 59.5 53.4 Z" />

  <!-- Tipografi: "menu" (Saf Siyah #000000) -->
  <g stroke="#000000" stroke-width="7.4" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M 98 31 V 55" />
    <path d="M 98 40 C 98 27, 116 27, 116 40 V 55" />
    <path d="M 116 40 C 116 27, 134 27, 134 40 V 55" />
    <path d="M 148.5 42.5 H 170 C 170 34, 164.8 29.8, 158 29.8 C 150.5 29.8, 145.8 35.2, 145.8 42.8 C 145.8 50.5, 151 55.5, 158.8 55.5 C 163.5 55.5, 166.8 53.8, 168.8 51.2" />
    <path d="M 182 31 V 55" />
    <path d="M 182 40 C 182 27, 202 27, 202 40 V 55" />
    <path d="M 215.5 31 V 45 C 215.5 58.8, 235.5 58.8, 235.5 45 V 31" />
    <path d="M 235.5 31 V 55" />
  </g>

  <!-- Tipografi: "GT" (Tok, Vurgulu, Saf Siyah #000000) -->
  <g stroke="#000000" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none">
    <path d="M 282.5 27.2 A 16.5 17.5 0 1 0 284 40.5 V 38 H 271" />
    <path d="M 297 20.8 H 325" />
    <path d="M 311 20.8 V 55" />
  </g>
</svg>
```

## 3. Mini Marka Kılavuzu (Brand Guidelines) & CSS Değişkenleri

### A. Güvenli Boşluk (Clear Space) ve Minimum Boyut Kuralları

* **Birim Tanımı (`X`):** İkon içerisindeki sağ üst turuncu Bento kartının genişliği (`20 birim`) temel ölçü birimi (`1X`) olarak kabul edilir.
* **Koruma Alanı (Clear Space):** Yatay logonun dört bir yanında en az **`0.5X` (`10px`)**, ikon-metin arasında ise **`1.2X` (`24px`)** güvenli boşluk bırakılmalıdır. Bu alan içerisine hiçbir başka grafik öğe, buton veya kenarlık giremez.
* **Minimum Kullanım Boyutları:**
  * **Yatay Logo (`logo.svg` / `logo-dark.svg`):** Dijital ekranlarda minimum `height: 28px` (`width: 119px`), baskıda minimum `24 mm` genişlik.
  * **Kare Sembol (`favicon.svg`):** Dijital ekranlarda minimum `16x16 px`, baskıda minimum `8x8 mm`.

### B. Tam Kurumsal Renk Paleti

| Rol | Renk Adı | HEX | RGB | Tailwind Karşılığı | Kullanım Amacı |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary Accent** | Canlı Menü Turuncusu | `#F97316` | `249, 115, 22` | `orange-500` | İkon odak parçaları, "GT" vurgusu, ana CTA butonları ve aktif durumlar. |
| **Accent Hover / Glow** | Elektrik Turuncu | `#FF5500` | `255, 85, 0` | Özel (`--brand-orange-vivid`) | Buton `hover` geçişleri, QR tarama vurgu efektleri ve rozetler. |
| **Primary Dark** | Derin Antrasit | `#09090B` | `9, 9, 11` | `zinc-950` | Açık temada ana metin ve Bento kart dolguları; koyu temada ana sayfa arka planı. |
| **Dark Elevated** | Koyu Bento Yüzeyi | `#18181B` | `24, 24, 27` | `zinc-900` | Koyu temada menü kartları, modal pencereler ve üst bar arka planı. |
| **Pure Light** | Saf Beyaz | `#FFFFFF` | `255, 255, 255` | `white` | Açık tema kart yüzeyi ve koyu tema logo/metin rengi. |
| **Print Black** | Saf Baskı Siyahı | `#000000` | `0, 0, 0` | `black` | Yalnızca monokrom (`logo-mono-black.svg`), kaşe ve fatura çıktılarında kullanılır. |

### C. Önerilen Google Fonts Eşleşmesi ve CSS Değişkenleri (`globals.css`)

Web arayüzünde (`menugt.mehmetkaban.tr`) SVG logodaki yuvarlak ve samimi "menu" ile tok "GT" karakterini birebir tamamlayan Google Fonts kombinasyonu:
* **Başlık ve Marka Vurguları (`--font-display`):** `Nunito` (700/800/900) veya `Fredoka` (600/700)
* **Arayüz, Menü Listeleri ve Fiyatlar (`--font-sans`):** `Plus Jakarta Sans` (400/500/600/700)
* **URL Slug ve QR Kod Etiketleri (`--font-mono`):** `JetBrains Mono` (500)

Aşağıdaki bloğu doğrudan Next.js projenizin `app/globals.css` dosyasına ekleyebilirsiniz:

```css
/* Google Fonts Import (Next.js next/font/google alternatifidir) */
@import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@500&family=Nunito:wght@700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

:root {
  /* 1. Kurumsal Marka Renkleri (Brand Colors) */
  --brand-orange: #F97316;
  --brand-orange-vivid: #FF5500;
  --brand-orange-soft: rgba(249, 115, 22, 0.12);
  --brand-anthracite: #09090B;
  --brand-white: #FFFFFF;
  --brand-print-black: #000000;

  /* 2. Açık Tema (Light Mode) Yüzey ve Metin Değişkenleri */
  --bg-canvas: #FAFAFA;
  --bg-surface: #FFFFFF;
  --bg-muted: #F4F4F5;
  --text-primary: #09090B;
  --text-secondary: #52525B;
  --border-subtle: #E4E4E7;

  /* 3. Tipografi Ailesi (Typography Tokens) */
  --font-display: 'Nunito', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-sans: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
  --font-mono: 'JetBrains Mono', monospace;

  /* 4. Bento Grid Köşe Yuvarlaklığı ve Боşluk Kuralları */
  --logo-clear-space: 0.625rem; /* 10px (0.5X) */
  --radius-bento-sm: 0.5rem;    /* 8px */
  --radius-bento-md: 0.875rem;  /* 14px */
  --radius-bento-lg: 1.25rem;   /* 20px */
}

.dark,
[data-theme="dark"] {
  /* Koyu Tema (Dark Mode) Yüzey ve Metin Değişkenleri */
  --bg-canvas: #09090B;
  --bg-surface: #18181B;
  --bg-muted: #27272A;
  --text-primary: #FFFFFF;
  --text-secondary: #A1A1AA;
  --border-subtle: #27272A;
  --brand-orange-soft: rgba(249, 115, 22, 0.18);
}
```
