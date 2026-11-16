"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import PublicMenuClient from "@/app/m/[slug]/PublicMenuClient";
import { Business, Category, Product, TemplateId } from "@/types/database";
import BrandLogo from "@/components/BrandLogo";
import {
  Sparkles,
  AlignLeft,
  LayoutGrid,
  Moon,
  ArrowRight,
  ArrowLeft,
  Palette,
} from "lucide-react";

const DEMO_BUSINESS: Business = {
  id: "demo-business-aroma-001",
  user_id: "demo-user-001",
  business_name: "Aroma Artisan Cafe & Bistro",
  slug: "aroma-artisan-cafe",
  logo_url:
    "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=300&q=80",
  template_id: "visual_grid",
  theme_color: "#EA580C",
  wifi_name: "AromaCafe_Misafir_5G",
  wifi_password: "afiyetolsun2026",
  instagram_username: "aromaartisancafe",
  working_hours: "Her Gün 08:00 - 23:30 • Tel: (0212) 555 01 99",
  currency: "₺",
  plan_tier: "free",
  created_at: "2026-01-01T09:00:00.000Z",
};

const DEMO_CATEGORIES: Category[] = [
  {
    id: "cat-1-kahveler",
    business_id: DEMO_BUSINESS.id,
    name: "Özel Kahveler",
    sort_order: 0,
    is_active: true,
  },
  {
    id: "cat-2-tatlilar",
    business_id: DEMO_BUSINESS.id,
    name: "El Yapımı Tatlılar",
    sort_order: 1,
    is_active: true,
  },
  {
    id: "cat-3-kahvalti",
    business_id: DEMO_BUSINESS.id,
    name: "Kahvaltı & Tostlar",
    sort_order: 2,
    is_active: true,
  },
  {
    id: "cat-4-burger",
    business_id: DEMO_BUSINESS.id,
    name: "Burger & Ana Yemekler",
    sort_order: 3,
    is_active: true,
  },
  {
    id: "cat-5-soguk",
    business_id: DEMO_BUSINESS.id,
    name: "Soğuk İçecekler",
    sort_order: 4,
    is_active: true,
  },
];

const DEMO_PRODUCTS: Product[] = [
  // 1. ÖZEL KAHVELER
  {
    id: "prod-1",
    category_id: "cat-1-kahveler",
    business_id: DEMO_BUSINESS.id,
    name: "Cortado & Tereyağlı Kruvasan",
    description:
      "%100 Arabica çift shot espresso, kadifemsi sıcak süt köpüğü ve günlük fırından taze kruvasan eşliğinde.",
    price: 165,
    image_url:
      "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 0,
  },
  {
    id: "prod-2",
    category_id: "cat-1-kahveler",
    business_id: DEMO_BUSINESS.id,
    name: "İspanyol Latte (Spanish Latte)",
    description:
      "Yoğunlaştırılmış tatlı süt, taze çekilmiş çift shot espresso ve ipeksi süt kreması.",
    price: 135,
    image_url:
      "https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 1,
  },
  {
    id: "prod-3",
    category_id: "cat-1-kahveler",
    business_id: DEMO_BUSINESS.id,
    name: "V60 El Demleme (Etiyopya Yirgacheffe)",
    description:
      "Çiçeksi ve bergamot notalarına sahip, sipariş üzerine taze öğütülerek demlenen nitelikli filtre kahve.",
    price: 125,
    image_url:
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 2,
  },
  {
    id: "prod-4",
    category_id: "cat-1-kahveler",
    business_id: DEMO_BUSINESS.id,
    name: "Közde Çifte Kavrulmuş Türk Kahvesi",
    description:
      "Bakır cezvede ağır ateşte pişirilmiş, yanında çifte kavrulmuş Antep fıstıklı lokum ve su ile.",
    price: 95,
    image_url:
      "https://images.unsplash.com/photo-1578374173705-969cbe6f2d6b?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 3,
  },

  // 2. EL YAPIMI TATLILAR
  {
    id: "prod-5",
    category_id: "cat-2-tatlilar",
    business_id: DEMO_BUSINESS.id,
    name: "San Sebastian Cheesecake",
    description:
      "Akışkan iç dokulu orijinal tarif, üzerinde sıcak Belçika sütlü çikolata sosu ve taze çilek dilimleri ile.",
    price: 195,
    image_url:
      "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 0,
  },
  {
    id: "prod-6",
    category_id: "cat-2-tatlilar",
    business_id: DEMO_BUSINESS.id,
    name: "İtalyan Mascarpone Tiramisu",
    description:
      "Espresso ile ıslatılmış kedi dili bisküvileri, gerçek mascarpone peynirli krema ve Hollanda kakaosu.",
    price: 180,
    image_url:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 1,
  },
  {
    id: "prod-7",
    category_id: "cat-2-tatlilar",
    business_id: DEMO_BUSINESS.id,
    name: "Çilekli & Muzlu Magnolia",
    description:
      "Günlük taze sütlü vanilya kreması, kavrulmuş tereyağlı bisküvi kırıntıları ve taze mevsim meyveleri.",
    price: 150,
    image_url:
      "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=600&q=80",
    is_available: false, // TÜKENDİ ÖRNEĞİ
    sort_order: 2,
  },
  {
    id: "prod-8",
    category_id: "cat-2-tatlilar",
    business_id: DEMO_BUSINESS.id,
    name: "Sıcak Belçika Çikolatalı Sufle",
    description:
      "Siparişe özel 12 dakikada fırınlanan akışkan bitter çikolatalı sufle, yanında Maraş dondurması ile.",
    price: 190,
    image_url:
      "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 3,
  },

  // 3. KAHVALTI & TOSTLAR
  {
    id: "prod-9",
    category_id: "cat-3-kahvalti",
    business_id: DEMO_BUSINESS.id,
    name: "Ekşi Mayalı Avokado & Poşe Yumurta",
    description:
      "Kızarmış cevizli ekşi maya ekmeği üzerinde ezilmiş avokado, 2 adet organik poşe yumurta, lor peyniri ve çörek otu.",
    price: 235,
    image_url:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 0,
  },
  {
    id: "prod-10",
    category_id: "cat-3-kahvalti",
    business_id: DEMO_BUSINESS.id,
    name: "Ayvalık Gurme Bazlama Tost",
    description:
      "Taş fırın bazlama ekmeğinde kasap sucuk, eski kaşar peyniri, közlenmiş kapya biber ve domates sos; yanında patates tava ile.",
    price: 195,
    image_url:
      "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 1,
  },
  {
    id: "prod-11",
    category_id: "cat-3-kahvalti",
    business_id: DEMO_BUSINESS.id,
    name: "Serpme Ege Kahvaltı Tabağı (Tek Kişilik)",
    description:
      "Ezine beyaz peyniri, İzmir tulumu, Kars kaşarı, Gemlik zeytini, ev yapımı reçeller, bal-kaymak, haşlanmış yumurta ve sınırsız çay.",
    price: 290,
    image_url:
      "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 2,
  },

  // 4. BURGER & ANA YEMEKLER
  {
    id: "prod-12",
    category_id: "cat-4-burger",
    business_id: DEMO_BUSINESS.id,
    name: "Trüf Mantarlı Smash Burger",
    description:
      "180gr çift kat dinlendirilmiş dana kaburga köftesi, çift cheddar peyniri, karamelize soğan, trüflü mayonez ve baharatlı patates kızartması.",
    price: 340,
    image_url:
      "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 0,
  },
  {
    id: "prod-13",
    category_id: "cat-4-burger",
    business_id: DEMO_BUSINESS.id,
    name: "Fettuccine Alfredo (Tavuklu & Mantarlı)",
    description:
      "Taze el yapımı makarna, sote kestane mantarı, ızgara tavuk dilimleri, krema, taze fesleğen ve yıllanmış Parmigiano Reggiano.",
    price: 285,
    image_url:
      "https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 1,
  },
  {
    id: "prod-14",
    category_id: "cat-4-burger",
    business_id: DEMO_BUSINESS.id,
    name: "Çıtır Kajun Tavuk Sepeti",
    description:
      "Özel kajun baharatlı panelenmiş tavuk bonfile parçaları, elma dilim patates, ballı hardal ve acı tatlı dip sos ile.",
    price: 245,
    image_url:
      "https://images.unsplash.com/photo-1562967914-608f82629710?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 2,
  },
  {
    id: "prod-15",
    category_id: "cat-4-burger",
    business_id: DEMO_BUSINESS.id,
    name: "Odun Ateşinde Margherita Pizza",
    description:
      "İnce İtalyan hamuru, San Marzano domates sosu, suda mozzarella peyniri, taze fesleğen yaprakları ve sızma zeytinyağı.",
    price: 310,
    image_url:
      "https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=600&q=80",
    is_available: false, // TÜKENDİ ÖRNEĞİ
    sort_order: 3,
  },

  // 5. SOĞUK İÇECEKLER
  {
    id: "prod-16",
    category_id: "cat-5-soguk",
    business_id: DEMO_BUSINESS.id,
    name: "Ev Yapımı Taze Naneli Limonata",
    description:
      "Mersin limonları, taze nane yaprakları ve az şekerli doğal tarifimizle günlük hazırlanan ferahlatıcı limonata.",
    price: 110,
    image_url:
      "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 0,
  },
  {
    id: "prod-17",
    category_id: "cat-5-soguk",
    business_id: DEMO_BUSINESS.id,
    name: "Iced Caramel Macchiato",
    description:
      "Soğuk süt, buz, vanilya şurubu, çift shot espresso ve üzerinde ev yapımı tuzlu karamel sos.",
    price: 145,
    image_url:
      "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 1,
  },
  {
    id: "prod-18",
    category_id: "cat-5-soguk",
    business_id: DEMO_BUSINESS.id,
    name: "Orman Meyveli Hibiskus Soğuk Çay",
    description:
      "Demlenmiş hibiskus çiçeği çayı, böğürtlen, ahududu özü ve taze lime dilimleri ile antioksidan soğuk içecek.",
    price: 120,
    image_url:
      "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
    is_available: true,
    sort_order: 2,
  },
];

const THEME_OPTIONS: {
  id: TemplateId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: "visual_grid",
    label: "Geleneksel Lokanta & Görsel",
    shortLabel: "Görsel Katalog",
    icon: LayoutGrid,
  },
  {
    id: "minimal",
    label: "Modern Cafe (Minimal Liste)",
    shortLabel: "Modern Cafe",
    icon: AlignLeft,
  },
  {
    id: "dark_pub",
    label: "Gece / Pub (Dark Tema)",
    shortLabel: "Gece / Pub",
    icon: Moon,
  },
];

const COLOR_SWATCHES = [
  { name: "Turuncu", hex: "#EA580C" },
  { name: "Zümrüt", hex: "#059669" },
  { name: "Bordo", hex: "#DC2626" },
  { name: "Altın", hex: "#D97706" },
];

export default function DemoMenuClient() {
  const [activeTemplate, setActiveTemplate] =
    useState<TemplateId>("visual_grid");
  const [activeColor, setActiveColor] = useState<string>("#EA580C");
  const [demoBarHeight, setDemoBarHeight] = useState<number>(57);
  const demoBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const barEl = demoBarRef.current;
    if (!barEl) return;

    const updateHeight = () => {
      setDemoBarHeight(barEl.offsetHeight);
    };

    updateHeight();

    const observer = new ResizeObserver(() => {
      updateHeight();
    });
    observer.observe(barEl);

    window.addEventListener("resize", updateHeight);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, []);

  const dynamicBusiness: Business = {
    ...DEMO_BUSINESS,
    template_id: activeTemplate,
    theme_color: activeColor,
  };

  return (
    <div
      style={{ "--demo-bar-height": `${demoBarHeight}px` } as React.CSSProperties}
      className="min-h-screen flex flex-col"
    >
      {/* ====================================================================
          CANLI TEMA ÖNİZLEME VE KONTROL ÇUBUĞU (STICKY DEMO BAR)
         ==================================================================== */}
      <div
        ref={demoBarRef}
        className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-40 shadow-lg"
      >
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 flex flex-col lg:flex-row items-center justify-between gap-2.5 lg:gap-4">
          {/* Sol: Ana Sayfa Dönüş & Canlı Demo Rozeti */}
          <div className="flex items-center justify-between lg:justify-start w-full lg:w-auto gap-3 shrink-0">
            <Link
              href="/"
              aria-label="menuGT Ana Sayfa"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <BrandLogo variant="dark" height={24} className="h-6 w-auto" />
            </Link>

            <div className="flex items-center gap-2 shrink-0">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/20 border border-orange-500/30 text-orange-300 text-[11px] font-bold whitespace-nowrap shrink-0">
                <Sparkles className="w-3 h-3 text-orange-400 shrink-0" />
                <span>Canlı Demo Menü</span>
              </span>

              <Link
                href="/hakkinda"
                className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-orange-300 text-[11px] font-semibold transition-colors whitespace-nowrap"
              >
                Hakkında
              </Link>
            </div>
          </div>

          {/* Orta: 3 Tema Arasında Anlık Geçiş Butonları + Vurgu Rengi */}
          <div className="flex flex-wrap sm:flex-nowrap items-center justify-center gap-2 w-full lg:w-auto shrink-0">
            <div className="grid grid-cols-3 sm:flex items-center bg-slate-800/90 p-1 rounded-xl border border-slate-700/80 w-full sm:w-auto gap-1 shrink-0">
              {THEME_OPTIONS.map((tpl) => {
                const Icon = tpl.icon;
                const isSelected = activeTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setActiveTemplate(tpl.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-lg text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isSelected
                        ? "bg-orange-600 text-white shadow-xs"
                        : "text-slate-300 hover:text-white hover:bg-slate-700/60"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="xl:hidden">{tpl.shortLabel}</span>
                    <span className="hidden xl:inline">{tpl.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Hızlı Renk Seçici */}
            <div
              className="hidden sm:flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1.5 rounded-xl border border-slate-700/80 shrink-0"
              title="Marka Vurgu Rengini Test Et"
            >
              <Palette className="w-3.5 h-3.5 text-slate-400 mr-0.5 shrink-0" />
              {COLOR_SWATCHES.map((swatch) => (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => setActiveColor(swatch.hex)}
                  aria-label={`${swatch.name} rengini seç`}
                  style={{ backgroundColor: swatch.hex }}
                  className={`w-4 h-4 rounded-full transition-transform cursor-pointer shrink-0 ${
                    activeColor === swatch.hex
                      ? "ring-2 ring-white scale-110"
                      : "opacity-75 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Sağ: Bu Menüyü Ücretsiz Oluştur CTA */}
          <div className="w-full lg:w-auto flex justify-end shrink-0">
            <Link
              href="/login?tab=register"
              className="w-full lg:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-orange-600 hover:bg-orange-500 text-white text-xs font-extrabold shadow-sm shadow-orange-600/30 transition-all whitespace-nowrap shrink-0"
            >
              <span>Bu Menüyü Ücretsiz Oluştur</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>

      {/* ====================================================================
          GERÇEK MÜŞTERİ MENÜ DENEYİMİ (PublicMenuClient)
         ==================================================================== */}
      <div className="flex-1">
        <PublicMenuClient
          business={dynamicBusiness}
          categories={DEMO_CATEGORIES}
          products={DEMO_PRODUCTS}
          stickyTopClass="top-[var(--demo-bar-height,57px)]"
        />
      </div>

      {/* ====================================================================
          SADECE CANLI DEMO SAYFASINA ÖZEL ALT GELİŞTİRİCİ & TANITIM ŞERİDİ
         ==================================================================== */}
      <div className="bg-slate-900 border-t border-slate-800 text-slate-300 py-4 px-4 text-center text-xs">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <p className="text-[11px] sm:text-xs text-slate-400">
            Bu sayfa <strong className="text-white">menuGT</strong> canlı
            örnek menüsüdür &bull;{" "}
            <Link
              href="/hakkinda"
              className="text-orange-400 hover:text-orange-300 font-bold underline underline-offset-2 transition-colors"
            >
              Proje Hikayesi &amp; Geliştirici (Mehmet Kaban)
            </Link>
          </p>

          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <Link
              href="/"
              className="text-slate-400 hover:text-white transition-colors"
            >
              Ana Sayfa
            </Link>
            <span className="text-slate-700">&bull;</span>
            <Link
              href="/hakkinda"
              className="text-slate-400 hover:text-white transition-colors"
            >
              Hakkında
            </Link>
            <span className="text-slate-700">&bull;</span>
            <Link
              href="/login?tab=register"
              className="text-orange-400 hover:text-orange-300 font-bold transition-colors"
            >
              Ücretsiz Hesap Aç &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
