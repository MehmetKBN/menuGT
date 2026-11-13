import { QrCode, Loader2 } from "lucide-react";

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between">
      {/* Üst Bar İskeleti */}
      <header className="w-full border-b border-slate-200/80 bg-white h-14 sm:h-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-xs">
              <QrCode className="w-5 h-5" />
            </div>
            <div className="h-4 w-32 rounded-lg bg-slate-200 animate-pulse" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-28 rounded-xl bg-slate-100 animate-pulse" />
            <div className="h-8 w-20 rounded-xl bg-slate-100 animate-pulse" />
          </div>
        </div>
      </header>

      {/* İçerik İskeleti */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 w-full flex-1 space-y-6">
        <div className="h-12 w-full sm:w-96 rounded-2xl bg-white border border-slate-200/80 p-2 animate-pulse" />

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div className="h-16 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
          <div className="h-16 rounded-2xl bg-white border border-slate-200/80 animate-pulse" />
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 flex flex-col items-center justify-center gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-orange-600" />
          <span className="text-sm font-medium">
            İşletme yönetim paneli hazırlanıyor...
          </span>
        </div>
      </main>
    </div>
  );
}

