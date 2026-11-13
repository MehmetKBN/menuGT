import { QrCode, Loader2 } from "lucide-react";

export default function PublicMenuLoading() {
  return (
    <div className="min-h-screen bg-slate-100">
      <div className="max-w-lg mx-auto min-h-screen bg-white border-x border-slate-200/70 shadow-xl flex flex-col justify-between">
        <div>
          {/* Üst Başlık İskeleti */}
          <div className="px-4 pt-6 pb-5 border-b border-slate-100 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 rounded-2xl bg-slate-200 animate-pulse shrink-0" />
              <div className="space-y-2 flex-1">
                <div className="h-5 w-2/3 rounded-lg bg-slate-200 animate-pulse" />
                <div className="h-3.5 w-1/3 rounded-lg bg-slate-100 animate-pulse" />
              </div>
            </div>
            <div className="h-10 w-full rounded-xl bg-slate-100 animate-pulse" />
          </div>

          {/* Kategori Barı İskeleti */}
          <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-2 overflow-hidden">
            <div className="h-7 w-16 rounded-full bg-orange-100 animate-pulse shrink-0" />
            <div className="h-7 w-24 rounded-full bg-slate-100 animate-pulse shrink-0" />
            <div className="h-7 w-20 rounded-full bg-slate-100 animate-pulse shrink-0" />
            <div className="h-7 w-24 rounded-full bg-slate-100 animate-pulse shrink-0" />
          </div>

          {/* Ürün Listesi İskeleti */}
          <div className="p-4 space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="p-4 rounded-2xl border border-slate-100 flex items-center justify-between gap-3"
              >
                <div className="space-y-2 flex-1">
                  <div className="h-4 w-1/2 rounded bg-slate-200 animate-pulse" />
                  <div className="h-3 w-3/4 rounded bg-slate-100 animate-pulse" />
                </div>
                <div className="h-7 w-16 rounded-xl bg-slate-200 animate-pulse shrink-0" />
              </div>
            ))}
          </div>
        </div>

        <div className="py-6 flex items-center justify-center gap-2 text-xs text-slate-400">
          <QrCode className="w-4 h-4 text-orange-600" />
          <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600" />
          <span>Menü yükleniyor...</span>
        </div>
      </div>
    </div>
  );
}

