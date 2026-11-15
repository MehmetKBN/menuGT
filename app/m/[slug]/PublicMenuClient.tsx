"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { PublicBusiness, Category, Product } from "@/types/database";
import BrandLogo from "@/components/BrandLogo";
import {
  Wifi,
  Clock,
  AtSign,
  Search,
  X,
  Copy,
  Check,
  UtensilsCrossed,
  ZoomIn,
} from "lucide-react";

interface PublicMenuClientProps {
  business: PublicBusiness;
  categories: Category[];
  products: Product[];
  stickyTopClass?: string;
}

export default function PublicMenuClient({
  business,
  categories,
  products,
  stickyTopClass = "top-0",
}: PublicMenuClientProps) {
  const accentColor = business.theme_color || "#EA580C";
  const currency = business.currency || "₺";

  // Şablon tipini normalize et ('minimal' | 'visual_grid' | 'dark_pub')
  const rawTemplate = String(business.template_id || "minimal");
  const isDark = rawTemplate === "dark_pub" || rawTemplate === "dark";
  const isVisual = rawTemplate === "visual_grid" || rawTemplate === "visual";
  const isMinimal = !isDark && !isVisual;

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");
  const [isWifiModalOpen, setIsWifiModalOpen] = useState(false);
  const [copiedWifi, setCopiedWifi] = useState(false);
  const [lightboxProduct, setLightboxProduct] = useState<Product | null>(null);

  // Klavyeden Escape tuşuna basıldığında açık olan modalları kapat
  useEffect(() => {
    if (!isWifiModalOpen && !lightboxProduct) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsWifiModalOpen(false);
        setLightboxProduct(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isWifiModalOpen, lightboxProduct]);

  // Sadece ürünü olan veya aktif olan kategorileri sıralı hazırla
  const visibleCategories = useMemo(() => {
    return categories.filter((c) => c.is_active);
  }, [categories]);

  // Arama sorgusuna göre ürünleri filtrele
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );
  }, [products, searchQuery]);

  // Kategoriye tıklandığında yumuşak kaydırma veya filtreleme
  const handleCategorySelect = (catId: string) => {
    setActiveCategoryId(catId);
    if (catId === "all") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const element = document.getElementById(`category-section-${catId}`);
    if (element) {
      const navEl = document.querySelector(
        'nav[aria-label="Menü Kategorileri"]'
      ) as HTMLElement | null;
      const computedStickyTop = navEl
        ? parseFloat(window.getComputedStyle(navEl).top) || 0
        : 0;
      const navHeight = navEl ? navEl.offsetHeight : 56;
      const yOffset = -(computedStickyTop + navHeight + 16);
      const y =
        element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  const handleCopyWifiPassword = async () => {
    if (!business.wifi_password) return;
    try {
      await navigator.clipboard.writeText(business.wifi_password);
      setCopiedWifi(true);
      setTimeout(() => setCopiedWifi(false), 2200);
    } catch {
      // Fallback
    }
  };

  const formatPrice = (price: number) => {
    const formatted = Number(price).toLocaleString("tr-TR", {
      minimumFractionDigits: Number(price) % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    });
    return `${formatted} ${currency}`;
  };

  const instagramUrl = useMemo(() => {
    if (!business.instagram_username) return null;
    const raw = business.instagram_username.trim();
    if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
    return `https://instagram.com/${raw.replace(/^@/, "")}`;
  }, [business.instagram_username]);

  const instagramHandle = useMemo(() => {
    if (!business.instagram_username) return null;
    const raw = business.instagram_username
      .trim()
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
      .replace(/\/$/, "")
      .replace(/^@/, "");
    return `@${raw}`;
  }, [business.instagram_username]);

  const hasWifiInfo = Boolean(business.wifi_name || business.wifi_password);

  return (
    <div
      style={{ "--brand-color": accentColor } as React.CSSProperties}
      className={`min-h-screen transition-colors ${
        isDark
          ? "bg-zinc-950 text-zinc-100"
          : isMinimal
          ? "bg-[#F7F4EF] text-stone-900"
          : "bg-slate-100 text-slate-900"
      }`}
    >
      {/* Mobil Öncelikli Ana Konteyner (Masaüstünde ortalanmış telefon/tablet görünümü) */}
      <div
        className={`max-w-lg mx-auto min-h-screen flex flex-col justify-between shadow-2xl ${
          isDark
            ? "bg-zinc-950 border-x border-zinc-800/80 shadow-black/60"
            : isMinimal
            ? "bg-[#FAF8F5] border-x border-stone-200/70 shadow-stone-900/5"
            : "bg-white border-x border-slate-200/70 shadow-slate-900/5"
        }`}
      >
        <div>
          {/* ==================================================================
              1. İŞLETME ÜST BİLGİSİ (HEADER)
             ================================================================== */}
          <header
            className={`px-4 pt-6 pb-5 border-b relative overflow-hidden ${
              isDark
                ? "border-zinc-800/90 bg-gradient-to-b from-zinc-900 to-zinc-950"
                : isMinimal
                ? "border-stone-200/80 bg-[#FAF8F5]"
                : "border-slate-100 bg-gradient-to-b from-slate-50/80 to-white"
            }`}
          >
            {/* Üst Vurgu Çizgisi */}
            <div
              className="absolute top-0 left-0 right-0 h-1.5"
              style={{ backgroundColor: accentColor }}
            />

            <div className="flex items-center gap-3.5">
              {/* İşletme Logosu */}
              {business.logo_url ? (
                <div
                  className={`w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 shadow-sm ${
                    isDark ? "border-zinc-700 bg-zinc-900" : "border-white bg-white"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={business.logo_url}
                    alt={business.business_name}
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shrink-0 shadow-sm"
                  style={{ backgroundColor: accentColor }}
                >
                  {business.business_name.charAt(0).toUpperCase()}
                </div>
              )}

              {/* İşletme Adı ve Çalışma Saatleri */}
              <div className="min-w-0 flex-1 space-y-1">
                <h1
                  className={`text-lg sm:text-xl font-extrabold tracking-tight leading-snug line-clamp-2 ${
                    isDark ? "text-white" : "text-slate-900"
                  }`}
                >
                  {business.business_name}
                </h1>

                {business.working_hours && (
                  <div
                    className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                      isDark ? "text-zinc-400" : "text-slate-500"
                    }`}
                  >
                    <Clock
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: accentColor }}
                    />
                    <span className="truncate">{business.working_hours}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Hızlı Etkileşim Rozetleri (Wi-Fi & Instagram) */}
            {(hasWifiInfo || instagramUrl) && (
              <div className="flex flex-wrap items-center gap-2 mt-4">
                {hasWifiInfo && (
                  <button
                    type="button"
                    onClick={() => setIsWifiModalOpen(true)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                      isDark
                        ? "bg-zinc-900 border-zinc-800 text-zinc-200 hover:border-zinc-700"
                        : "bg-white border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-2xs"
                    }`}
                  >
                    <Wifi
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: accentColor }}
                    />
                    <span>Wi-Fi Şifresi</span>
                  </button>
                )}

                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      isDark
                        ? "bg-zinc-900 border-zinc-800 text-zinc-200 hover:border-zinc-700"
                        : "bg-white border-slate-200/90 text-slate-700 hover:bg-slate-50 shadow-2xs"
                    }`}
                  >
                    <AtSign
                      className="w-3.5 h-3.5 shrink-0"
                      style={{ color: accentColor }}
                    />
                    <span>{instagramHandle || "Instagram"}</span>
                  </a>
                )}
              </div>
            )}

            {/* Hızlı Ürün Arama Çubuğu */}
            <div className="mt-4 relative">
              <Search
                className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                  isDark ? "text-zinc-500" : "text-slate-400"
                }`}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Menüde ürün veya içerik ara..."
                className={`w-full pl-10 pr-9 py-2.5 rounded-xl text-xs sm:text-sm border transition-all focus:outline-none ${
                  isDark
                    ? "bg-zinc-900/90 border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:border-zinc-600"
                    : isMinimal
                    ? "bg-white border-stone-200 text-stone-900 placeholder:text-stone-400 focus:border-stone-400"
                    : "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-slate-400"
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className={`absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full cursor-pointer ${
                    isDark
                      ? "text-zinc-400 hover:text-zinc-200"
                      : "text-slate-400 hover:text-slate-700"
                  }`}
                  aria-label="Aramayı temizle"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </header>

          {/* ==================================================================
              2. YAPIŞKAN (STICKY) KATEGORİ BARI
              Mobilde yumuşak yatay kaydırma, tablet/masaüstünde sarma (wrap)
             ================================================================== */}
          {visibleCategories.length > 0 && (
            <nav
              aria-label="Menü Kategorileri"
              className={`sticky ${stickyTopClass} z-20 border-b backdrop-blur-md transition-[top] duration-150 ${
                isDark
                  ? "bg-zinc-950/90 border-zinc-800/90"
                  : isMinimal
                  ? "bg-[#FAF8F5]/95 border-stone-200/80"
                  : "bg-white/95 border-slate-200/80"
              }`}
            >
              <div className="flex items-center gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible px-4 pr-8 sm:pr-4 py-2.5 no-scrollbar scroll-smooth">
                <button
                  type="button"
                  onClick={() => handleCategorySelect("all")}
                  style={
                    activeCategoryId === "all"
                      ? { backgroundColor: accentColor, color: "#ffffff" }
                      : undefined
                  }
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                    activeCategoryId === "all"
                      ? "shadow-xs"
                      : isDark
                      ? "bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800"
                      : "bg-stone-200/60 text-slate-700 hover:bg-stone-200"
                  }`}
                >
                  Tümü
                </button>

                {visibleCategories.map((cat) => {
                  const isActive = activeCategoryId === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategorySelect(cat.id)}
                      style={
                        isActive
                          ? { backgroundColor: accentColor, color: "#ffffff" }
                          : undefined
                      }
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                        isActive
                          ? "shadow-xs"
                          : isDark
                          ? "bg-zinc-900 text-zinc-400 hover:text-zinc-200 border border-zinc-800"
                          : "bg-stone-200/60 text-slate-700 hover:bg-stone-200"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </nav>
          )}

          {/* ==================================================================
              3. KATEGORİLER VE ÜRÜN LİSTESİ (3 ŞABLONA GÖRE DİNAMİK RENDER)
             ================================================================== */}
          <main className="px-4 py-6 space-y-8">
            {visibleCategories.length === 0 || filteredProducts.length === 0 ? (
              <div
                className={`text-center py-14 px-4 rounded-2xl border border-dashed space-y-2 ${
                  isDark
                    ? "border-zinc-800 bg-zinc-900/40 text-zinc-400"
                    : "border-slate-200 bg-white/60 text-slate-500"
                }`}
              >
                <UtensilsCrossed className="w-8 h-8 mx-auto opacity-50" />
                <p className="text-sm font-bold">
                  {searchQuery
                    ? `"${searchQuery}" aramasına uygun ürün bulunamadı.`
                    : "Bu menüye henüz ürün eklenmemiş."}
                </p>
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    style={{ color: accentColor }}
                    className="text-xs font-semibold underline cursor-pointer"
                  >
                    Aramayı Temizle
                  </button>
                )}
              </div>
            ) : (
              visibleCategories.map((category) => {
                // Eğer tek bir kategori filtrelenmişse veya tümü gösteriliyorsa:
                const catProducts = filteredProducts.filter(
                  (p) => p.category_id === category.id
                );

                if (catProducts.length === 0) return null;

                return (
                  <section
                    key={category.id}
                    id={`category-section-${category.id}`}
                    className="space-y-3.5 scroll-mt-16"
                  >
                    {/* Kategori Başlığı */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-1.5 h-5 rounded-full shrink-0"
                          style={{ backgroundColor: accentColor }}
                        />
                        <h2
                          className={`text-base sm:text-lg font-extrabold tracking-tight ${
                            isDark
                              ? "text-white"
                              : isMinimal
                              ? "text-stone-900 uppercase tracking-wider text-sm"
                              : "text-slate-900"
                          }`}
                        >
                          {category.name}
                        </h2>
                      </div>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          isDark
                            ? "bg-zinc-900 text-zinc-400"
                            : "bg-black/5 text-slate-500"
                        }`}
                      >
                        {catProducts.length} çeşit
                      </span>
                    </div>

                    {/* ========================================================
                        ŞABLON 1: MINIMAL (Minimalist Kafe)
                       ======================================================== */}
                    {isMinimal && (
                      <div className="divide-y divide-stone-200/70 bg-white rounded-2xl border border-stone-200/80 px-4 py-1 shadow-2xs">
                        {catProducts.map((product) => {
                          const unavailable = !product.is_available;
                          return (
                            <div
                              key={product.id}
                              onClick={() => setLightboxProduct(product)}
                              className={`py-3.5 flex items-start gap-3 transition-opacity cursor-pointer ${
                                unavailable ? "opacity-55" : "hover:opacity-95"
                              }`}
                            >
                              {/* Küçük Zarif Thumbnail (Varsa) */}
                              {product.image_url && (
                                <div className="w-14 h-14 rounded-xl overflow-hidden bg-stone-100 border border-stone-200/80 shrink-0 relative group">
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={product.image_url}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                  />
                                  <div className="absolute inset-0 bg-black/15 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                    <ZoomIn className="w-4 h-4 text-white" />
                                  </div>
                                </div>
                              )}

                              {/* Tipografik Noktalı Hizalı İçerik */}
                              <div className="flex-1 min-w-0 space-y-1">
                                <div className="flex items-baseline justify-between gap-2">
                                  <h3 className="font-bold text-sm sm:text-base text-stone-900 leading-snug">
                                    {product.name}
                                  </h3>

                                  {/* Noktalı Hizalama Çizgisi */}
                                  <div className="flex-1 border-b border-dotted border-stone-300 mx-1 min-w-[16px]" />

                                  <div className="shrink-0 flex items-center gap-1.5">
                                    {unavailable && (
                                      <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-stone-200 text-stone-600">
                                        Tükendi
                                      </span>
                                    )}
                                    <span
                                      className={`font-extrabold text-sm sm:text-base ${
                                        unavailable ? "line-through opacity-70" : ""
                                      }`}
                                      style={{ color: accentColor }}
                                    >
                                      {formatPrice(product.price)}
                                    </span>
                                  </div>
                                </div>

                                {product.description && (
                                  <p className="text-xs text-stone-500 leading-relaxed line-clamp-2">
                                    {product.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* ========================================================
                        ŞABLON 2: VISUAL (Görsel Restoran)
                       ======================================================== */}
                    {isVisual && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {catProducts.map((product) => {
                          const unavailable = !product.is_available;
                          return (
                            <div
                              key={product.id}
                              onClick={() => setLightboxProduct(product)}
                              className={`group rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between cursor-pointer ${
                                unavailable ? "opacity-60 grayscale-[35%]" : ""
                              }`}
                            >
                              <div>
                                {/* Büyük İştah Açıcı Ürün Görseli */}
                                {product.image_url ? (
                                  <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={product.image_url}
                                      alt={product.name}
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                    />
                                    {/* Sağ Üst Fiyat Rozeti */}
                                    <div
                                      className="absolute bottom-2.5 right-2.5 px-3 py-1 rounded-xl text-white font-extrabold text-xs sm:text-sm shadow-md"
                                      style={{ backgroundColor: accentColor }}
                                    >
                                      {formatPrice(product.price)}
                                    </div>

                                    {unavailable && (
                                      <div className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold text-[11px] shadow-xs">
                                        TÜKENDİ
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  <div className="px-4 pt-4 flex items-start justify-between gap-2">
                                    {unavailable ? (
                                      <span className="px-2 py-0.5 rounded-md bg-red-100 text-red-700 font-bold text-[10px]">
                                        TÜKENDİ
                                      </span>
                                    ) : (
                                      <span />
                                    )}
                                    <span
                                      className="px-2.5 py-1 rounded-xl text-white font-extrabold text-xs shadow-2xs"
                                      style={{ backgroundColor: accentColor }}
                                    >
                                      {formatPrice(product.price)}
                                    </span>
                                  </div>
                                )}

                                {/* Kart İçeriği */}
                                <div className="p-3.5 space-y-1">
                                  <h3 className="font-bold text-sm sm:text-base text-slate-900 leading-snug">
                                    {product.name}
                                  </h3>
                                  {product.description && (
                                    <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                                      {product.description}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* ========================================================
                        ŞABLON 3: DARK (Gece / Pub Teması)
                       ======================================================== */}
                    {isDark && (
                      <div className="space-y-3">
                        {catProducts.map((product) => {
                          const unavailable = !product.is_available;
                          return (
                            <div
                              key={product.id}
                              onClick={() => setLightboxProduct(product)}
                              className={`rounded-2xl border border-zinc-800/90 bg-zinc-900/90 hover:border-zinc-700 p-3.5 transition-all flex items-center justify-between gap-3.5 cursor-pointer ${
                                unavailable ? "opacity-50 grayscale" : ""
                              }`}
                            >
                              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                                {product.image_url && (
                                  <div className="w-18 h-18 rounded-xl overflow-hidden bg-zinc-800 border border-zinc-700/80 shrink-0 relative">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={product.image_url}
                                      alt={product.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                )}

                                <div className="space-y-1 min-w-0 flex-1">
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h3 className="font-bold text-sm sm:text-base text-zinc-100 leading-snug">
                                      {product.name}
                                    </h3>
                                    {unavailable && (
                                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-red-950/90 border border-red-800 text-red-300">
                                        Tükendi
                                      </span>
                                    )}
                                  </div>

                                  {product.description && (
                                    <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                                      {product.description}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Sağ Neon / Altın Vurgu Fiyat Kutusu */}
                              <div className="shrink-0">
                                <span
                                  className="inline-block px-3 py-1.5 rounded-xl font-extrabold text-xs sm:text-sm border"
                                  style={{
                                    color: accentColor,
                                    borderColor: `${accentColor}55`,
                                    backgroundColor: `${accentColor}15`,
                                  }}
                                >
                                  {formatPrice(product.price)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })
            )}
          </main>
        </div>

        {/* ====================================================================
            4. FOOTER ("menuGT ile oluşturuldu" İmzası)
           ==================================================================== */}
        <footer
          className={`py-6 px-4 text-center border-t mt-8 ${
            isDark
              ? "border-zinc-900 bg-zinc-950 text-zinc-500"
              : isMinimal
              ? "border-stone-200/70 bg-[#FAF8F5] text-stone-400"
              : "border-slate-100 bg-slate-50/60 text-slate-400"
          }`}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium hover:opacity-80 transition-opacity"
          >
            <BrandLogo
              variant={isDark ? "dark" : "light"}
              height={18}
              className="h-[18px] w-auto"
            />
            <span>ile oluşturuldu</span>
          </Link>
        </footer>
      </div>

      {/* ======================================================================
          WI-FI BİLGİLERİ & ŞİFRE KOPYALAMA MODALI
         ====================================================================== */}
      {isWifiModalOpen && (
        <div
          onClick={() => setIsWifiModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-sm w-full rounded-3xl p-6 space-y-5 shadow-2xl border ${
              isDark
                ? "bg-zinc-900 border-zinc-800 text-zinc-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-white"
                  style={{ backgroundColor: accentColor }}
                >
                  <Wifi className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">
                    Kablosuz İnternet (Wi-Fi)
                  </h3>
                  <p
                    className={`text-xs ${
                      isDark ? "text-zinc-400" : "text-slate-500"
                    }`}
                  >
                    {business.business_name}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsWifiModalOpen(false)}
                className={`p-1.5 rounded-xl cursor-pointer ${
                  isDark
                    ? "text-zinc-400 hover:bg-zinc-800"
                    : "text-slate-400 hover:bg-slate-100"
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              {business.wifi_name && (
                <div
                  className={`p-3.5 rounded-2xl border ${
                    isDark
                      ? "bg-zinc-950 border-zinc-800"
                      : "bg-slate-50 border-slate-200/80"
                  }`}
                >
                  <p
                    className={`text-[11px] font-semibold uppercase tracking-wider ${
                      isDark ? "text-zinc-500" : "text-slate-400"
                    }`}
                  >
                    Wi-Fi Ağ Adı (SSID)
                  </p>
                  <p className="font-bold text-sm mt-0.5 select-all">
                    {business.wifi_name}
                  </p>
                </div>
              )}

              {business.wifi_password && (
                <div
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${
                    isDark
                      ? "bg-zinc-950 border-zinc-800"
                      : "bg-slate-50 border-slate-200/80"
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-[11px] font-semibold uppercase tracking-wider ${
                        isDark ? "text-zinc-500" : "text-slate-400"
                      }`}
                    >
                      Wi-Fi Şifresi
                    </p>
                    <p className="font-mono font-bold text-sm mt-0.5 truncate select-all">
                      {business.wifi_password}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleCopyWifiPassword}
                    style={{ backgroundColor: accentColor }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-white text-xs font-bold shadow-xs shrink-0 cursor-pointer"
                  >
                    {copiedWifi ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Kopyalandı!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          GÖRSEL BÜYÜTME / ÜRÜN DETAY LIGHTBOX MODALI
         ====================================================================== */}
      {lightboxProduct && (
        <div
          onClick={() => setLightboxProduct(null)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full rounded-3xl overflow-hidden shadow-2xl border ${
              isDark
                ? "bg-zinc-900 border-zinc-800 text-zinc-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {lightboxProduct.image_url && (
              <div className="relative w-full max-h-80 bg-black flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={lightboxProduct.image_url}
                  alt={lightboxProduct.name}
                  className="w-full max-h-80 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setLightboxProduct(null)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold leading-snug">
                    {lightboxProduct.name}
                  </h3>
                  {!lightboxProduct.is_available && (
                    <span className="inline-block text-[11px] font-bold uppercase px-2 py-0.5 rounded bg-red-100 text-red-700">
                      Bu ürün şu an tükendi
                    </span>
                  )}
                </div>

                <span
                  className="px-3 py-1 rounded-xl text-white font-extrabold text-sm shrink-0"
                  style={{ backgroundColor: accentColor }}
                >
                  {formatPrice(lightboxProduct.price)}
                </span>
              </div>

              {lightboxProduct.description && (
                <p
                  className={`text-sm leading-relaxed ${
                    isDark ? "text-zinc-300" : "text-slate-600"
                  }`}
                >
                  {lightboxProduct.description}
                </p>
              )}

              {!lightboxProduct.image_url && (
                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setLightboxProduct(null)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      isDark
                        ? "bg-zinc-800 text-zinc-200"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    Kapat
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

