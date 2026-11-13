"use client";

import { useState, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import {
  compressImageToWebP,
  uploadCompressedFile,
  deleteStorageImages,
} from "@/utils/imageCompression";
import { Business, TemplateId } from "@/types/database";
import {
  Store,
  Upload,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Palette,
  Wifi,
  Clock,
  AtSign,
  Coins,
  AlignLeft,
  LayoutGrid,
  Moon,
  Sparkles,
  Trash2,
  Save,
} from "lucide-react";

interface BusinessSettingsTabProps {
  business: Business;
  onBusinessUpdate: (updated: Business) => void;
}

const TEMPLATE_CARDS: {
  id: TemplateId;
  code: string;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  previewClass: string;
}[] = [
  {
    id: "minimal",
    code: "minimal",
    title: "Minimalist Kafe",
    description:
      "Noktalı fiyat hizalamalı, sade ve çok hızlı okunan klasik liste menü.",
    icon: AlignLeft,
    previewClass: "bg-stone-50 border-stone-200 text-stone-800",
  },
  {
    id: "visual_grid",
    code: "visual",
    title: "Görsel Restoran",
    description:
      "Yemek ve ürün fotoğraflarının ön planda olduğu modern kart görünümü.",
    icon: LayoutGrid,
    previewClass: "bg-orange-50/70 border-orange-200 text-orange-900",
  },
  {
    id: "dark_pub",
    code: "dark",
    title: "Gece / Pub",
    description:
      "Koyu arka plan (Dark Mode), neon ve altın sarısı vurgulu şık tasarım.",
    icon: Moon,
    previewClass: "bg-slate-900 border-slate-800 text-amber-400",
  },
];

const POPULAR_COLORS = [
  { name: "Esnaf Turuncusu", hex: "#EA580C" },
  { name: "İştah Kırmızısı", hex: "#DC2626" },
  { name: "Zümrüt Yeşili", hex: "#059669" },
  { name: "Kahve Tonu", hex: "#78350F" },
  { name: "Okyanus Mavisi", hex: "#2563EB" },
  { name: " Kraliyet Moru", hex: "#7C3AED" },
  { name: "Altın Sarısı", hex: "#D97706" },
  { name: "Koyu Antrasit", hex: "#0F172A" },
];

const CURRENCY_OPTIONS = [
  { symbol: "₺", label: "Türk Lirası (₺)" },
  { symbol: "$", label: "Amerikan Doları ($)" },
  { symbol: "€", label: "Euro (€)" },
  { symbol: "£", label: "İngiliz Sterlini (£)" },
];

export default function BusinessSettingsTab({
  business,
  onBusinessUpdate,
}: BusinessSettingsTabProps) {
  const supabase = createClient();
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [businessName, setBusinessName] = useState(business.business_name);
  const [logoUrl, setLogoUrl] = useState<string | null>(business.logo_url);
  const [pendingLogoFile, setPendingLogoFile] = useState<File | null>(null);
  const [templateId, setTemplateId] = useState<TemplateId>(
    business.template_id
  );
  const [themeColor, setThemeColor] = useState(
    business.theme_color || "#EA580C"
  );
  const [currency, setCurrency] = useState(business.currency || "₺");
  const [wifiName, setWifiName] = useState(business.wifi_name ?? "");
  const [wifiPassword, setWifiPassword] = useState(
    business.wifi_password ?? ""
  );
  const [instagramUsername, setInstagramUsername] = useState(
    business.instagram_username ?? ""
  );
  const [workingHours, setWorkingHours] = useState(
    business.working_hours ?? ""
  );

  const [logoUploading, setLogoUploading] = useState(false);
  const [logoCompressionInfo, setLogoCompressionInfo] = useState<string | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const revokeLogoBlobIfNeeded = (url: string | null) => {
    if (url && url.startsWith("blob:")) {
      URL.revokeObjectURL(url);
    }
  };

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLogoUploading(true);
    setLogoCompressionInfo(null);
    setFeedback(null);

    try {
      // Sadece tarayıcıda WebP formatına sıkıştır ve yerel önizleme göster.
      // Storage'a yükleme işlemi "Ayarları Kaydet" butonuna basıldığında yapılır.
      const result = await compressImageToWebP(file);
      revokeLogoBlobIfNeeded(logoUrl);
      const localPreviewUrl = URL.createObjectURL(result.file);

      setPendingLogoFile(result.file);
      setLogoUrl(localPreviewUrl);
      setLogoCompressionInfo(
        `Logo WebP olarak hazırlandı (${result.originalSizeKB} KB → ${result.compressedSizeKB} KB)`
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Logo işlenirken hata oluştu.";
      setFeedback({ type: "error", text: msg });
    } finally {
      setLogoUploading(false);
      if (logoInputRef.current) {
        logoInputRef.current.value = "";
      }
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const trimmedName = businessName.trim();
    if (!trimmedName) {
      setFeedback({
        type: "error",
        text: "İşletme adı boş bırakılamaz.",
      });
      return;
    }

    // Instagram kullanıcı adını temizle (@ işaretini veya tam linki sadeleştir veya koru)
    const cleanedInstagram = instagramUsername
      .trim()
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
      .replace(/^@/, "")
      .replace(/\/$/, "");

    setSaving(true);

    let finalLogoUrl = logoUrl;
    const previousSavedLogoUrl = business.logo_url;

    try {
      if (pendingLogoFile) {
        finalLogoUrl = await uploadCompressedFile(
          pendingLogoFile,
          business.id,
          "logos"
        );
      }
    } catch (err) {
      setSaving(false);
      const msg =
        err instanceof Error ? err.message : "Logo yüklenirken hata oluştu.";
      setFeedback({ type: "error", text: msg });
      return;
    }

    const { data, error } = await supabase
      .from("businesses")
      .update({
        business_name: trimmedName,
        logo_url: finalLogoUrl,
        template_id: templateId,
        theme_color: themeColor,
        currency,
        wifi_name: wifiName.trim() || null,
        wifi_password: wifiPassword.trim() || null,
        instagram_username: cleanedInstagram || null,
        working_hours: workingHours.trim() || null,
      })
      .eq("id", business.id)
      .select("*")
      .single();

    setSaving(false);

    if (error || !data) {
      if (pendingLogoFile && finalLogoUrl) {
        await deleteStorageImages([finalLogoUrl]);
      }
      setFeedback({
        type: "error",
        text: `Ayarlar kaydedilirken hata oluştu: ${error?.message}`,
      });
      return;
    }

    // Eski logo değiştirildiyse veya kaldırıldıysa eski dosyayı Storage'dan sil
    if (previousSavedLogoUrl && previousSavedLogoUrl !== finalLogoUrl) {
      await deleteStorageImages([previousSavedLogoUrl]);
    }

    revokeLogoBlobIfNeeded(logoUrl);
    setPendingLogoFile(null);
    setLogoUrl(finalLogoUrl);
    onBusinessUpdate(data as Business);
    setInstagramUsername(cleanedInstagram);
    setFeedback({
      type: "success",
      text: "İşletme ve tasarım ayarlarınız başarıyla kaydedildi!",
    });
  };

  return (
    <form onSubmit={handleSaveSettings} className="space-y-6">
      {feedback && (
        <div
          className={`p-4 rounded-2xl border flex items-center gap-3 text-sm ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-900"
              : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          )}
          <span className="font-medium">{feedback.text}</span>
        </div>
      )}

      {/* 1. TEMEL İŞLETME KİMLİĞİ & LOGO */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-7 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 rounded-xl bg-orange-100 text-orange-600">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              İşletme Kimliği ve Logo
            </h2>
            <p className="text-xs text-slate-500">
              Menünüzün üst kısmında yer alacak işletme adı, logo ve para birimi
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Logo Yükleme Alanı */}
          <div className="md:col-span-5 space-y-2.5">
            <label className="block text-xs font-bold text-slate-700">
              İşletme Logosu
            </label>
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={businessName}
                    crossOrigin="anonymous"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Store className="w-8 h-8 text-slate-300" />
                )}
              </div>

              <div className="space-y-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={logoUploading}
                    onClick={() => logoInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-800 transition-all cursor-pointer disabled:opacity-60"
                  >
                    {logoUploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
                        <span>Sıkıştırılıyor...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 text-orange-600" />
                        <span>{logoUrl ? "Logoyu Değiştir" : "Logo Yükle"}</span>
                      </>
                    )}
                  </button>

                  {logoUrl && !logoUploading && (
                    <button
                      type="button"
                      onClick={() => {
                        revokeLogoBlobIfNeeded(logoUrl);
                        setPendingLogoFile(null);
                        setLogoUrl(null);
                        setLogoCompressionInfo(null);
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Kaldır</span>
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Otomatik WebP dönüşümü (Maks. 400KB).
                </p>
              </div>
            </div>

            {logoCompressionInfo && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{logoCompressionInfo}</span>
              </div>
            )}
          </div>

          {/* İşletme Adı ve Para Birimi */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                İşletme Adı <span className="text-orange-600">*</span>
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Coins className="w-3.5 h-3.5 text-orange-600" />
                <span>Para Birimi</span>
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.symbol} value={opt.symbol}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Sabit Menü Linkiniz (Slug)
              </label>
              <input
                type="text"
                disabled
                value={`/m/${business.slug}`}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-100 text-sm font-mono text-slate-500 cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 2. TASARIM ŞABLONU VE VURGU RENGİ */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-7 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 rounded-xl bg-orange-100 text-orange-600">
            <Palette className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Menü Şablonu ve Vurgu Rengi
            </h2>
            <p className="text-xs text-slate-500">
              Müşterilerinizin QR kodu okuttuğunda göreceği tasarım düzenini
              seçin
            </p>
          </div>
        </div>

        {/* 3 Şablon Kartı */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {TEMPLATE_CARDS.map((tpl) => {
            const Icon = tpl.icon;
            const isSelected = templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplateId(tpl.id)}
                className={`text-left p-4 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                  isSelected
                    ? "border-orange-600 bg-orange-50/40 shadow-xs"
                    : "border-slate-200 hover:border-slate-300 bg-white"
                }`}
              >
                <div className="space-y-3">
                  <div
                    className={`h-20 rounded-xl border p-3 flex flex-col justify-between ${tpl.previewClass}`}
                  >
                    <div className="flex items-center justify-between">
                      <Icon className="w-4 h-4" />
                      <span className="text-[10px] font-mono uppercase opacity-75">
                        {tpl.code}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <div
                        className="h-2 w-2/3 rounded-full"
                        style={{ backgroundColor: themeColor }}
                      />
                      <div className="h-1.5 w-1/2 rounded-full bg-current opacity-25" />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="font-bold text-sm text-slate-900">
                        {tpl.title}
                      </h3>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-orange-600 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Vurgu Rengi Seçici */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700">
            Marka Vurgu Rengi (Kategori Barı, Fiyatlar ve Butonlar)
          </label>

          <div className="flex flex-wrap items-center gap-2.5">
            {POPULAR_COLORS.map((c) => {
              const active =
                themeColor.toUpperCase() === c.hex.toUpperCase();
              return (
                <button
                  key={c.hex}
                  type="button"
                  onClick={() => setThemeColor(c.hex)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? "border-slate-900 bg-slate-900 text-white shadow-xs"
                      : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </button>
              );
            })}

            {/* Özel Renk Seçici */}
            <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-mono font-semibold text-slate-800 cursor-pointer">
              <input
                type="color"
                value={themeColor}
                onChange={(e) => setThemeColor(e.target.value)}
                className="w-5 h-5 rounded border-0 cursor-pointer bg-transparent"
              />
              <span>Özel: {themeColor.toUpperCase()}</span>
            </label>
          </div>
        </div>
      </div>

      {/* 3. EKSTRA İŞLETME BİLGİLERİ (WI-FI, INSTAGRAM, ÇALIŞMA SAATLERİ) */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-7 space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div className="p-2.5 rounded-xl bg-orange-100 text-orange-600">
            <Wifi className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Wi-Fi, Instagram ve Çalışma Saatleri
            </h2>
            <p className="text-xs text-slate-500">
              Müşterilerinizin menü üstünde tek tıkla kopyalayabileceği pratik
              bilgiler (Opsiyonel)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-orange-600" />
              <span>Wi-Fi Ağ Adı (SSID)</span>
            </label>
            <input
              type="text"
              maxLength={60}
              value={wifiName}
              onChange={(e) => setWifiName(e.target.value)}
              placeholder="Örn: YumruCafe_Misafir"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5 text-orange-600" />
              <span>Wi-Fi Şifresi</span>
            </label>
            <input
              type="text"
              maxLength={60}
              value={wifiPassword}
              onChange={(e) => setWifiPassword(e.target.value)}
              placeholder="Örn: afiyetolsun2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <AtSign className="w-3.5 h-3.5 text-orange-600" />
              <span>Instagram Kullanıcı Adı veya Linki</span>
            </label>
            <input
              type="text"
              maxLength={100}
              value={instagramUsername}
              onChange={(e) => setInstagramUsername(e.target.value)}
              placeholder="Örn: yumrucafe veya instagram.com/yumrucafe"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-orange-600" />
              <span>Çalışma Saatleri</span>
            </label>
            <input
              type="text"
              maxLength={80}
              value={workingHours}
              onChange={(e) => setWorkingHours(e.target.value)}
              placeholder="Örn: Her gün 08:00 - 23:30"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600"
            />
          </div>
        </div>
      </div>

      {/* Kaydet Butonu */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving || logoUploading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-orange-600 hover:bg-orange-700 disabled:bg-orange-300 text-white font-bold text-sm shadow-md shadow-orange-600/20 transition-all cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Ayarlar Kaydediliyor...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>İşletme ve Tasarım Ayarlarını Kaydet</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
