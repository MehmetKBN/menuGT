"use client";

import { useState } from "react";
import { Copy, Check, Mail } from "lucide-react";

interface CopyEmailButtonProps {
  email?: string;
}

export default function CopyEmailButton({
  email = "mehmetkbn06@gmail.com",
}: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <a
        href={`mailto:${email}`}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs sm:text-sm font-bold shadow-sm shadow-orange-600/25 transition-all"
      >
        <Mail className="w-4 h-4 shrink-0" />
        <span>{email}</span>
      </a>

      <button
        type="button"
        onClick={handleCopy}
        className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-all cursor-pointer ${
          copied
            ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300"
            : "bg-white/10 hover:bg-white/15 border-white/15 text-slate-200 hover:text-white"
        }`}
        aria-label="E-posta adresini panoya kopyala"
      >
        {copied ? (
          <>
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Kopyalandı</span>
          </>
        ) : (
          <>
            <Copy className="w-4 h-4 text-orange-400 shrink-0" />
            <span>Adresi Kopyala</span>
          </>
        )}
      </button>
    </div>
  );
}
