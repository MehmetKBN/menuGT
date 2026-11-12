import { Suspense } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import LogoutButton from "./LogoutButton";
import {
  QrCode,
  Store,
  Link2,
  Palette,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Sparkles,
  UserCheck,
} from "lucide-react";

const TEMPLATE_NAMES: Record<string, string> = {
  minimal: "Minimalist Kafe (minimal)",
  visual_grid: "Görsel Restoran (visual)",
  dark_pub: "Gece / Pub (dark)",
};

async function DashboardContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1 Hesap = 1 İşletme kontrolü: İşletmesi yoksa /onboarding sayfasına yönlendir
  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!business) {
    redirect("/onboarding");
  }

  const templateLabel =
    TEMPLATE_NAMES[business.template_id] ?? business.template_id;

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/60 via-white to-slate-50 flex flex-col justify-between">
      {/* Üst Bar */}
      <header className="w-full border-b border-orange-100 bg-white/85 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-sm shadow-orange-600/20">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-xl tracking-tight text-slate-900">
                menu<span className="text-orange-600">GT</span>
              </span>
              <span className="ml-2 text-xs font-medium px-2 py-0.5 rounded-full bg-orange-100 text-orange-700">
                Yönetim Paneli
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg">
              <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
              {user.email}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Ana İçerik */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full space-y-8">
        {/* Karşılama Kartı */}
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-lg shadow-slate-900/5 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                İşletme Profili Aktif
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Hoş Geldiniz, {business.business_name}!
              </h1>
              <p className="text-sm text-slate-500">
                Aşama 2 kurulumu başarıyla tamamlandı. İşletme bilgileriniz
                veritabanına kaydedildi.
              </p>
            </div>
          </div>

          {/* İşletme Özeti Kartları */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* İşletme Adı */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Store className="w-4 h-4 text-orange-600" />
                <span>İşletme Adı</span>
              </div>
              <p className="text-base font-bold text-slate-900 truncate">
                {business.business_name}
              </p>
            </div>

            {/* Seçilen Şablon */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                <Palette className="w-4 h-4 text-orange-600" />
                <span>Seçilen Başlangıç Şablonu</span>
              </div>
              <p className="text-base font-bold text-slate-900">
                {templateLabel}
              </p>
            </div>

            {/* Benzersiz Menü Linki */}
            <div className="p-5 rounded-2xl bg-orange-50/70 border border-orange-200/80 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-orange-800">
                <Link2 className="w-4 h-4 text-orange-600" />
                <span>Benzersiz Menü Linkiniz</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <code className="text-sm font-mono font-bold text-orange-700 truncate">
                  /m/{business.slug}
                </code>
                <Link
                  href={`/m/${business.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-orange-700 hover:text-orange-900 underline shrink-0"
                >
                  <span>Görüntüle</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Sonraki Aşama Bilgi Notu */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex items-start gap-3 text-xs sm:text-sm text-slate-600">
            <Sparkles className="w-5 h-5 text-orange-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-slate-800">
                Sıradaki Adım: Kategori ve Ürün Yönetimi (CRUD)
              </p>
              <p className="mt-0.5 leading-relaxed">
                Bir sonraki aşamada bu panel üzerinden kategorilerinizi,
                ürünlerinizi, otomatik WebP sıkıştırmalı ürün fotoğraflarınızı ve
                &ldquo;Tükendi&rdquo; şalterlerini yönetebileceksiniz.
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Alt Bilgi */}
      <footer className="border-t border-slate-200/70 bg-white py-5 text-center text-xs text-slate-500">
        menuGT &bull; İşletme Yönetim Paneli
      </footer>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
          <span>Yönetim paneli yükleniyor...</span>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}

