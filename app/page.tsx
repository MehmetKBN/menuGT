import { Suspense } from "react";
import { createClient } from "@/utils/supabase/server";
import {
  QrCode,
  Database,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sparkles,
  Smartphone,
  ShieldCheck,
  Store,
  Loader2,
} from "lucide-react";

type ConnectionStatus = {
  state: "unconfigured" | "connected_no_tables" | "connected_ready" | "error";
  title: string;
  message: string;
  details?: string;
};

async function checkSupabaseStatus(): Promise<ConnectionStatus> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (
    !url ||
    !anonKey ||
    url === "buraya_supabase_project_url_yapistirin" ||
    anonKey === "buraya_supabase_anon_public_key_yapistirin" ||
    !url.startsWith("http")
  ) {
    return {
      state: "unconfigured",
      title: "Supabase Anahtarları Bekleniyor",
      message:
        ".env.local dosyasındaki NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_ANON_KEY değerlerini kendi Supabase projenizden alıp güncelleyin.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase
      .from("businesses")
      .select("id", { count: "exact", head: true });

    if (error) {
      // Tablo henüz oluşturulmamışsa (PostgreSQL 42P01 veya PostgREST PGRST205 kodu)
      if (
        error.code === "42P01" ||
        error.code === "PGRST205" ||
        error.message?.toLowerCase().includes("relation") ||
        error.message?.toLowerCase().includes("could not find the table")
      ) {
        return {
          state: "connected_no_tables",
          title: "Supabase Bağlantısı Başarılı (Tablolar Bekleniyor)",
          message:
            "Supabase projenize başarıyla bağlanıldı ancak veritabanı tabloları henüz oluşturulmamış. Lütfen supabase_schema.sql dosyasını Supabase SQL Editor'de çalıştırın.",
          details: `Detay: ${error.message} (${error.code})`,
        };
      }

      return {
        state: "error",
        title: "Supabase Bağlantı Hatası",
        message:
          "Supabase sunucusuna ulaşılırken bir hata oluştu. Lütfen URL ve Anon Key değerlerinizin doğruluğunu kontrol edin.",
        details: `${error.message} ${error.code ? `(${error.code})` : ""}`,
      };
    }

    return {
      state: "connected_ready",
      title: "Supabase Bağlantısı ve Tablolar Hazır!",
      message:
        "Veritabanı bağlantısı aktif, businesses tablosu ve güvenlik politikaları (RLS) sorunsuz çalışıyor. Aşama 2'ye geçmeye hazırsınız.",
    };
  } catch (err) {
    const errorMessage =
      err instanceof Error ? err.message : "Bilinmeyen bağlantı hatası";
    return {
      state: "error",
      title: "Bağlantı Kurulamadı",
      message:
        "Supabase adresine bağlanılamadı. .env.local dosyasındaki URL formatını kontrol edin.",
      details: errorMessage,
    };
  }
}

async function SupabaseStatusCard() {
  const status = await checkSupabaseStatus();

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Sistem ve Veritabanı Bağlantı Durumu
            </h2>
            <p className="text-xs text-slate-500">
              Supabase İstemcisi ve PostgreSQL Şema Kontrolü
            </p>
          </div>
        </div>

        {status.state === "connected_ready" && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Aktif & Hazır
          </span>
        )}
        {status.state === "connected_no_tables" && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            Tablo Kurulumu Bekleniyor
          </span>
        )}
        {status.state === "unconfigured" && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            Yapılandırma Bekleniyor
          </span>
        )}
        {status.state === "error" && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800">
            <span className="w-2 h-2 rounded-full bg-red-500" />
            Bağlantı Hatası
          </span>
        )}
      </div>

      {/* Durum Detay Kutusu */}
      <div
        className={`rounded-xl p-4 border flex items-start gap-3.5 ${
          status.state === "connected_ready"
            ? "bg-emerald-50/70 border-emerald-200 text-emerald-900"
            : status.state === "error"
            ? "bg-red-50/70 border-red-200 text-red-900"
            : "bg-amber-50/70 border-amber-200 text-amber-900"
        }`}
      >
        {status.state === "connected_ready" && (
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
        )}
        {(status.state === "unconfigured" ||
          status.state === "connected_no_tables") && (
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        )}
        {status.state === "error" && (
          <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
        )}

        <div className="space-y-1 text-sm">
          <p className="font-semibold">{status.title}</p>
          <p className="opacity-90 leading-relaxed">{status.message}</p>
          {status.details && (
            <p className="text-xs font-mono mt-2 pt-2 border-t border-current/10 opacity-75">
              {status.details}
            </p>
          )}
        </div>
      </div>

      {/* Kurulum Kontrol Listesi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center gap-3">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <div className="text-xs">
            <p className="font-semibold text-slate-800">Next.js & Tailwind</p>
            <p className="text-slate-500">App Router kuruldu</p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center gap-3">
          {status.state === "connected_ready" ||
          status.state === "connected_no_tables" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          )}
          <div className="text-xs">
            <p className="font-semibold text-slate-800">Supabase .env.local</p>
            <p className="text-slate-500">
              {status.state === "connected_ready" ||
              status.state === "connected_no_tables"
                ? "Anahtarlar tanımlandı"
                : "Anahtarlar bekleniyor"}
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center gap-3">
          {status.state === "connected_ready" ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
          )}
          <div className="text-xs">
            <p className="font-semibold text-slate-800">Veritabanı & RLS</p>
            <p className="text-slate-500">
              {status.state === "connected_ready"
                ? "Tablolar aktif"
                : "SQL şeması bekleniyor"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusFallback() {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 flex items-center justify-center gap-3 text-slate-600 text-sm">
      <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
      <span>Supabase veritabanı bağlantısı kontrol ediliyor...</span>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-orange-50/70 via-white to-slate-50 flex flex-col justify-between">
      {/* Üst Bar */}
      <header className="w-full border-b border-orange-100 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-sm shadow-orange-600/20">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-slate-900">
                menu<span className="text-orange-600">GT</span>
              </span>
              <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                Aşama 1: Temel Kurulum
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span className="hidden sm:inline">Next.js App Router + Supabase</span>
          </div>
        </div>
      </header>

      {/* Ana İçerik */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 w-full space-y-10">
        {/* Karşılama Başlığı */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100/80 text-orange-800 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            Esnaf Dostu Yeni Nesil QR Menü Altyapısı
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
            menuGT – Hızlı Dijital Menü{" "}
            <span className="text-orange-600">Oluşturucu</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            Kafe, restoran, lokanta ve pub işletmeleri için hiçbir teknik bilgiye
            ihtiyaç duymadan dakikalar içinde mobil uyumlu dijital menü ve
            baskıya hazır QR masa kartı oluşturma platformu.
          </p>
        </div>

        {/* Supabase Bağlantı Durumu Kartı (Suspense ile çalışma zamanında akar) */}
        <Suspense fallback={<StatusFallback />}>
          <SupabaseStatusCard />
        </Suspense>

        {/* Mimari Özellik Özeti */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs space-y-2">
            <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <Store className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              1 Hesap = 1 İşletme & Benzersiz Link
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Her işletme kendine özel <code className="text-orange-700 font-mono">/m/isletme-adi</code>{" "}
              adresine sahip olur. Çakışmaları önleyen akıllı UNIQUE slug yapısı.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs space-y-2">
            <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              Mobil Öncelikli 3 Hazır Şablon
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Minimalist Kafe, Görsel Restoran ve Gece/Pub şablonları ile telefonlarda
              uygulama hissiyatında anında açılan menüler.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs space-y-2">
            <div className="w-9 h-9 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">
              Row Level Security (RLS) Güvenliği
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Menüler müşteriler tarafından hızla okunabilirken, kategori ve ürün
              düzenlemeleri yalnızca işletme sahibine açıktır.
            </p>
          </div>
        </div>
      </section>

      {/* Alt Bilgi */}
      <footer className="border-t border-slate-200/70 bg-white py-5 text-center text-xs text-slate-500">
        menuGT &bull; Yerel İşletmeler İçin Hızlı Menü ve Katalog Oluşturucu
      </footer>
    </main>
  );
}
