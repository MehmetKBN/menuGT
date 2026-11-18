"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X, Eye } from "lucide-react";

const LINKS: { href: string; label: string; internal?: boolean }[] = [
  { href: "#nasil-calisir", label: "Nasıl Çalışır?" },
  { href: "#sablonlar", label: "Şablonlar" },
  { href: "#ucretsiz-paket", label: "Ücretsiz Paket" },
  { href: "#sss", label: "SSS" },
  { href: "/hakkinda", label: "Hakkında", internal: true },
];

export default function MobileNavMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);
  const itemClass =
    "block px-3 py-3 rounded-xl text-sm font-semibold text-slate-700 hover:bg-orange-50 hover:text-orange-600 transition-colors whitespace-nowrap";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "Menüyü kapat" : "Menüyü aç"}
        aria-expanded={open}
        aria-controls="mobil-gezinme"
        className="xl:hidden inline-flex items-center justify-center p-2 rounded-xl border border-slate-200 bg-white hover:bg-orange-50 text-slate-700 shrink-0 cursor-pointer transition-colors"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {open && (
        <nav
          id="mobil-gezinme"
          aria-label="Mobil Gezinme"
          className="xl:hidden absolute top-full left-0 right-0 border-b border-orange-100 bg-white shadow-lg px-3.5 sm:px-6 py-3"
        >
          <div className="max-w-7xl mx-auto flex flex-col">
            <Link
              href="/menu"
              onClick={close}
              className="flex items-center gap-1.5 px-3 py-3 rounded-xl text-sm font-bold text-orange-600 hover:bg-orange-50 whitespace-nowrap"
            >
              <Eye className="w-4 h-4" />
              <span>Örnek Menü</span>
            </Link>
            {LINKS.map((l) =>
              l.internal ? (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={close}
                  className={itemClass}
                >
                  {l.label}
                </Link>
              ) : (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={close}
                  className={itemClass}
                >
                  {l.label}
                </a>
              )
            )}
            <Link
              href="/login"
              onClick={close}
              className={`sm:hidden ${itemClass}`}
            >
              Giriş Yap
            </Link>
          </div>
        </nav>
      )}
    </>
  );
}
