import { cache } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import LogoutButton from "@/app/dashboard/LogoutButton";
import BrandLogo from "@/components/BrandLogo";
import {
  QrCode,
  CheckCircle2,
  Sparkles,
  Smartphone,
  Store,
  ArrowRight,
  LayoutDashboard,
  LogIn,
  UserCheck,
  ExternalLink,
  Wifi,
  Printer,
  ToggleRight,
  Zap,
  AlignLeft,
  LayoutGrid,
  Moon,
  Clock,
  ShieldCheck,
  Eye,
  HelpCircle,
  ChevronDown,
  Layers,
  Package,
  Image as ImageIcon,
  Code2,
  Mail,
} from "lucide-react";

type UserSessionSummary = {
  isLoggedIn: boolean;
  email?: string;
  businessName?: string;
  businessSlug?: string;
};

const FAQ_ITEMS = [
  {
    question: "Ücretsiz QR menü nasıl oluşturulur?",
    answer:
      "menuGT (menugt.mehmetkaban.tr) üzerinden e-posta adresiniz veya Google hesabınızla ücretsiz kayıt olun. İşletme adınızı ve benzersiz menü linkinizi seçtikten sonra yönetim panelinden kategorilerinizi, ürünlerinizi ve fiyatlarınızı ekleyerek dijital QR menünüzü 2 dakika içinde yayınlayabilirsiniz.",
  },
  {
    question: "Fiyatları değiştirdiğimde masadaki QR kod değişir mi?",
    answer:
      "Hayır, kesinlikle değişmez. QR kodunuz işletmenizin sabit menü adresine (menugt.mehmetkaban.tr/m/isletme-adiniz) yönlendirir. Yönetim panelinden fiyat güncellediğinizde, yeni ürün eklediğinizde veya menü şablonunu değiştirdiğinizde masadaki QR kartlarını yenilemenize gerek kalmadan değişiklikler anında müşterilerinize yansır.",
  },
  {
    question: "QR masa kartını nasıl bastırabilirim?",
    answer:
      "Yönetim panelinizdeki 'QR Kod & Masa Kartı' sekmesinden Modern Minimal, Gece & Lüks veya Marka Vurgulu masa kartı tasarımlarından birini seçebilirsiniz. Hazırlanan A5/A6 dikey oranlı masa kartını yüksek çözünürlüklü PNG görsel olarak indirebilir veya 'Doğrudan Yazdır / PDF' butonuyla kendi yazıcınızdan ya da matbaadan hemen çıktı alabilirsiniz.",
  },
  {
    question: "Fotoğraf yüklerken boyut sınırı var mı?",
    answer:
      "Telefonunuzla çektiğiniz yüksek çözünürlüklü (15 MB'a kadar JPG, PNG, WebP) yemek ve ürün fotoğraflarını doğrudan yükleyebilirsiniz. menuGT akıllı görsel motoru, yüklediğiniz fotoğrafları tarayıcınızda otomatik olarak maksimum 400 KB boyutunda WebP formatına sıkıştırır; böylece menünüz en zayıf internet çekiminde bile saniyesinde açılır.",
  },
  {
    question: "Kaç kategori ve ürün ekleyebilirim?",
    answer:
      "Ücretsiz Başlangıç Paketi kapsamında her işletme hesabında 15 adet kategori ve toplam 100 adet ürün ekleme hakkı tamamen ücretsiz olarak sunulmaktadır. Bu kapasite standart bir kafe, restoran, pastane, burgerci veya pub işletmesinin tüm menüsü için fazlasıyla yeterlidir.",
  },
];

const getUserSessionSummary = cache(
  async (): Promise<{
    initialUser: InitialUser;
    initialBusiness: InitialBusiness;
  }> => {
    const empty = { initialUser: null, initialBusiness: null };
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (
      !url ||
      !anonKey ||
      url === "buraya_supabase_project_url_yapistirin" ||
      anonKey === "buraya_supabase_anon_public_key_yapistirin" ||
      !url.startsWith("http")
    ) {
      return empty;
    }

    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return empty;
      }

      const { data: business } = await supabase
        .from("businesses")
        .select("business_name, slug")
        .eq("user_id", user.id)
        .maybeSingle();

      return {
        initialUser: { email: user.email },
        initialBusiness: business
          ? { business_name: business.business_name, slug: business.slug }
          : null,
      };
    } catch {
      return empty;
    }
  }
);

type InitialUser = { email?: string } | null;
type InitialBusiness = { business_name: string; slug: string } | null;

function toSession(
  initialUser: InitialUser,
  initialBusiness: InitialBusiness
): UserSessionSummary {
  if (!initialUser) return { isLoggedIn: false };
  return {
    isLoggedIn: true,
    email: initialUser.email,
    businessName: initialBusiness?.business_name,
    businessSlug: initialBusiness?.slug,
  };
}

function HeaderAuthActions({
  initialUser,
  initialBusiness,
}: {
  initialUser: InitialUser;
  initialBusiness: InitialBusiness;
}) {
  const session = toSession(initialUser, initialBusiness);

  if (session.isLoggedIn) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <Link
          href="/dashboard"
          prefetch={false}
          className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-orange-600/20 transition-all whitespace-nowrap shrink-0"
        >
          <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">Panel</span>
          <span className="hidden sm:inline">Yönetim Paneli</span>
        </Link>
        <LogoutButton compact />
      </div>
    );
  }

  return (
    <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
      <Link
        href="/login"
        className="inline-flex items-center gap-1 px-2.5 py-2 sm:px-3.5 sm:py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:text-orange-600 hover:bg-orange-50/60 transition-all whitespace-nowrap"
      >
        <LogIn className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
        <span>Giriş Yap</span>
      </Link>
      <Link
        href="/login?tab=register"
        className="inline-flex items-center gap-1 px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-orange-600/20 transition-all whitespace-nowrap"
      >
        <span className="sm:hidden">Ücretsiz Başla</span>
        <span className="hidden sm:inline">Ücretsiz Menünü Oluştur</span>
        <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 hidden sm:inline" />
      </Link>
    </div>
  );
}

function HeroActionButtons({
  initialUser,
  initialBusiness,
}: {
  initialUser: InitialUser;
  initialBusiness: InitialBusiness;
}) {
  const session = toSession(initialUser, initialBusiness);

  if (session.isLoggedIn) {
    return (
      <div className="space-y-3 pt-1">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium max-w-full">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="truncate">
            <strong>{session.businessName ?? session.email}</strong> hesabınız
            aktif
          </span>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-center lg:items-start justify-center lg:justify-start gap-3">
          <Link
            href="/dashboard"
            prefetch={false}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/25 transition-all"
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            <span>Yönetim Paneline Git</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>

          {session.businessSlug ? (
            <Link
              href={`/m/${session.businessSlug}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base shadow-xs transition-all"
            >
              <span>Canlı Menüm (/m/{session.businessSlug})</span>
              <ExternalLink className="w-4 h-4 text-orange-600 shrink-0" />
            </Link>
          ) : (
            <Link
              href="/menu"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base shadow-xs transition-all"
            >
              <Eye className="w-4 h-4 text-orange-600 shrink-0" />
              <span>Örnek Menüyü Gör</span>
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row flex-wrap items-center lg:items-start justify-center lg:justify-start gap-3.5 pt-1">
      <Link
        href="/login?tab=register"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/25 transition-all"
      >
        <span>Ücretsiz Menünü Oluştur</span>
        <ArrowRight className="w-5 h-5" />
      </Link>

      <Link
        href="/menu"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border-2 border-orange-200 bg-white hover:bg-orange-50/60 text-slate-900 font-bold text-sm sm:text-base shadow-xs transition-all"
      >
        <Eye className="w-4 h-4 text-orange-600 shrink-0" />
        <span>Örnek Menüyü Gör</span>
      </Link>
    </div>
  );
}

// Oturum bilgisi sunucuda çekilip prop olarak geçirildiği için sayfa istek anında
// (skeleton olmadan) doğru butonlarla render edilir.
export const instant = false;

export default async function HomePage() {
  const { initialUser, initialBusiness } = await getUserSessionSummary();
  const softwareApplicationJsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "menuGT",
    url: "https://menugt.mehmetkaban.tr",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web, iOS, Android",
    description:
      "Kafe, restoran, lokanta ve pub işletmeleri için ücretsiz dijital QR menü ve baskıya hazır A5 masa kartı oluşturma sistemi.",
    author: {
      "@type": "Person",
      name: "Mehmet Kaban",
      url: "https://mehmetkaban.tr",
    },
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "TRY",
      description:
        "15 Kategori, 100 Ürün, 3 Menü Şablonu ve Baskıya Hazır A5 QR Masa Kartı içeren Ücretsiz Başlangıç Paketi.",
    },
  };

  const faqPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#FFF7ED] via-white to-slate-50 flex flex-col justify-between text-slate-900">
      {/* Yapısal Veri (JSON-LD: SoftwareApplication & FAQPage) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(softwareApplicationJsonLd),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqPageJsonLd),
        }}
      />

      {/* ====================================================================
          ÜST GEZİNME BARI (STICKY NAVBAR)
         ==================================================================== */}
      <header className="w-full border-b border-orange-100/80 bg-white/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2 lg:gap-4">
          <div className="flex items-center gap-4 lg:gap-5 xl:gap-8 min-w-0">
            <Link
              href="/"
              aria-label="menuGT Ana Sayfa"
              className="flex items-center shrink-0"
            >
              <BrandLogo
                variant="light"
                height={36}
                className="h-8 sm:h-9 w-auto"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-4 lg:gap-5 xl:gap-6 text-sm font-semibold text-slate-600">
              <Link
                href="/menu"
                className="text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Örnek Menü</span>
              </Link>
              <a
                href="#nasil-calisir"
                className="hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
              >
                Nasıl Çalışır?
              </a>
              <a
                href="#sablonlar"
                className="hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
              >
                Şablonlar
              </a>
              <a
                href="#ucretsiz-paket"
                className="hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
              >
                Ücretsiz Paket
              </a>
              <a
                href="#sss"
                className="hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
              >
                SSS
              </a>
              <Link
                href="/hakkinda"
                className="hover:text-orange-600 transition-colors whitespace-nowrap shrink-0"
              >
                Hakkında
              </Link>
            </nav>
          </div>

          <HeaderAuthActions
            initialUser={initialUser}
            initialBusiness={initialBusiness}
          />
        </div>

        {/* Mobil Hızlı Gezinme Şeridi */}
        <nav
          aria-label="Mobil Gezinme"
          className="md:hidden border-t border-orange-100/70 bg-white/95 px-3.5 py-2 flex items-center justify-between gap-2 overflow-x-auto text-xs font-semibold text-slate-600"
        >
          <Link
            href="/menu"
            className="text-orange-600 font-bold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Örnek Menü</span>
          </Link>
          <a
            href="#nasil-calisir"
            className="hover:text-orange-600 whitespace-nowrap shrink-0"
          >
            Nasıl Çalışır?
          </a>
          <a
            href="#ucretsiz-paket"
            className="hover:text-orange-600 whitespace-nowrap shrink-0"
          >
            Ücretsiz Paket
          </a>
          <a
            href="#sss"
            className="hover:text-orange-600 whitespace-nowrap shrink-0"
          >
            SSS
          </a>
          <Link
            href="/hakkinda"
            className="hover:text-orange-600 whitespace-nowrap shrink-0"
          >
            Hakkında
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* ==================================================================
            1. HERO ALANI (BAŞLIK, CTA VE GERÇEKÇİ CANLI TELEFON ÖNİZLEMESİ)
           ================================================================== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Sol: Değer Önerisi ve Aksiyon Butonları */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-900 border border-orange-200/80 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                <span>Kafe, Restoran, Lokanta ve Pub İşletmeleri İçin</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                İşletmenizin Dijital{" "}
                <span className="text-orange-600">QR Menüsünü</span> 2 Dakikada
                Yayınlayın.
              </h1>

              <p className="text-base sm:text-lg text-slate-700 font-medium max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                <strong className="font-extrabold text-slate-900">menuGT</strong>{" "}
                ile matbaa masrafına ve eskiyen kağıt menülere son verin.
                Fiyatları saniyeler içinde telefonunuzdan güncelleyin, tükenen
                ürünleri tek şalterle gizleyin ve baskıya hazır A5 QR masa
                kartınızı hemen indirin.
              </p>

              {/* Oturum Duyarlı Hero Butonları */}
              <HeroActionButtons
                initialUser={initialUser}
                initialBusiness={initialBusiness}
              />

              {/* Güven Rozetleri */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2.5 text-xs sm:text-sm font-bold text-slate-800">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  15 Kategori &amp; 100 Ürün Ücretsiz
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Baskıya Hazır A5 Masa Kartı
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 shadow-2xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Anında Fiyat Güncelleme
                </span>
              </div>
            </div>

            {/* Sağ: Gerçekçi Canlı Telefon Önizlemesi (/menu Bağlantılı) */}
            <div className="lg:col-span-5 relative flex flex-col items-center">
              {/* Arka Plan Dekoratif Işıma */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-orange-200/40 via-amber-100/30 to-transparent rounded-full blur-2xl pointer-events-none" />

              <div className="relative w-full max-w-[350px] space-y-4">
                {/* Sağ Üstte Yüzen (Hiçbir Butonla Çakışmayan) Masa Kartı Rozeti */}
                <div className="hidden sm:flex absolute -top-5 -right-4 z-20 bg-white rounded-2xl border border-slate-200 shadow-xl px-3.5 py-2.5 items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <QrCode className="w-5 h-5 text-orange-400" />
                  </div>
                  <div className="text-left whitespace-nowrap">
                    <p className="text-xs font-extrabold text-slate-900">
                      Baskıya Hazır Masa Kartı
                    </p>
                    <p className="text-[10px] font-semibold text-slate-500">
                      A5 / A6 PNG &amp; PDF Çıktı
                    </p>
                  </div>
                </div>

                {/* Telefon Çerçevesi (Gerçek Ekran Görüntüsü Görünümü) */}
                <div className="bg-white rounded-[38px] border-[7px] border-slate-900 shadow-2xl overflow-hidden">
                  {/* Üst Kamera Çentiği & Vurgu Barı */}
                  <div className="bg-slate-900 py-1.5 flex justify-center">
                    <div className="w-20 h-3 rounded-full bg-slate-800" />
                  </div>
                  <div className="bg-orange-600 h-1.5 w-full" />

                  {/* İşletme Başlığı */}
                  <div className="p-3.5 bg-[#FAF8F5] border-b border-stone-200/80 space-y-2.5">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=200&q=80"
                        alt="Aroma Artisan Cafe & Bistro Logo"
                        className="w-11 h-11 rounded-2xl object-cover border border-stone-200 shadow-2xs shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-extrabold text-[13px] sm:text-sm text-slate-900 leading-tight">
                          Aroma Artisan Cafe &amp; Bistro
                        </p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3 text-orange-600 shrink-0" />
                          <span>08:00 - 23:30 &bull; Wi-Fi Aktif</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-stone-200 text-[10px] font-bold text-slate-700">
                        <Wifi className="w-3 h-3 text-orange-600" />
                        AromaCafe_5G
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-stone-200 text-[10px] font-bold text-slate-700">
                        @aromaartisancafe
                      </span>
                    </div>
                  </div>

                  {/* Kategori Sekmeleri */}
                  <div className="px-3.5 py-2 bg-white border-b border-slate-100 flex items-center gap-1.5 overflow-hidden">
                    <span className="px-2.5 py-1 rounded-full bg-orange-600 text-white text-[10px] font-bold shrink-0">
                      Özel Kahveler
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold shrink-0">
                      El Yapımı Tatlılar
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold shrink-0">
                      Burgerler
                    </span>
                  </div>

                  {/* Fotoğraflı Gerçek Ürün Kartları */}
                  <div className="p-3.5 space-y-2.5 bg-white">
                    <div className="p-2 rounded-2xl border border-slate-100 flex items-center gap-2.5 shadow-2xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=200&q=80"
                        alt="Cortado ve Tereyağlı Kruvasan"
                        className="w-13 h-13 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          Cortado &amp; Kruvasan
                        </p>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          %100 Arabica çift shot espresso, taze kruvasan
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-orange-600 text-white font-extrabold text-xs shrink-0">
                        165 ₺
                      </span>
                    </div>

                    <div className="p-2 rounded-2xl border border-slate-100 flex items-center gap-2.5 shadow-2xs">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=200&q=80"
                        alt="San Sebastian Cheesecake"
                        className="w-13 h-13 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          San Sebastian Cheesecake
                        </p>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          Sıcak Belçika çikolata sosu ve taze çilek ile
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-orange-600 text-white font-extrabold text-xs shrink-0">
                        195 ₺
                      </span>
                    </div>

                    <div className="p-2 rounded-2xl border border-slate-100 bg-slate-50/90 opacity-65 flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src="https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=200&q=80"
                        alt="Çilekli ve Muzlu Magnolia"
                        className="w-13 h-13 rounded-xl object-cover grayscale shrink-0"
                      />
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-slate-800 truncate">
                            Çilekli Magnolia
                          </p>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700 shrink-0">
                            TÜKENDİ
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 line-clamp-1">
                          Günlük taze sütlü vanilya kreması
                        </p>
                      </div>
                      <span className="text-xs font-bold text-slate-400 line-through shrink-0">
                        150 ₺
                      </span>
                    </div>
                  </div>
                </div>

                {/* Telefonun Altında Bağımsız, Ferah ve Tam Görünür Canlı Demo Butonu */}
                <Link
                  href="/menu"
                  className="w-full py-3.5 px-5 rounded-2xl bg-slate-900 hover:bg-orange-600 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-all shadow-lg shadow-slate-900/15"
                >
                  <Eye className="w-4 h-4 text-orange-400 shrink-0" />
                  <span>Canlı Örnek Menüyü İncele (/menu)</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            2. NASIL ÇALIŞIR? (3 BASİT ADIM)
           ================================================================== */}
        <section
          id="nasil-calisir"
          className="bg-white border-y border-slate-200/70 py-16 sm:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                3 Adımda Kurulum
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Menünüzü Hazırlamak Hiç Bu Kadar Kolay Olmamıştı
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Tasarımcıya veya yazılımcıya ihtiyaç duymadan, kendi
                telefonunuzdan veya bilgisayarınızdan dakikalar içinde kurun.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {/* Adım 1 */}
              <div className="relative rounded-3xl bg-slate-50 border border-slate-200/80 p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white font-extrabold text-lg flex items-center justify-center shadow-sm shadow-orange-600/20">
                    1
                  </div>
                  <span className="text-xs font-mono font-bold text-orange-700 bg-orange-100 px-2.5 py-1 rounded-full">
                    30 Saniye
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Hesabını Aç &amp; Linkini Seç
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  İşletme adınızı girin, sistem size özel{" "}
                  <code className="font-mono text-orange-700 font-semibold break-all">
                    menugt.mehmetkaban.tr/m/isletme-adi
                  </code>{" "}
                  adresini otomatik oluştursun.
                </p>
              </div>

              {/* Adım 2 */}
              <div className="relative rounded-3xl bg-slate-50 border border-slate-200/80 p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white font-extrabold text-lg flex items-center justify-center shadow-sm shadow-orange-600/20">
                    2
                  </div>
                  <span className="text-xs font-mono font-bold text-orange-700 bg-orange-100 px-2.5 py-1 rounded-full">
                    Kolay Panel
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Ürünlerini &amp; Fiyatlarını Ekle
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Kategorilerinizi ve yemek fotoğraflarınızı yükleyin. Yüklenen
                  fotoğraflar otomatik olarak WebP formatına sıkıştırılır ve
                  anında açılır.
                </p>
              </div>

              {/* Adım 3 */}
              <div className="relative rounded-3xl bg-slate-50 border border-slate-200/80 p-6 sm:p-7 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white font-extrabold text-lg flex items-center justify-center shadow-sm shadow-orange-600/20">
                    3
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-100 px-2.5 py-1 rounded-full">
                    Baskıya Hazır
                  </span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  QR Masa Kartını İndir &amp; Masaya Koy
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Üzerinde logonuz, QR kodunuz ve Wi-Fi şifreniz bulunan şık A5
                  masa kartını PNG veya PDF olarak indirip hemen masalarınıza
                  yerleştirin.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            3. 3 HAZIR ŞABLON TANITIMI
           ================================================================== */}
        <section
          id="sablonlar"
          className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-12"
        >
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
              Her Mekana Uygun Atmosfer
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              İşletmenizin Ruhunu Yansıtan 3 Özel Şablon
            </h2>
            <p className="text-sm sm:text-base text-slate-600">
              İster üçüncü nesil bir kahveci, ister fotoğraflı bir restoran,
              ister akşam pub işletmesi olun; tek tıkla şablon değiştirin.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Şablon 1: Minimalist Kafe */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="p-6 bg-[#FAF8F5] border-b border-stone-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-700 bg-white px-3 py-1 rounded-full border border-stone-200">
                    <AlignLeft className="w-3.5 h-3.5 text-orange-600" />
                    Minimalist Kafe
                  </span>
                  <span className="text-[11px] font-mono text-stone-400">
                    minimal
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-stone-200/80 p-3.5 space-y-2.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-bold text-stone-900">Filtre Kahve</span>
                    <span className="flex-1 border-b border-dotted border-stone-300" />
                    <span className="font-extrabold text-orange-600">125 ₺</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-bold text-stone-900">
                      Ev Yapımı Limonata
                    </span>
                    <span className="flex-1 border-b border-dotted border-stone-300" />
                    <span className="font-extrabold text-orange-600">110 ₺</span>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Minimalist Kafe
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Krem arka plan, noktalı fiyat hizalaması ve tipografi odaklı
                  yapısıyla kahveciler, pastaneler ve çay evleri için ultra hızlı
                  liste görünümü.
                </p>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
                >
                  <span>Canlı Demoda Test Et</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Şablon 2: Görsel Restoran */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="p-6 bg-orange-50/50 border-b border-orange-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-900 bg-white px-3 py-1 rounded-full border border-orange-200">
                    <LayoutGrid className="w-3.5 h-3.5 text-orange-600" />
                    Görsel Restoran
                  </span>
                  <span className="text-[11px] font-mono text-orange-400">
                    visual
                  </span>
                </div>
                <div className="bg-white rounded-2xl border border-orange-200/60 p-3 flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=160&q=80"
                    alt="Trüf Mantarlı Smash Burger"
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      Smash Burger
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      Çift cheddar, karamelize soğan
                    </p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-orange-600 text-white text-[10px] font-extrabold">
                      340 ₺
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Görsel Restoran
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Yemek fotoğraflarının büyük kartlarla ön planda olduğu,
                  tıklandığında tam ekran büyüyen (Lightbox) iştah açıcı restoran
                  ve lokanta şablonu.
                </p>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
                >
                  <span>Canlı Demoda Test Et</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Şablon 3: Gece / Pub */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="p-6 bg-zinc-950 border-b border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
                    <Moon className="w-3.5 h-3.5 text-amber-400" />
                    Gece &amp; Pub
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    dark
                  </span>
                </div>
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-zinc-100">
                      Çıtır Kajun Sepeti
                    </p>
                    <p className="text-[10px] text-zinc-400">
                      Elma dilim patates ve dip sos
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400 font-extrabold text-xs">
                    245 ₺
                  </span>
                </div>
              </div>
              <div className="p-6 space-y-3">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Gece / Pub Teması
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Loş ışıklı mekanlarda müşterinin gözünü yormayan koyu arka
                  plan, altın ve neon vurgu renkleriyle pub, lounge ve bistro
                  mekanlar için özel atmosfer.
                </p>
                <Link
                  href="/menu"
                  className="inline-flex items-center gap-1 text-xs font-bold text-orange-600 hover:text-orange-700"
                >
                  <span>Canlı Demoda Test Et</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            4. ÖNE ÇIKAN ÖZELLİKLER
           ================================================================== */}
        <section
          id="ozellikler"
          className="bg-white border-t border-slate-200/70 py-16 sm:py-20"
        >
          <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
                Esnaf Dostu Güçlü Araçlar
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                İşletmenizi Yormayan Akıllı Özellikler
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <ToggleRight className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Tek Tıkla &ldquo;Tükendi&rdquo; Şalteri
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Mutfakta biten bir ürünü silmenize gerek yok; yönetim
                  panelinden tek şalterle &ldquo;Tükendi&rdquo; olarak
                  işaretleyin, ertesi gün tekrar açın.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Printer className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Baskıya Hazır A5 Masa Kartı
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  3 farklı tasarım stiliyle (Modern Minimal, Gece &amp; Lüks,
                  Marka Vurgulu) masa kartınızı yüksek çözünürlüklü PNG veya PDF
                  olarak anında indirin.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Wifi className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Wi-Fi &amp; Instagram Entegrasyonu
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Müşterileriniz garsona Wi-Fi şifresi sormak yerine menünün en
                  üstündeki Wi-Fi butonuna dokunarak şifreyi tek tıkla kopyalar.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Işık Hızında Mobil Açılış
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Yüklediğiniz yüksek boyutlu fotoğraflar otomatik olarak WebP
                  formatına sıkıştırılır; menünüz en zayıf internet çekiminde
                  bile saniyesinde açılır.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Smartphone className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Uygulama İndirmeden Çalışır
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Müşterileriniz telefon kamerasını QR koda tuttuğu anda hiçbir
                  uygulama indirmeden doğrudan menünüze ulaşır.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Sabit QR Kod Garantisi
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Fiyatlarınız, ürünleriniz veya tasarım şablonunuz değişse bile
                  QR kodunuz asla değişmez; masadaki kartları yenilemeniz
                  gerekmez.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            5. ŞEFFAF KULLANIM SINIRLARI & ÜCRETSİZ BAŞLANGIÇ PAKETİ ÖZETİ
           ================================================================== */}
        <section
          id="ucretsiz-paket"
          className="py-16 sm:py-20 bg-gradient-to-b from-slate-50 to-white border-t border-slate-200/70"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                Gizli Ücret Yok &bull; Kredi Kartı Gerekmez
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Ücretsiz Başlangıç Paketi Neler Sunuyor?
              </h2>
              <p className="text-sm sm:text-base text-slate-600">
                Bir kafe, restoran veya lokantanın ihtiyaç duyduğu tüm temel
                dijital menü ve masa kartı araçları şeffaf limitlerle tamamen
                ücretsizdir.
              </p>
            </div>

            <div className="bg-white rounded-[32px] border-2 border-orange-200/90 shadow-xl shadow-orange-950/5 p-6 sm:p-10">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-6">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-2 text-xs font-bold text-orange-600 uppercase tracking-wider">
                    <Sparkles className="w-4 h-4" />
                    <span>Esnaf Dostu Başlangıç Paketi</span>
                  </div>
                  <h3 className="text-2xl font-extrabold text-slate-900">
                    Tüm Temel Özellikler Dahil
                  </h3>
                </div>

                <div className="flex items-baseline gap-2">
                  <span className="text-4xl sm:text-5xl font-extrabold text-slate-900">
                    0 ₺
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    / Süresiz Ücretsiz
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 py-7">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-sm text-slate-900">
                      15 Kategori Hakkı
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Sıcak kahvelerden tatlılara tüm başlıklarınızı sıralayın
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-sm text-slate-900">
                      100 Ürün Kapasitesi
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Fotoğraflı, açıklamalı ve anlık stok şalterli 100 ürün
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0">
                    <LayoutGrid className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-sm text-slate-900">
                      3 Farklı Menü Teması
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Minimalist Kafe, Görsel Restoran ve Gece/Pub şablonları
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-sm text-slate-900">
                      Otomatik WebP Sıkıştırma
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Büyük fotoğraflar otomatik ~400 KB WebP formatına küçültülür
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0">
                    <Printer className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-sm text-slate-900">
                      3 Stilde A5 QR Masa Kartı
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Baskıya hazır yüksek çözünürlüklü PNG, SVG ve PDF çıktı
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-orange-100 text-orange-600 shrink-0">
                    <Wifi className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-extrabold text-sm text-slate-900">
                      Wi-Fi &amp; Sosyal Medya
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Tek tıkla Wi-Fi şifresi kopyalama ve Instagram bağlantısı
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <p className="text-xs sm:text-sm text-slate-600">
                  Kurulum sadece 2 dakika sürer. İstediğiniz zaman{" "}
                  <Link
                    href="/menu"
                    className="text-orange-600 font-bold hover:underline"
                  >
                    canlı örnek menüyü
                  </Link>{" "}
                  inceleyebilirsiniz.
                </p>

                <Link
                  href="/login?tab=register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-md shadow-orange-600/20 transition-all shrink-0"
                >
                  <span>Hemen Ücretsiz Hesap Aç</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            6. SIKÇA SORULAN SORULAR (SSS / FAQ)
           ================================================================== */}
        <section
          id="sss"
          className="py-16 sm:py-20 bg-white border-t border-slate-200/70"
        >
          <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="text-center space-y-3">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
                <HelpCircle className="w-4 h-4" />
                <span>Merak Edilenler</span>
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Sıkça Sorulan Sorular
              </h2>
              <p className="text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
                Dijital QR menü kurulumu, fiyat güncelleme ve masa kartı baskısı
                hakkında en çok sorulan sorular.
              </p>
            </div>

            <div className="space-y-3.5">
              {FAQ_ITEMS.map((item, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group rounded-2xl border border-slate-200/90 bg-slate-50/70 open:bg-white open:shadow-sm transition-all"
                >
                  <summary className="list-none cursor-pointer px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 font-extrabold text-sm sm:text-base text-slate-900 select-none">
                    <span>{item.question}</span>
                    <ChevronDown className="w-5 h-5 text-orange-600 shrink-0 transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100">
                    {item.answer}
                  </div>
                </details>
              ))}
            </div>

            {/* Geliştirici Notu Kartı */}
            <div className="pt-4">
              <div className="rounded-3xl bg-gradient-to-br from-[#FFF7ED] via-white to-slate-50 border border-orange-200/80 p-6 sm:p-8 shadow-xs flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-11 h-11 rounded-2xl bg-slate-900 text-orange-400 flex items-center justify-center shrink-0 shadow-xs">
                    <Code2 className="w-5 h-5" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-700">
                      Geliştirici Notu &amp; Mimari Güvence
                    </span>
                    <p className="text-xs sm:text-sm text-slate-700 leading-relaxed max-w-2xl">
                      &ldquo;menuGT, yerel işletmelerin dijital dönüşümünü
                      hızlandırmak ve modern web mimarisi standartlarında
                      ölçeklenebilir bir SaaS ürünü sunmak amacıyla{" "}
                      <strong className="font-extrabold text-slate-900">
                        Mehmet Kaban
                      </strong>{" "}
                      tarafından geliştirilmiştir.&rdquo;
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full lg:w-auto shrink-0">
                  <Link
                    href="/hakkinda"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all whitespace-nowrap"
                  >
                    <span>Proje Hikayesi &amp; Hakkında</span>
                    <ArrowRight className="w-3.5 h-3.5 text-orange-400 shrink-0" />
                  </Link>
                  <Link
                    href="/hakkinda#iletisim"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-orange-50/60 hover:border-orange-200 text-slate-800 text-xs font-bold transition-all whitespace-nowrap"
                  >
                    <Mail className="w-3.5 h-3.5 text-orange-600 shrink-0" />
                    <span>İletişime Geç</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================================
            7. ALT ÇAĞRI ALANI (BOTTOM CTA BANNER)
           ================================================================== */}
        <section className="py-16 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto rounded-[32px] bg-slate-900 text-white p-8 sm:p-12 text-center space-y-6 relative overflow-hidden shadow-xl">
            <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-orange-600/20 blur-3xl pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center mx-auto shadow-md">
                <Store className="w-6 h-6" />
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                İşletmenizin Menüsünü Bugün Dijitale Taşıyın
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                Ücretsiz hesabınızı oluşturun, benzersiz menü linkinizi alın ve
                QR masa kartınızı hemen indirin.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  href="/login?tab=register"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-orange-600 hover:bg-orange-500 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/30 transition-all"
                >
                  <span>Ücretsiz Menünü Oluştur</span>
                  <ArrowRight className="w-5 h-5" />
                </Link>
                <Link
                  href="/menu"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm sm:text-base transition-all"
                >
                  <Eye className="w-4 h-4 text-orange-400" />
                  <span>Örnek Menüyü İncele</span>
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
        <div className="max-w-6xl mx-auto flex flex-col gap-4 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <Link href="/" aria-label="menuGT Ana Sayfa" className="shrink-0">
                <BrandLogo variant="light" height={28} className="h-7 w-auto" />
              </Link>
              <span>&bull; Hızlı Dijital QR Menü Platformu</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-5 font-medium">
              <Link href="/menu" className="hover:text-orange-600">
                Örnek Menü
              </Link>
              <a href="#ucretsiz-paket" className="hover:text-orange-600">
                Ücretsiz Paket
              </a>
              <a href="#sss" className="hover:text-orange-600">
                SSS
              </a>
              <Link href="/hakkinda" className="hover:text-orange-600">
                Hakkında
              </Link>
              <Link href="/gizlilik" className="hover:text-orange-600">
                KVKK &amp; Gizlilik
              </Link>
              <Link href="/kullanim-kosullari" className="hover:text-orange-600">
                Kullanım Koşulları
              </Link>
              <Link href="/login" className="hover:text-orange-600">
                İşletme Girişi
              </Link>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 text-center sm:text-left flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-400">
            <p>
              &copy; 2026 <strong className="text-slate-600">menuGT</strong>{" "}
              &mdash;{" "}
              <Link
                href="/hakkinda"
                className="text-slate-600 hover:text-orange-600 font-semibold transition-colors"
              >
                Mehmet Kaban
              </Link>{" "}
              tarafından geliştirilmiştir.
            </p>
            <p>menugt.mehmetkaban.tr</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
