"use client";

import { useState, useEffect, useRef } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import { toPng } from "html-to-image";
import { Business } from "@/types/database";
import {
  QrCode,
  Copy,
  Check,
  ExternalLink,
  Download,
  Printer,
  Wifi,
  Sparkles,
  Palette,
  Type,
  FileImage,
  FileCode2,
  Loader2,
  Store,
  AlertCircle,
  LayoutTemplate,
} from "lucide-react";

// Sabit ISO A5 / A6 Dikey Baskı Boyutları (1 : 1.4142 Oranı)
const CARD_WIDTH = 420;
const CARD_HEIGHT = 594;

type CardStyleId = "minimal" | "dark" | "brand";

interface QrCodeTabProps {
  business: Business;
  onSwitchToSettings?: () => void;
}

export default function QrCodeTab({
  business,
  onSwitchToSettings,
}: QrCodeTabProps) {
  const accentColor = business.theme_color || "#EA580C";
  const hasWifi = Boolean(business.wifi_name || business.wifi_password);

  const [origin, setOrigin] = useState<string>("https://menugt.mehmetkaban.tr");
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Masa kartı & QR özelleştirme state'leri
  const [cardStyle, setCardStyle] = useState<CardStyleId>("minimal");
  const [useBrandColorForQr, setUseBrandColorForQr] = useState(false);
  const [ctaText, setCtaText] = useState(
    "Menümüzü görmek için telefonunuzun kamerasını okutun"
  );
  const [showWifiOnCard, setShowWifiOnCard] = useState(hasWifi);
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);
  const [safeLogoSrc, setSafeLogoSrc] = useState<string | null>(
    business.logo_url
  );

  // Dinamik Orantılı Ölçekleme (Scale) State ve Referansları
  const [scale, setScale] = useState<number>(1);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const tableTentRef = useRef<HTMLDivElement | null>(null);
  const hiddenCanvasWrapperRef = useRef<HTMLDivElement | null>(null);
  const hiddenSvgWrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  // Masa kartı PNG indirilirken tarayıcı önbelleği kaynaklı CORS / Tainted Canvas
  // hatasını %100 önlemek için logoyu Base64 Data URL'ye (veya cache-busted URL'ye) dönüştür
  useEffect(() => {
    if (!business.logo_url) {
      setSafeLogoSrc(null);
      return;
    }

    let isCancelled = false;
    const separator = business.logo_url.includes("?") ? "&" : "?";
    const cacheBustedUrl = `${business.logo_url}${separator}cors=${Date.now()}`;

    fetch(cacheBustedUrl, { mode: "cors", cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error("Logo fetch failed");
        return res.blob();
      })
      .then((blob) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (!isCancelled && typeof reader.result === "string") {
            setSafeLogoSrc(reader.result);
          }
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => {
        if (!isCancelled) {
          setSafeLogoSrc(cacheBustedUrl);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [business.logo_url]);

  // Ekran veya kapsayıcı daraldığında kartı bir görsel gibi orantılı küçült (ResizeObserver)
  useEffect(() => {
    const container = stageContainerRef.current;
    if (!container) return;

    const updateScale = () => {
      if (!stageContainerRef.current) return;
      const availableWidth = stageContainerRef.current.clientWidth;
      if (availableWidth <= 0) return;

      const nextScale = Math.min(1, availableWidth / CARD_WIDTH);
      setScale(Number(nextScale.toFixed(4)));
    };

    updateScale();

    const observer = new ResizeObserver(() => {
      updateScale();
    });

    observer.observe(container);
    window.addEventListener("resize", updateScale);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScale);
    };
  }, []);

  const menuUrl = `${origin}/m/${business.slug}`;
  const qrForegroundColor = useBrandColorForQr ? accentColor : "#0F172A";

  const handleCopyMenuUrl = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2200);
    } catch {
      // Fallback
    }
  };

  // 1) Salt QR Kodu Yüksek Çözünürlüklü PNG Olarak İndir
  const handleDownloadStandalonePng = () => {
    const canvas = hiddenCanvasWrapperRef.current?.querySelector("canvas");
    if (!canvas) return;

    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `${business.slug}-qr-kod.png`;
    link.href = dataUrl;
    link.click();
  };

  // 2) Salt QR Kodu Vektörel SVG Olarak İndir
  const handleDownloadStandaloneSvg = () => {
    const svgElement = hiddenSvgWrapperRef.current?.querySelector("svg");
    if (!svgElement) return;

    const serializer = new XMLSerializer();
    let svgString = serializer.serializeToString(svgElement);

    if (
      !svgString.match(/^<svg[^>]+xmlns="http\:\/\/www\.w3\.org\/2000\/svg"/)
    ) {
      svgString = svgString.replace(
        /^<svg/,
        '<svg xmlns="http://www.w3.org/2000/svg"'
      );
    }

    const svgBlob = new Blob([svgString], {
      type: "image/svg+xml;charset=utf-8",
    });
    const svgUrl = URL.createObjectURL(svgBlob);

    const link = document.createElement("a");
    link.download = `${business.slug}-qr-kod.svg`;
    link.href = svgUrl;
    link.click();

    setTimeout(() => URL.revokeObjectURL(svgUrl), 1500);
  };

  // 3) Baskıya Hazır Masa Kartını Tam A5/A6 Boyutunda (420x594 @ 3x = 1260x1782px) PNG Olarak İndir
  const handleDownloadTableTentPng = async () => {
    if (!tableTentRef.current) return;
    setDownloadingCard(true);
    setErrorNotice(null);

    try {
      const dataUrl = await toPng(tableTentRef.current, {
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        pixelRatio: 3,
        cacheBust: true,
        backgroundColor: cardStyle === "dark" ? "#09090B" : "#FAFAFA",
        style: {
          transform: "scale(1)",
          transformOrigin: "top left",
          width: `${CARD_WIDTH}px`,
          height: `${CARD_HEIGHT}px`,
        },
      });

      const link = document.createElement("a");
      link.download = `${business.slug}-masa-karti-${cardStyle}.png`;
      link.href = dataUrl;
      link.click();
    } catch {
      setErrorNotice(
        "Masa kartı görseli oluşturulurken bir sorun oluştu. Doğrudan Yazdır / PDF Kaydet butonunu kullanabilirsiniz."
      );
    } finally {
      setDownloadingCard(false);
    }
  };

  // 4) Masa Kartını Doğrudan Yazdır / PDF Olarak Kaydet
  const handlePrintTableTent = () => {
    window.print();
  };

  const scaledWidth = Math.round(CARD_WIDTH * scale);
  const scaledHeight = Math.round(CARD_HEIGHT * scale);

  // QR Kod Köşe Tarama Kadrajı (Viewfinder Brackets) Yardımcı Bileşeni
  const renderQrWithViewfinder = (qrSize: number) => (
    <div className="relative p-5 rounded-[26px] bg-white shadow-xl shadow-black/8 border border-slate-100 inline-flex items-center justify-center">
      {/* Sol Üst Kadraj Köşesi */}
      <span
        className="absolute top-2.5 left-2.5 w-4 h-4 rounded-tl-lg border-t-[2.5px] border-l-[2.5px]"
        style={{ borderColor: accentColor }}
      />
      {/* Sağ Üst Kadraj Köşesi */}
      <span
        className="absolute top-2.5 right-2.5 w-4 h-4 rounded-tr-lg border-t-[2.5px] border-r-[2.5px]"
        style={{ borderColor: accentColor }}
      />
      {/* Sol Alt Kadraj Köşesi */}
      <span
        className="absolute bottom-2.5 left-2.5 w-4 h-4 rounded-bl-lg border-b-[2.5px] border-l-[2.5px]"
        style={{ borderColor: accentColor }}
      />
      {/* Sağ Alt Kadraj Köşesi */}
      <span
        className="absolute bottom-2.5 right-2.5 w-4 h-4 rounded-br-lg border-b-[2.5px] border-r-[2.5px]"
        style={{ borderColor: accentColor }}
      />

      <QRCodeSVG
        value={menuUrl}
        size={qrSize}
        bgColor="#FFFFFF"
        fgColor={qrForegroundColor}
        level="H"
        marginSize={0}
      />
    </div>
  );

  // Zarif İki Sütunlu / Hap (Pill) Wi-Fi Bilgi Bandı
  const renderWifiPill = (variant: "light" | "dark") => {
    if (!showWifiOnCard || !hasWifi) return null;

    const isDarkVariant = variant === "dark";

    return (
      <div
        className={`w-full max-w-[336px] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 border ${
          isDarkVariant
            ? "bg-white/[0.06] border-white/12 text-zinc-100 backdrop-blur-md"
            : "bg-white border-stone-200/90 text-slate-800 shadow-2xs"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <div
            className="w-7 h-7 rounded-xl flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            <Wifi className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0 text-left">
            <p
              className={`text-[9px] font-bold uppercase tracking-wider leading-none ${
                isDarkVariant ? "text-zinc-400" : "text-slate-400"
              }`}
            >
              Wi-Fi Ağı
            </p>
            <p className="text-xs font-bold truncate mt-0.5">
              {business.wifi_name || "Misafir"}
            </p>
          </div>
        </div>

        {business.wifi_password && (
          <>
            <div
              className={`h-6 w-px shrink-0 ${
                isDarkVariant ? "bg-white/15" : "bg-slate-200"
              }`}
            />
            <div className="min-w-0 text-right max-w-[140px]">
              <p
                className={`text-[9px] font-bold uppercase tracking-wider leading-none ${
                  isDarkVariant ? "text-zinc-400" : "text-slate-400"
                }`}
              >
                Şifre
              </p>
              <p className="text-xs font-mono font-bold truncate mt-0.5">
                {business.wifi_password}
              </p>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Gizli Yüksek Çözünürlüklü Salt QR Kod Üreticileri (1024px PNG & Vektörel SVG için) */}
      <div className="hidden" aria-hidden="true">
        <div ref={hiddenCanvasWrapperRef}>
          <QRCodeCanvas
            value={menuUrl}
            size={1024}
            bgColor="#FFFFFF"
            fgColor={qrForegroundColor}
            level="H"
            marginSize={4}
          />
        </div>
        <div ref={hiddenSvgWrapperRef}>
          <QRCodeSVG
            value={menuUrl}
            size={1024}
            bgColor="#FFFFFF"
            fgColor={qrForegroundColor}
            level="H"
            marginSize={4}
          />
        </div>
      </div>

      {/* Üst Bilgi ve Canlı Menü Bağlantısı Barı (Yazdırma sırasında gizlenir) */}
      <div className="print:hidden bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1 min-w-0">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Canlı Dijital Menü Adresiniz</span>
          </div>
          <p className="text-sm sm:text-base font-mono font-bold text-slate-900 truncate">
            {menuUrl}
          </p>
          <p className="text-xs text-slate-500">
            QR kodunuz bu adrese yönlendirir. Menüde yaptığınız her fiyat veya
            ürün değişikliği QR kodu değiştirmeye gerek kalmadan anında yansır.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopyMenuUrl}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs sm:text-sm font-bold text-slate-800 transition-all cursor-pointer"
          >
            {copiedUrl ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span className="text-emerald-700">Link Kopyalandı!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-orange-600" />
                <span>Linki Kopyala</span>
              </>
            )}
          </button>

          <a
            href={menuUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm font-bold shadow-sm shadow-orange-600/20 transition-all"
          >
            <span>Menüyü Yeni Sekmede Aç</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {errorNotice && (
        <div className="print:hidden p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{errorNotice}</span>
        </div>
      )}

      {/* Ana 2 Sütunlu Alan: Sol Kontroller & Salt QR | Sağ Canlı Masa Kartı Önizleme */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SOL SÜTUN: ÖZELLEŞTİRME & SALT QR İNDİRME (Yazdırırken gizlenir) */}
        <div className="print:hidden lg:col-span-5 space-y-6">
          {/* 1. Masa Kartı Özelleştirme Kutusu */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-5">
            <div className="border-b border-slate-100 pb-3.5">
              <h2 className="text-base font-bold text-slate-900">
                Masa Kartı Tasarımı & Özelleştirme
              </h2>
              <p className="text-xs text-slate-500">
                Mekanınızın konseptine uygun masa kartı stilini seçin
              </p>
            </div>

            {/* 3 Farklı Masa Kartı Stili Seçici */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <LayoutTemplate className="w-3.5 h-3.5 text-orange-600" />
                <span>Kart Tasarım Stili</span>
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setCardStyle("minimal")}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    cardStyle === "minimal"
                      ? "border-orange-600 bg-orange-50/50 ring-1 ring-orange-600"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="w-full h-7 rounded-lg bg-[#FAFAFA] border border-stone-300 mb-2 flex items-center justify-center">
                    <span className="w-3 h-3 rounded-xs border border-stone-400" />
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-tight">
                    Modern Minimal
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Ferah & Zarif
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCardStyle("dark")}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    cardStyle === "dark"
                      ? "border-orange-600 bg-orange-50/50 ring-1 ring-orange-600"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="w-full h-7 rounded-lg bg-zinc-950 border border-zinc-800 mb-2 flex items-center justify-center">
                    <span
                      className="w-3 h-3 rounded-xs"
                      style={{ backgroundColor: accentColor }}
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-tight">
                    Gece & Lüks
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Koyu & Premium
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCardStyle("brand")}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    cardStyle === "brand"
                      ? "border-orange-600 bg-orange-50/50 ring-1 ring-orange-600"
                      : "border-slate-200 bg-white hover:bg-slate-50"
                  }`}
                >
                  <div className="w-full h-7 rounded-lg bg-white border border-slate-200 overflow-hidden mb-2 flex flex-col">
                    <span
                      className="h-3 w-full"
                      style={{ backgroundColor: accentColor }}
                    />
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-tight">
                    Marka Vurgulu
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Renkli Header
                  </p>
                </button>
              </div>
            </div>

            {/* QR Kod Renk Seçimi */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-orange-600" />
                <span>QR Kod Rengi</span>
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setUseBrandColorForQr(false)}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
                    !useBrandColorForQr
                      ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-slate-900 border border-white/40 shrink-0" />
                  <span>Klasik Siyah</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUseBrandColorForQr(true)}
                  className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2.5 transition-all cursor-pointer ${
                    useBrandColorForQr
                      ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: accentColor }}
                  />
                  <span>Marka Rengi</span>
                </button>
              </div>
            </div>

            {/* Çağrı Metni (Call-to-Action) */}
            <div className="space-y-1.5">
              <label
                htmlFor="ctaText"
                className="block text-xs font-bold text-slate-700 flex items-center gap-1.5"
              >
                <Type className="w-3.5 h-3.5 text-orange-600" />
                <span>Masa Kartı Alt Çağrı Metni</span>
              </label>
              <input
                id="ctaText"
                type="text"
                maxLength={80}
                value={ctaText}
                onChange={(e) => setCtaText(e.target.value)}
                placeholder="Menümüzü görmek için telefonunuzun kamerasını okutun"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
              />
            </div>

            {/* Wi-Fi Bilgisi Göster / Gizle Şalteri */}
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Wifi className="w-3.5 h-3.5 text-orange-600" />
                    <span>Masa Kartında Wi-Fi Bandını Göster</span>
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {hasWifi
                      ? "Alt kısımda zarif Wi-Fi Ağı | Şifre bandı yer alır"
                      : "Wi-Fi ağ adı veya şifresi henüz girilmemiş"}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={!hasWifi}
                  onClick={() => setShowWifiOnCard(!showWifiOnCard)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                    showWifiOnCard && hasWifi
                      ? "bg-emerald-500 justify-end"
                      : "bg-slate-300 justify-start"
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {!hasWifi && onSwitchToSettings && (
                <button
                  type="button"
                  onClick={onSwitchToSettings}
                  className="text-xs font-semibold text-orange-600 hover:underline cursor-pointer"
                >
                  + İşletme Ayarları sekmesinden Wi-Fi şifresi ekle
                </button>
              )}
            </div>
          </div>

          {/* 2. Salt QR Kod İndirme Kutusu (Tabela & Broşürler İçin) */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Sadece QR Kodu İndir (Salt QR)
                </h3>
                <p className="text-xs text-slate-500">
                  Kendi broşür, magnet veya tabela tasarımlarınızda kullanmak
                  için
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadStandalonePng}
                className="py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <FileImage className="w-4 h-4 text-orange-600" />
                <span>PNG İndir (1024px)</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadStandaloneSvg}
                className="py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <FileCode2 className="w-4 h-4 text-orange-600" />
                <span>Vektörel SVG İndir</span>
              </button>
            </div>
          </div>
        </div>

        {/* SAĞ SÜTUN: BASKIYA HAZIR MASA KARTI ÖNİZLEME VE İNDİRME */}
        <div className="lg:col-span-7 bg-white print:bg-transparent rounded-3xl border border-slate-200/80 print:border-0 shadow-xs print:shadow-none p-4 sm:p-7 print:p-0 space-y-5">
          {/* Üst Başlık ve İndirme / Yazdırma Butonları */}
          <div className="print:hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Baskıya Hazır Masa Kartı (A5 / A6)
              </h2>
              <p className="text-xs text-slate-500">
                Sabit A5/A6 baskı oranında (420×594) dergi kalitesinde çıktı
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={downloadingCard}
                onClick={handleDownloadTableTentPng}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300 text-white text-xs font-bold shadow-sm shadow-orange-600/20 transition-all cursor-pointer"
              >
                {downloadingCard ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Hazırlanıyor...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Masa Kartını İndir (PNG)</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handlePrintTableTent}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4 text-orange-600" />
                <span>Doğrudan Yazdır / PDF</span>
              </button>
            </div>
          </div>

          {/* ==================================================================
              DİNAMİK ORANTILI ÖLÇEKLEME SAHNESİ (RESPONSIVE SCALE WRAPPER)
              Mobilde bile kartı sıkıştırmaz, fotoğraf/tuval gibi bütün olarak küçültür.
             ================================================================== */}
          <div
            ref={stageContainerRef}
            className="w-full flex justify-center items-start py-2 print:py-0 overflow-hidden"
          >
            {/* Ölçeklenmiş Dış Kutu: transform: scale() sonrası oluşan alt boşluğu sıfırlar */}
            <div
              id="table-tent-scale-stage"
              style={{
                width: `${scaledWidth}px`,
                height: `${scaledHeight}px`,
              }}
              className="relative shrink-0"
            >
              {/* Transform Uygulanan Ara Katman */}
              <div
                id="table-tent-scale-wrapper"
                style={{
                  width: `${CARD_WIDTH}px`,
                  height: `${CARD_HEIGHT}px`,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                {/* ============================================================
                    SABİT A5/A6 BOYUTLU ASIL MASA KARTI (420px x 594px)
                   ============================================================ */}
                <div
                  ref={tableTentRef}
                  id="printable-table-tent"
                  style={{
                    width: `${CARD_WIDTH}px`,
                    height: `${CARD_HEIGHT}px`,
                  }}
                  className={`w-[420px] h-[594px] shrink-0 rounded-[28px] shadow-2xl print:shadow-none overflow-hidden relative select-none ${
                    cardStyle === "dark"
                      ? "bg-[#09090B] text-white border border-zinc-800"
                      : cardStyle === "brand"
                      ? "bg-[#FAFAFA] text-slate-900 border border-slate-200/90"
                      : "bg-[#FAFAFA] text-slate-900 border border-stone-200/90"
                  }`}
                >
                  {/* ==========================================================
                      STİL 1: MODERN MİNİMAL (Açık / Krem Mimari Çerçeveli)
                     ========================================================== */}
                  {cardStyle === "minimal" && (
                    <>
                      {/* Zarif İç Mimari Çerçeve */}
                      <div className="absolute inset-3.5 rounded-[20px] border border-stone-200/90 pointer-events-none" />

                      <div className="relative z-10 h-full px-9 pt-10 pb-6 flex flex-col items-center justify-between text-center">
                        {/* ÜST GRUP: Logo ve Tipografik İşletme Adı */}
                        <div className="flex flex-col items-center space-y-2.5 max-w-[330px]">
                          {safeLogoSrc ? (
                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white shadow-sm border border-stone-200/80 flex items-center justify-center shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={safeLogoSrc}
                                alt={business.business_name}
                                crossOrigin="anonymous"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shadow-sm shrink-0"
                              style={{ backgroundColor: accentColor }}
                            >
                              {business.business_name ? (
                                business.business_name.charAt(0).toUpperCase()
                              ) : (
                                <Store className="w-6 h-6" />
                              )}
                            </div>
                          )}

                          <div className="space-y-1">
                            <p
                              className="text-[10px] font-extrabold uppercase tracking-[0.25em]"
                              style={{ color: accentColor }}
                            >
                              MENÜ
                            </p>
                            <h3 className="text-[24px] font-extrabold text-slate-900 tracking-tight leading-tight line-clamp-2">
                              {business.business_name}
                            </h3>
                          </div>
                        </div>

                        {/* ORTA GRUP: Köşe Kadrajlı QR Kod ve Zarif Çağrı Metni */}
                        <div className="flex flex-col items-center space-y-3.5">
                          {renderQrWithViewfinder(176)}

                          <p className="text-[12.5px] font-semibold text-slate-600 leading-relaxed max-w-[250px] line-clamp-2">
                            {ctaText ||
                              "Menümüzü görmek için telefonunuzun kamerasını okutun"}
                          </p>
                        </div>

                        {/* ALT GRUP: İnce Wi-Fi Bandı ve Zarif İmza */}
                        <div className="w-full flex flex-col items-center space-y-3">
                          {renderWifiPill("light")}

                          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-stone-400 tracking-wide">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: accentColor }}
                            />
                            <span>
                              <strong className="font-bold text-stone-600">
                                menuGT
                              </strong>{" "}
                              ile oluşturuldu
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* ==========================================================
                      STİL 2: GECE & LÜKS (Koyu Tema & Ambiyans Işıması)
                     ========================================================== */}
                  {cardStyle === "dark" && (
                    <>
                      {/* Arka Plan Marka Rengi Ambiyans Işıması (Glow) */}
                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: `radial-gradient(circle at 50% 42%, ${accentColor}2E 0%, transparent 66%)`,
                        }}
                      />
                      {/* İnce Lüks İç Çerçeve */}
                      <div className="absolute inset-3.5 rounded-[20px] border border-white/10 pointer-events-none" />

                      <div className="relative z-10 h-full px-9 pt-10 pb-6 flex flex-col items-center justify-between text-center">
                        {/* ÜST GRUP */}
                        <div className="flex flex-col items-center space-y-2.5 max-w-[330px]">
                          {safeLogoSrc ? (
                            <div className="w-16 h-16 rounded-2xl overflow-hidden bg-zinc-900 shadow-md border border-white/15 flex items-center justify-center shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={safeLogoSrc}
                                alt={business.business_name}
                                crossOrigin="anonymous"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div
                              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white font-extrabold text-xl shadow-md shrink-0"
                              style={{ backgroundColor: accentColor }}
                            >
                              {business.business_name ? (
                                business.business_name.charAt(0).toUpperCase()
                              ) : (
                                <Store className="w-6 h-6" />
                              )}
                            </div>
                          )}

                          <div className="space-y-1">
                            <p
                              className="text-[10px] font-extrabold uppercase tracking-[0.25em]"
                              style={{ color: accentColor }}
                            >
                              DİJİTAL MENÜ
                            </p>
                            <h3 className="text-[24px] font-extrabold text-white tracking-tight leading-tight line-clamp-2">
                              {business.business_name}
                            </h3>
                          </div>
                        </div>

                        {/* ORTA GRUP */}
                        <div className="flex flex-col items-center space-y-3.5">
                          {renderQrWithViewfinder(176)}

                          <p className="text-[12.5px] font-medium text-zinc-300 leading-relaxed max-w-[250px] line-clamp-2">
                            {ctaText ||
                              "Menümüzü görmek için telefonunuzun kamerasını okutun"}
                          </p>
                        </div>

                        {/* ALT GRUP */}
                        <div className="w-full flex flex-col items-center space-y-3">
                          {renderWifiPill("dark")}

                          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-zinc-500 tracking-wide">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: accentColor }}
                            />
                            <span>
                              <strong className="font-bold text-zinc-300">
                                menuGT
                              </strong>{" "}
                              ile oluşturuldu
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  {/* ==========================================================
                      STİL 3: MARKA VURGULU (Renkli Üst %38 Header & Overlapping QR)
                     ========================================================== */}
                  {cardStyle === "brand" && (
                    <div className="h-full flex flex-col justify-between relative">
                      {/* Üst %38 Marka Rengi Alanı (226px) */}
                      <div
                        className="h-[226px] w-full px-8 pt-8 pb-14 flex flex-col items-center justify-start text-center text-white relative overflow-hidden shrink-0"
                        style={{ backgroundColor: accentColor }}
                      >
                        {/* Zarif Dekoratif Işık Halkası */}
                        <div
                          className="absolute -top-20 -right-20 w-52 h-52 rounded-full pointer-events-none"
                          style={{
                            background:
                              "radial-gradient(circle, rgba(255,255,255,0.18) 0%, transparent 70%)",
                          }}
                        />

                        <div className="relative z-10 flex flex-col items-center space-y-2 max-w-[340px]">
                          {safeLogoSrc ? (
                            <div className="w-15 h-15 rounded-2xl overflow-hidden bg-white shadow-md border-2 border-white/80 flex items-center justify-center shrink-0">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={safeLogoSrc}
                                alt={business.business_name}
                                crossOrigin="anonymous"
                                className="w-full h-full object-cover"
                              />
                            </div>
                          ) : (
                            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-xs border border-white/30 flex items-center justify-center text-white font-extrabold text-xl shrink-0">
                              {business.business_name ? (
                                business.business_name.charAt(0).toUpperCase()
                              ) : (
                                <Store className="w-6 h-6" />
                              )}
                            </div>
                          )}

                          <div className="space-y-0.5">
                            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/80">
                              HOŞ GELDİNİZ
                            </p>
                            <h3 className="text-[23px] font-extrabold text-white tracking-tight leading-tight line-clamp-2">
                              {business.business_name}
                            </h3>
                          </div>
                        </div>
                      </div>

                      {/* Kesişim Çizgisine Binen (Overlapping) Orta QR Grubu ve Alt Grup */}
                      <div className="flex-1 px-8 pb-6 flex flex-col items-center justify-between text-center -mt-16 relative z-10">
                        <div className="flex flex-col items-center space-y-3.5">
                          {renderQrWithViewfinder(176)}

                          <p className="text-[12.5px] font-semibold text-slate-600 leading-relaxed max-w-[250px] line-clamp-2">
                            {ctaText ||
                              "Menümüzü görmek için telefonunuzun kamerasını okutun"}
                          </p>
                        </div>

                        <div className="w-full flex flex-col items-center space-y-3">
                          {renderWifiPill("light")}

                          <div className="inline-flex items-center gap-1.5 text-[10px] font-medium text-slate-400 tracking-wide">
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: accentColor }}
                            />
                            <span>
                              <strong className="font-bold text-slate-600">
                                menuGT
                              </strong>{" "}
                              ile oluşturuldu
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
