import type { Metadata } from "next";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import CopyEmailButton from "./CopyEmailButton";
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Database,
  ShieldCheck,
  Zap,
  Globe,
  Layers,
  Lock,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  Cpu,
  Terminal,
  FileCode2,
  Eye,
  Store,
  UserCheck,
} from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "Hakkında & Geliştirici | menuGT - Mehmet Kaban",
  },
  description:
    "menuGT Dijital QR Menü ve Masa Kartı Platformunun ürün hikayesi, uçtan uca güvenli yazılım mimarisi (Next.js, TypeScript, PostgreSQL RLS) ve geliştiricisi Mehmet Kaban hakkında bilgiler.",
  alternates: {
    canonical: "https://menugt.mehmetkaban.tr/hakkinda",
  },
  openGraph: {
    title: "Hakkında & Geliştirici | menuGT - Mehmet Kaban",
    description:
      "Yerel işletmeler için dakikalar içinde kurulan dijital QR menü platformu menuGT'nin hikayesi, mühendislik mimarisi ve geliştirici iletişim bilgileri.",
    url: "https://menugt.mehmetkaban.tr/hakkinda",
    siteName: "menuGT",
    locale: "tr_TR",
    type: "profile",
  },
};

const ARCHITECTURE_HIGHLIGHTS = [
  {
    icon: ShieldCheck,
    badge: "PostgreSQL RLS & SECURITY DEFINER",
    title: "Çok Kiracılı (Multi-Tenant) Veri İzolasyonu",
    description:
      "Her işletmenin kategori, ürün ve görsel verileri PostgreSQL Row-Level Security (RLS) politikaları ve izole sahiplik doğrulama fonksiyonları (is_business_owner) ile satır düzeyinde korunur.",
  },
  {
    icon: Lock,
    badge: "Column-Level Privileges",
    title: "Sütun Bazlı Yetkilendirme & Gizlilik",
    description:
      "Anonim ziyaretçiler yalnızca kamuya açık menü sütunlarını okuyabilir; user_id ve plan_tier gibi iç sistem sütunları veritabanı motoru seviyesinde (REVOKE/GRANT) izole edilmiştir.",
  },
  {
    icon: Database,
    badge: "FOR UPDATE Row Locking",
    title: "Eşzamanlılık Kilitli Kota Trigger'ları",
    description:
      "Ücretsiz paket limitleri (15 kategori ve 100 ürün) yalnızca arayüzde değil, yarış durumlarını (race condition) önleyen FOR UPDATE satır kilitli PostgreSQL trigger'ları ile korunur.",
  },
  {
    icon: Zap,
    badge: "Client-Side WebP Engine",
    title: "Akıllı WebP Görsel Sıkıştırma & Güvenli Depolama",
    description:
      "Yüklenen yüksek çözünürlüklü yemek fotoğrafları tarayıcıda otomatik olarak ~400 KB WebP formatına dönüştürülür; Supabase Storage üzerinde MIME ve boyut kısıtlamalarıyla saklanır.",
  },
  {
    icon: Code2,
    badge: "Next.js App Router & TypeScript",
    title: "Modern Full-Stack & Uçtan Uca Tip Güvenliği",
    description:
      "React Server Components, önbelleklenmiş oturum yönetimi, dinamik tema motoru ve katı TypeScript şemalarıyla yüksek performanslı ve bakımı kolay SaaS mimarisi.",
  },
  {
    icon: Globe,
    badge: "Technical SEO & Security Headers",
    title: "Dinamik SEO, JSON-LD ve HTTP Sertleştirmesi",
    description:
      "Otomatik üretilen dinamik sitemap.xml, SoftwareApplication/Restaurant JSON-LD yapısal verileri, OpenRoute doğrulaması ve katı HTTP güvenlik başlıkları (X-Frame-Options, CSP/Nosniff).",
  },
];

const TECH_STACK_BADGES = [
  "Next.js (App Router)",
  "TypeScript",
  "Tailwind CSS",
  "Supabase Auth & Storage",
  "PostgreSQL RLS",
  "PL/pgSQL Triggers",
  "WebP Canvas Optimization",
  "Schema.org JSON-LD",
];

export default function AboutDeveloperPage() {
  const aboutPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "Hakkında & Geliştirici | menuGT - Mehmet Kaban",
    url: "https://menugt.mehmetkaban.tr/hakkinda",
    description:
      "menuGT Dijital QR Menü Platformunun ürün hikayesi, yazılım mühendisliği mimarisi ve geliştiricisi Mehmet Kaban hakkında bilgiler.",
    mainEntity: {
      "@type": "Person",
      name: "Mehmet Kaban",
      url: "https://mehmetkaban.tr",
      email: "mailto:mehmetkbn06@gmail.com",
      sameAs: [
        "https://mehmetkaban.tr",
        "https://github.com/MehmetKBN",
        "https://www.linkedin.com/in/mehmet-kaban/",
      ],
      knowsAbout: [
        "Full-Stack Web Development",
        "Next.js",
        "TypeScript",
        "PostgreSQL",
        "Database Security & Row-Level Security",
        "SaaS Architecture",
      ],
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF7ED] via-white to-slate-50 flex flex-col justify-between text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(aboutPageJsonLd),
        }}
      />

      {/* ====================================================================
          ÜST GEZİNME BARI (STICKY HEADER)
         ==================================================================== */}
      <header className="w-full border-b border-orange-100/80 bg-white/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            aria-label="menuGT Ana Sayfa"
            className="flex items-center shrink-0"
          >
            <BrandLogo
              variant="light"
              height={34}
              className="h-8 sm:h-9 w-auto"
            />
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/menu"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-orange-600 hover:text-orange-700 transition-colors"
            >
              <Eye className="w-4 h-4" />
              <span>Canlı Demo Menü</span>
            </Link>

            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 hover:text-orange-600 transition-all"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Ana Sayfaya Dön</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================================================================
            1. ÜRÜNÜN HİKAYESİ VE AMACI
           ================================================================== */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-10 pb-14 sm:py-16">
          <div className="bg-white rounded-[32px] border border-slate-200/80 shadow-sm p-6 sm:p-10 lg:p-12 space-y-8 relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-orange-100/60 blur-3xl pointer-events-none" />

            <div className="relative z-10 space-y-5 max-w-3xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-900 border border-orange-200/80 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>Ürün Hikayesi &amp; Geliştirici Vizyonu</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-slate-900 tracking-tight leading-[1.15]">
                Yerel İşletmeler İçin Sade, Hızlı ve Güvenilir Dijital Menü
                Altyapısı
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-700 leading-relaxed font-medium">
                <strong className="font-extrabold text-slate-900">menuGT</strong>,
                yerel kafe, restoran, pastane, lokanta ve pub işletmelerinin
                karmaşık restoran otomasyonlarına, ağır donanım yatırımlarına
                veya sürekli tekrarlanan matbaa maliyetlerine katlanmadan
                dakikalar içinde kendi dijital QR menülerini ve baskıya hazır
                masa kartlarını oluşturabilmeleri amacıyla{" "}
                <strong className="font-extrabold text-orange-600">
                  Mehmet Kaban
                </strong>{" "}
                tarafından geliştirilmiştir.
              </p>
            </div>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5 pt-2">
              <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center font-extrabold text-sm">
                  01
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Problem: Matbaa ve Karmaşa
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Fiyat değişimlerinde menüleri yeniden bastırmak hem maliyetli
                  hem de zaman kaybettiricidir; mevcut kurumsal POS sistemleri
                  ise butik işletmeler için fazla karmaşıktır.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center font-extrabold text-sm">
                  02
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Çözüm: 2 Dakikada Canlı Menü
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Teknik bilgi gerektirmeyen yönetim paneli sayesinde işletmeler
                  ürünlerini ekler, tükenen ürünleri tek şalterle gizler ve A5
                  masa kartını anında indirir.
                </p>
              </div>

              <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-stone-200/80 space-y-2">
                <div className="w-9 h-9 rounded-xl bg-orange-600 text-white flex items-center justify-center font-extrabold text-sm">
                  03
                </div>
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  Yaklaşım: Kurumsal Güvenlik
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                  Kullanıcı arayüzündeki sadelik, arka planda kurumsal
                  seviyede veritabanı izolasyonu, otomatik görsel optimizasyonu
                  ve modern web standartlarıyla desteklenir.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            2. MÜHENDİSLİK VE MİMARİ YAKLAŞIM (KARİYER & TEKNİK VİTRİN)
           ================================================================== */}
        <section
          id="mimari"
          className="py-14 sm:py-16 bg-white border-y border-slate-200/80"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2.5 max-w-2xl">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
                  <Cpu className="w-4 h-4" />
                  <span>Mühendislik &amp; Sistem Mimarisi</span>
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Teknik Mimari Özeti ve Güvenlik Standartları
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  menuGT; yalnızca görsel bir arayüz değil, veritabanı
                  seviyesinde yetkilendirme, eşzamanlılık kontrolü ve performans
                  optimizasyonlarıyla uçtan uca mühendislik prensipleriyle
                  inşa edilmiş bir SaaS uygulamasıdır.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold shrink-0 self-start md:self-auto">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>8/8 PostgreSQL Güvenlik Denetimi Doğrulandı</span>
              </div>
            </div>

            {/* Teknoloji Rozetleri */}
            <div className="flex flex-wrap items-center gap-2">
              {TECH_STACK_BADGES.map((tech) => (
                <span
                  key={tech}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200/90 text-slate-800 text-xs font-bold font-mono"
                >
                  <Terminal className="w-3 h-3 text-orange-600 shrink-0" />
                  {tech}
                </span>
              ))}
            </div>

            {/* 6'lı Mimari Kartları */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ARCHITECTURE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="p-6 rounded-3xl bg-slate-50/90 border border-slate-200/80 flex flex-col justify-between space-y-4 hover:border-orange-200 hover:bg-white transition-all shadow-2xs"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="text-[11px] font-mono font-bold text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200/80 truncate">
                          {item.badge}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900">
                        {item.title}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ==================================================================
            3. GELİŞTİRİCİ İLETİŞİM VE İŞ BİRLİĞİ KARTI
           ================================================================== */}
        <section id="iletisim" className="max-w-5xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
          <div className="rounded-[32px] bg-slate-900 text-white p-6 sm:p-10 lg:p-12 shadow-xl relative overflow-hidden">
            <div className="absolute -top-24 -right-24 w-80 h-80 rounded-full bg-orange-600/20 blur-3xl pointer-events-none" />
            <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              {/* Sol: Geliştirici Bilgisi & E-posta Kopyalama */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-xs font-bold">
                  <UserCheck className="w-3.5 h-3.5 text-orange-400" />
                  <span>Geliştirici &amp; İletişim</span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    Mehmet Kaban
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-orange-400">
                    Yazılım Geliştirici &bull; menuGT Kurucu Geliştiricisi
                  </p>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl">
                  İşletmeniz için özel dijital menü kurulumu ve teknik destek
                  taleplerinizde veya yazılım mühendisliği, akademik projeler ve
                  kariyer iş birlikleri için doğrudan iletişime geçebilirsiniz.
                </p>

                <div className="pt-1 space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Doğrudan E-posta İletişimi (Kişisel)
                  </p>
                  <CopyEmailButton email="mehmetkbn06@gmail.com" />
                </div>
              </div>

              {/* Sağ: Bağlantı Kartları (Web, GitHub, LinkedIn) */}
              <div className="lg:col-span-5 space-y-3">
                <a
                  href="https://mehmetkaban.tr"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-500/40 transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-orange-600/20 border border-orange-500/30 text-orange-400 flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-400">
                        Kişisel Web Sitesi &amp; Portfolyo
                      </p>
                      <p className="text-sm font-extrabold text-white truncate group-hover:text-orange-300 transition-colors">
                        mehmetkaban.tr
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-orange-400 shrink-0 transition-colors" />
                </a>

                <a
                  href="https://github.com/MehmetKBN"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-500/40 transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-white flex items-center justify-center shrink-0">
                      <FileCode2 className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-400">
                        GitHub Profili
                      </p>
                      <p className="text-sm font-extrabold text-white truncate group-hover:text-orange-300 transition-colors">
                        github.com/MehmetKBN
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-orange-400 shrink-0 transition-colors" />
                </a>

                <a
                  href="https://www.linkedin.com/in/mehmet-kaban/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-500/40 transition-all"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/30 text-sky-300 flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-slate-400">
                        LinkedIn Profili
                      </p>
                      <p className="text-sm font-extrabold text-white truncate group-hover:text-orange-300 transition-colors">
                        linkedin.com/in/mehmet-kaban
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-orange-400 shrink-0 transition-colors" />
                </a>
              </div>
            </div>

            {/* Alt Hızlı Eylem Çubuğu */}
            <div className="relative z-10 mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 text-xs text-slate-300">
                <Store className="w-4 h-4 text-orange-400 shrink-0" />
                <span>
                  Ürünü canlı deneyimlemek için örnek menüyü inceleyebilir veya
                  ücretsiz hesap açabilirsiniz.
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto justify-center sm:justify-end">
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs font-bold transition-all"
                >
                  <Eye className="w-3.5 h-3.5 text-orange-400" />
                  <span>Canlı Demo (/menu)</span>
                </Link>
                <Link
                  href="/login?tab=register"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-bold transition-all"
                >
                  <span>Ücretsiz Menünü Oluştur</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ====================================================================
          FOOTER
         ==================================================================== */}
      <footer className="border-t border-slate-200/80 bg-white py-8 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto flex flex-col gap-4 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Link href="/" aria-label="menuGT Ana Sayfa" className="shrink-0">
                <BrandLogo variant="light" height={28} className="h-7 w-auto" />
              </Link>
              <span>&bull; Hızlı Dijital QR Menü Platformu</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
              <Link href="/" className="hover:text-orange-600">
                Ana Sayfa
              </Link>
              <Link href="/menu" className="hover:text-orange-600">
                Örnek Menü
              </Link>
              <Link
                href="/hakkinda"
                className="text-orange-600 font-bold hover:text-orange-700"
              >
                Hakkında
              </Link>
              <Link href="/gizlilik" className="hover:text-orange-600">
                KVKK &amp; Gizlilik
              </Link>
              <Link href="/kullanim-kosullari" className="hover:text-orange-600">
                Kullanım Koşulları
              </Link>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <p>
              &copy; 2026 <strong className="text-slate-600">menuGT</strong>{" "}
              &mdash;{" "}
              <a
                href="https://mehmetkaban.tr"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-600 hover:text-orange-600 font-semibold transition-colors"
              >
                Mehmet Kaban
              </a>{" "}
              tarafından geliştirilmiştir.
            </p>
            <p>menugt.mehmetkaban.tr</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
