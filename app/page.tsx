import { Suspense, cache } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import LogoutButton from "@/app/dashboard/LogoutButton";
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
} from "lucide-react";

type UserSessionSummary = {
  isLoggedIn: boolean;
  email?: string;
  businessName?: string;
  businessSlug?: string;
};

const getUserSessionSummary = cache(
  async (): Promise<UserSessionSummary> => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (
      !url ||
      !anonKey ||
      url === "buraya_supabase_project_url_yapistirin" ||
      anonKey === "buraya_supabase_anon_public_key_yapistirin" ||
      !url.startsWith("http")
    ) {
      return { isLoggedIn: false };
    }

    try {
      const supabase = await createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        return { isLoggedIn: false };
      }

      const { data: business } = await supabase
        .from("businesses")
        .select("business_name, slug")
        .eq("user_id", user.id)
        .maybeSingle();

      return {
        isLoggedIn: true,
        email: user.email,
        businessName: business?.business_name,
        businessSlug: business?.slug,
      };
    } catch {
      return { isLoggedIn: false };
    }
  }
);

async function HeaderAuthActions() {
  const session = await getUserSessionSummary();

  if (session.isLoggedIn) {
    return (
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <span className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl max-w-[180px] truncate">
          <UserCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="truncate">
            {session.businessName ?? session.email}
          </span>
        </span>
        <Link
          href="/dashboard"
          prefetch={false}
          className="inline-flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-semibold shadow-sm shadow-orange-600/20 transition-all whitespace-nowrap"
        >
          <LayoutDashboard className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span className="sm:hidden">Panel</span>
          <span className="hidden sm:inline">Yönetim Paneli</span>
        </Link>
        <LogoutButton />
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

async function HeroActionButtons() {
  const session = await getUserSessionSummary();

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

        <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-3">
          <Link
            href="/dashboard"
            prefetch={false}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/25 transition-all"
          >
            <LayoutDashboard className="w-5 h-5 shrink-0" />
            <span>Yönetim Paneline Git</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>

          {session.businessSlug && (
            <Link
              href={`/m/${session.businessSlug}`}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base shadow-xs transition-all"
            >
              <span>Canlı Menüm (/m/{session.businessSlug})</span>
              <ExternalLink className="w-4 h-4 text-orange-600 shrink-0" />
            </Link>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col sm:flex-row items-center lg:items-start justify-center lg:justify-start gap-3.5 pt-1">
      <Link
        href="/login?tab=register"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-2xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm sm:text-base shadow-lg shadow-orange-600/25 transition-all"
      >
        <span>Ücretsiz Menünü Oluştur</span>
        <ArrowRight className="w-5 h-5" />
      </Link>

      <Link
        href="/login"
        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base shadow-xs transition-all"
      >
        <LogIn className="w-4 h-4 text-orange-600" />
        <span>İşletme Girişi</span>
      </Link>
    </div>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/60 via-white to-slate-50 flex flex-col justify-between text-slate-900">
      {/* ====================================================================
          ÜST GEZİNME BARI (STICKY NAVBAR)
         ==================================================================== */}
      <header className="w-full border-b border-orange-100/80 bg-white/85 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-sm shadow-orange-600/25 shrink-0">
                <QrCode className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900">
                menu<span className="text-orange-600">GT</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
              <a
                href="#nasil-calisir"
                className="hover:text-orange-600 transition-colors"
              >
                Nasıl Çalışır?
              </a>
              <a
                href="#sablonlar"
                className="hover:text-orange-600 transition-colors"
              >
                Menü Şablonları
              </a>
              <a
                href="#ozellikler"
                className="hover:text-orange-600 transition-colors"
              >
                Özellikler
              </a>
            </nav>
          </div>

          <Suspense
            fallback={
              <div className="h-9 w-28 sm:w-36 rounded-xl bg-slate-100 animate-pulse" />
            }
          >
            <HeaderAuthActions />
          </Suspense>
        </div>
      </header>

      <main className="flex-1">
        {/* ==================================================================
            1. HERO ALANI (BAŞLIK, CTA VE CANLI MOBİL MENÜ + MASA KARTI MAKETİ)
           ================================================================== */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Sol: Değer Önerisi ve Aksiyon Butonları */}
            <div className="lg:col-span-7 text-center lg:text-left space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100/90 text-orange-800 text-xs font-bold">
                <Sparkles className="w-3.5 h-3.5 text-orange-600" />
                <span>Kafe, Restoran, Lokanta ve Pub İşletmeleri İçin</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-900 tracking-tight leading-[1.12]">
                İşletmenizin Dijital{" "}
                <span className="text-orange-600">QR Menüsünü</span> 2 Dakikada
                Yayınlayın.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                Matbaa masrafına ve eskiyen kağıt menülere son verin. Fiyatları
                saniyeler içinde telefonunuzdan güncelleyin, tükenen ürünleri tek
                şalterle gizleyin ve baskıya hazır QR masa kartınızı hemen
                indirin.
              </p>

              {/* Oturum Duyarlı Hero Butonları */}
              <Suspense
                fallback={
                  <div className="h-14 w-64 mx-auto lg:mx-0 rounded-2xl bg-slate-100 animate-pulse" />
                }
              >
                <HeroActionButtons />
              </Suspense>

              {/* Güven Rozetleri */}
              <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Teknik bilgi gerektirmez
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Baskıya hazır A5 Masa Kartı
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Anında fiyat güncelleme
                </span>
              </div>
            </div>

            {/* Sağ: Canlı Mobil Menü + Masa Kartı Simülasyonu (Mockup) */}
            <div className="lg:col-span-5 relative flex justify-center">
              {/* Arka Plan Dekoratif Işıma */}
              <div className="absolute -inset-4 bg-gradient-to-tr from-orange-200/50 via-amber-100/40 to-transparent rounded-full blur-2xl pointer-events-none" />

              <div className="relative w-full max-w-[340px]">
                {/* Telefon Çerçevesi (Mobil Menü Önizlemesi) */}
                <div className="bg-white rounded-[36px] border-[6px] border-slate-900 shadow-2xl overflow-hidden">
                  {/* Üst Çentik Barı */}
                  <div className="bg-orange-600 h-1.5 w-full" />
                  <div className="p-4 bg-[#FAF8F5] border-b border-stone-200/80 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-orange-600 text-white font-extrabold text-lg flex items-center justify-center shadow-xs">
                        Y
                      </div>
                      <div>
                        <p className="font-extrabold text-sm text-slate-900">
                          Yumru Cafe & Bistro
                        </p>
                        <p className="text-[11px] text-slate-500 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-orange-600" />
                          08:00 - 23:30
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-stone-200 text-[10px] font-bold text-slate-700">
                        <Wifi className="w-3 h-3 text-orange-600" />
                        Wi-Fi Şifresi
                      </span>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white border border-stone-200 text-[10px] font-bold text-slate-700">
                        @yumrucafe
                      </span>
                    </div>
                  </div>

                  {/* Kategori Sekmeleri */}
                  <div className="px-4 py-2 bg-white border-b border-slate-100 flex items-center gap-1.5 overflow-hidden">
                    <span className="px-2.5 py-1 rounded-full bg-orange-600 text-white text-[10px] font-bold">
                      Sıcak Kahveler
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                      Soğuk İçecekler
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                      Tatlılar
                    </span>
                  </div>

                  {/* Örnek Ürünler */}
                  <div className="p-4 space-y-3 bg-white">
                    <div className="p-2.5 rounded-2xl border border-slate-100 flex items-center justify-between gap-2 shadow-2xs">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-900">
                          Cortado & Kruvasan
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Çift shot espresso, tereyağlı taze kruvasan
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-orange-600 text-white font-extrabold text-xs shrink-0">
                        145 ₺
                      </span>
                    </div>

                    <div className="p-2.5 rounded-2xl border border-slate-100 flex items-center justify-between gap-2 shadow-2xs">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-slate-900">
                          San Sebastian Cheesecake
                        </p>
                        <p className="text-[10px] text-slate-500">
                          Belçika çikolatalı sıcak sos ile
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-xl bg-orange-600 text-white font-extrabold text-xs shrink-0">
                        180 ₺
                      </span>
                    </div>

                    <div className="p-2.5 rounded-2xl border border-slate-100 bg-slate-50/80 opacity-65 flex items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-bold text-slate-800">
                            Magnolia (Çilekli)
                          </p>
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-red-100 text-red-700">
                            TÜKENDİ
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500">
                          Günlük taze sütlü tatlı
                        </p>
                      </div>
                      <span className="text-xs font-bold text-slate-400 line-through shrink-0">
                        130 ₺
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sağ Altta Öne Çıkan Mini Masa Kartı Rozeti */}
                <div className="hidden sm:flex absolute -bottom-5 -left-8 bg-white rounded-2xl border border-slate-200/90 shadow-xl p-3.5 items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                    <QrCode className="w-6 h-6 text-orange-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-extrabold text-slate-900">
                      Baskıya Hazır Masa Kartı
                    </p>
                    <p className="text-[11px] text-slate-500">
                      A5 / A6 PNG & PDF Çıktı
                    </p>
                  </div>
                </div>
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
                  Hesabını Aç & Linkini Seç
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  İşletme adınızı girin, sistem size özel{" "}
                  <code className="font-mono text-orange-700 font-semibold">
                    menugt.com/m/isletme-adi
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
                  Ürünlerini & Fiyatlarını Ekle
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
                  QR Masa Kartını İndir & Masaya Koy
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
        <section id="sablonlar" className="py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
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
                    <span className="font-extrabold text-orange-600">75 ₺</span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-bold text-stone-900">Ev Yapımı Limonata</span>
                    <span className="flex-1 border-b border-dotted border-stone-300" />
                    <span className="font-extrabold text-orange-600">85 ₺</span>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Minimalist Kafe
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Krem arka plan, noktalı fiyat hizalaması ve tipografi odaklı
                  yapısıyla kahveciler, pastaneler ve çay evleri için ultra hızlı
                  liste görünümü.
                </p>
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
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-orange-400 to-amber-500 shrink-0 flex items-center justify-center text-white font-bold text-[10px]">
                    FOTO
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-slate-900 truncate">
                      Odun Ateşinde Pizza
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      Mozzarella, taze fesleğen
                    </p>
                    <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-orange-600 text-white text-[10px] font-extrabold">
                      290 ₺
                    </span>
                  </div>
                </div>
              </div>
              <div className="p-6 space-y-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Görsel Restoran
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Yemek fotoğraflarının büyük kartlarla ön planda olduğu,
                  tıklandığında tam ekran büyüyen (Lightbox) iştah açıcı restoran
                  ve burgerci şablonu.
                </p>
              </div>
            </div>

            {/* Şablon 3: Gece / Pub */}
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between">
              <div className="p-6 bg-zinc-950 border-b border-zinc-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-400 bg-zinc-900 px-3 py-1 rounded-full border border-zinc-800">
                    <Moon className="w-3.5 h-3.5 text-amber-400" />
                    Gece & Pub
                  </span>
                  <span className="text-[11px] font-mono text-zinc-500">
                    dark
                  </span>
                </div>
                <div className="bg-zinc-900 rounded-2xl border border-zinc-800 p-3.5 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-zinc-100">
                      İmza Kokteyl & Atıştırmalık
                    </p>
                    <p className="text-[10px] text-zinc-400">
                      Narenciye notaları ve buzlu sunum
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-400 font-extrabold text-xs">
                    320 ₺
                  </span>
                </div>
              </div>
              <div className="p-6 space-y-2">
                <h3 className="text-lg font-extrabold text-slate-900">
                  Gece / Pub Teması
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Loş ışıklı mekanlarda müşterinin gözünü yormayan koyu arka
                  plan, altın ve neon vurgu renkleriyle pub, lounge ve barlar
                  için özel atmosfer.
                </p>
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
                  3 farklı tasarım stiliyle (Modern Minimal, Gece & Lüks, Marka
                  Vurgulu) masa kartınızı yüksek çözünürlüklü PNG veya PDF
                  olarak anında indirin.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-slate-50 border border-slate-200/70 space-y-3">
                <div className="w-11 h-11 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                  <Wifi className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Wi-Fi & Instagram Entegrasyonu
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
            5. ALT ÇAĞRI ALANI (BOTTOM CTA BANNER)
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
                  href="/dashboard"
                  prefetch={false}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-sm sm:text-base transition-all"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Yönetim Paneline Git</span>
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
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-orange-600 flex items-center justify-center text-white">
              <QrCode className="w-4 h-4" />
            </div>
            <span className="font-bold text-sm text-slate-900">
              menu<span className="text-orange-600">GT</span>
            </span>
            <span>&bull; Hızlı Dijital QR Menü Platformu</span>
          </div>

          <div className="flex items-center gap-5 font-medium">
            <a href="#nasil-calisir" className="hover:text-orange-600">
              Nasıl Çalışır?
            </a>
            <a href="#sablonlar" className="hover:text-orange-600">
              Şablonlar
            </a>
            <Link href="/login" className="hover:text-orange-600">
              İşletme Girişi
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
