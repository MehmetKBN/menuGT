"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Business, Category, Product } from "@/types/database";
import LogoutButton from "../LogoutButton";
import MenuManagementTab from "./MenuManagementTab";
import BusinessSettingsTab from "./BusinessSettingsTab";
import QrCodeTab from "./QrCodeTab";
import {
  QrCode,
  UtensilsCrossed,
  Settings,
  ExternalLink,
  Copy,
  Check,
  Store,
} from "lucide-react";

type ActiveTab = "menu" | "settings" | "qr";

interface DashboardClientProps {
  initialBusiness: Business;
  initialCategories: Category[];
  initialProducts: Product[];
  userEmail?: string;
}

export default function DashboardClient({
  initialBusiness,
  initialCategories,
  initialProducts,
  userEmail,
}: DashboardClientProps) {
  const [business, setBusiness] = useState<Business>(initialBusiness);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [activeTab, setActiveTab] = useState<ActiveTab>("menu");
  const [copiedLink, setCopiedLink] = useState(false);

  // Kullanıcı veya işletme değiştiğinde state'i kesin olarak senkronize et
  useEffect(() => {
    setBusiness(initialBusiness);
    setCategories(initialCategories);
    setProducts(initialProducts);
  }, [initialBusiness, initialCategories, initialProducts]);

  const menuPath = `/m/${business.slug}`;

  const handleCopyLink = async () => {
    try {
      const fullUrl = `${window.location.origin}${menuPath}`;
      await navigator.clipboard.writeText(fullUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 print:bg-white flex flex-col justify-between">
      {/* Üst Yönetim Barı (Yazdırırken gizlenir) */}
      <header className="print:hidden w-full border-b border-slate-200/80 bg-white sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Sol: Logo & İşletme Adı */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <Link
              href="/"
              title="Ana Sayfaya Dön"
              className="flex items-center gap-2 shrink-0"
            >
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-orange-600 flex items-center justify-center text-white shadow-xs shadow-orange-600/20">
                <QrCode className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="font-bold text-lg tracking-tight text-slate-900 hidden sm:inline">
                menu<span className="text-orange-600">GT</span>
              </span>
            </Link>

            <span className="text-slate-300">/</span>

            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              {business.logo_url ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={business.logo_url}
                  alt={business.business_name}
                  crossOrigin="anonymous"
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg object-cover border border-slate-200 shrink-0"
                />
              ) : (
                <Store className="w-4 h-4 text-orange-600 shrink-0 hidden sm:inline" />
              )}
              <span className="font-bold text-xs sm:text-sm text-slate-800 truncate max-w-[110px] sm:max-w-xs">
                {business.business_name}
              </span>
            </div>
          </div>

          {/* Sağ: Kompakt Menü Linki (/m/[slug]) ve Çıkış */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <div className="flex items-center rounded-xl border border-orange-200 bg-orange-50/70 px-2 py-1 sm:px-2.5 sm:py-1.5 gap-1">
              <Link
                href={menuPath}
                className="text-[11px] sm:text-xs font-mono font-bold text-orange-800 hover:text-orange-950 flex items-center gap-1 max-w-[125px] sm:max-w-none"
                title="Canlı menü sayfasına git"
              >
                <span className="truncate">{menuPath}</span>
                <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              </Link>
              <button
                type="button"
                onClick={handleCopyLink}
                className="p-0.5 sm:p-1 rounded-md hover:bg-orange-100 text-orange-700 transition-colors cursor-pointer shrink-0"
                title="Menü linkini kopyala"
              >
                {copiedLink ? (
                  <Check className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                )}
              </button>
            </div>

            {userEmail && (
              <span className="hidden lg:inline text-xs text-slate-500">
                {userEmail}
              </span>
            )}

            <LogoutButton />
          </div>
        </div>
      </header>

      {/* Ana Yönetim Alanı */}
      <main className="max-w-6xl mx-auto px-3.5 sm:px-6 py-4 sm:py-8 print:p-0 w-full flex-1 space-y-4 sm:space-y-6">
        {/* 3'lü Sekme Navigasyonu (Mobilde Tek Satırda Ferah Segmented Control, Yazdırırken Gizlenir) */}
        <div className="print:hidden flex items-center justify-between gap-4 bg-white p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs">
          <div className="grid grid-cols-3 sm:flex items-center gap-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab("menu")}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "menu"
                  ? "bg-orange-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <UtensilsCrossed className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="sm:hidden">Menü</span>
              <span className="hidden sm:inline">
                Menü Yönetimi (Kategoriler & Ürünler)
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("settings")}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "settings"
                  ? "bg-orange-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="sm:hidden">Ayarlar</span>
              <span className="hidden sm:inline">
                İşletme & Tasarım Ayarları
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("qr")}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-2 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeTab === "qr"
                  ? "bg-orange-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <QrCode className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span className="sm:hidden">QR & Baskı</span>
              <span className="hidden sm:inline">QR Kod & Masa Kartı</span>
            </button>
          </div>

          <div className="hidden md:flex items-center gap-2 px-3 text-xs text-slate-500">
            <span>
              Toplam <strong>{categories.length}</strong> Kategori &bull;{" "}
              <strong>{products.length}</strong> Ürün
            </span>
          </div>
        </div>

        {/* Seçili Sekme İçeriği */}
        {activeTab === "menu" && (
          <MenuManagementTab
            key={business.id}
            business={business}
            initialCategories={categories}
            initialProducts={products}
            onDataChange={(updatedCategories, updatedProducts) => {
              setCategories(updatedCategories);
              setProducts(updatedProducts);
            }}
          />
        )}

        {activeTab === "settings" && (
          <BusinessSettingsTab
            key={business.id}
            business={business}
            onBusinessUpdate={(updatedBusiness) => {
              setBusiness(updatedBusiness);
            }}
          />
        )}

        {activeTab === "qr" && (
          <QrCodeTab
            key={business.id}
            business={business}
            onSwitchToSettings={() => setActiveTab("settings")}
          />
        )}
      </main>

      {/* Alt Bilgi (Yazdırırken gizlenir) */}
      <footer className="print:hidden border-t border-slate-200/70 bg-white py-4 text-center text-xs text-slate-500 mt-6">
        menuGT &bull; İşletme Yönetim Paneli ({business.business_name})
      </footer>
    </div>
  );
}
