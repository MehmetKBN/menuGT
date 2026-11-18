"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { LogOut, Loader2 } from "lucide-react";

export default function LogoutButton({
  compact = false,
}: {
  compact?: boolean;
}) {
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    // Tam sayfa yönlendirmesi ile tüm istemci state ve Next.js Router önbelleğini temizle
    window.location.href = "/login";
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={loading}
      title="Çıkış Yap"
      aria-label="Çıkış Yap"
      className="inline-flex items-center justify-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-xl border border-slate-200 bg-white hover:bg-red-50 hover:border-red-200 text-slate-700 hover:text-red-700 text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 shrink-0 whitespace-nowrap"
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <LogOut className="w-4 h-4" />
      )}
      <span className={compact ? "hidden xl:inline" : "hidden sm:inline"}>
        Çıkış Yap
      </span>
    </button>
  );
}
