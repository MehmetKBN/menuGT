"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { generateSlug, generateSlugCandidates } from "@/utils/slugify";
import BrandLogo from "@/components/BrandLogo";
import {
  Store,
  Link2,
  CheckCircle2,
  XCircle,
  Loader2,
  Sparkles,
  AlignLeft,
  LayoutGrid,
  Moon,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

type TemplateId = "minimal" | "visual_grid" | "dark_pub";

type SlugCheckStatus = "idle" | "checking" | "available" | "taken" | "invalid";

interface TemplateOption {
  id: TemplateId;
  codeLabel: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  previewStyle: string;
}

const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: "minimal",
    codeLabel: "minimal",
    title: "Minimalist Kafe",
    subtitle:
      "Noktalı fiyat hizalamalı, tipografi odaklı, çok hızlı okunan klasik liste görünümü.",
    icon: AlignLeft,
    previewStyle: "bg-stone-50 border-stone-200 text-stone-800",
  },
  {
    id: "visual_grid",
    codeLabel: "visual",
    title: "Görsel Restoran",
    subtitle:
      "Yemek ve ürün fotoğraflarının ön planda olduğu, iştah açıcı modern kart görünümü.",
    icon: LayoutGrid,
    previewStyle: "bg-orange-50/60 border-orange-200 text-orange-900",
  },
  {
    id: "dark_pub",
    codeLabel: "dark",
    title: "Gece / Pub",
    subtitle:
      "Koyu arka plan (Dark Mode), altın sarısı ve neon vurgulu şık akşam menüsü.",
    icon: Moon,
    previewStyle: "bg-slate-900 border-slate-800 text-amber-400",
  },
];

export default function OnboardingWizard({
  userId,
  userEmail,
}: {
  userId: string;
  userEmail?: string;
}) {
  const supabase = useMemo(() => createClient(), []);

  const [businessName, setBusinessName] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManuallyEdited, setIsSlugManuallyEdited] = useState(false);
  const [selectedTemplate, setSelectedTemplate] =
    useState<TemplateId>("minimal");

  const [slugStatus, setSlugStatus] = useState<SlugCheckStatus>("idle");
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // İşletme adı değiştikçe (eğer kullanıcı slug'ı elle değiştirmediyse) otomatik slug üret
  const handleBusinessNameChange = (value: string) => {
    setBusinessName(value);
    if (!isSlugManuallyEdited) {
      const autoSlug = generateSlug(value);
      setSlug(autoSlug);
    }
  };

  // Kullanıcı slug kutusunu doğrudan düzenlerse
  const handleSlugInputChange = (value: string) => {
    setIsSlugManuallyEdited(true);
    const cleaned = generateSlug(value);
    setSlug(cleaned);
  };

  // Alternatif öneriye tıklandığında
  const handleSelectSuggestion = (suggestedSlug: string) => {
    setIsSlugManuallyEdited(true);
    setSlug(suggestedSlug);
  };

  // Canlı (Debounced - 450ms) Slug Müsaitlik Kontrolü
  useEffect(() => {
    setFormError(null);

    if (!slug || slug.length < 2) {
      setSlugStatus(slug.length === 1 ? "invalid" : "idle");
      setSuggestions([]);
      return;
    }

    setSlugStatus("checking");

    const timer = setTimeout(async () => {
      try {
        const { data: existing, error } = await supabase
          .from("businesses")
          .select("slug")
          .eq("slug", slug)
          .maybeSingle();

        if (error) {
          setSlugStatus("idle");
          return;
        }

        if (!existing) {
          setSlugStatus("available");
          setSuggestions([]);
        } else {
          setSlugStatus("taken");

          // Aday alternatifleri oluştur ve veritabanında hangilerinin boş olduğunu kontrol et
          const candidates = generateSlugCandidates(slug);
          const { data: takenCandidates } = await supabase
            .from("businesses")
            .select("slug")
            .in("slug", candidates);

          const takenSet = new Set(
            (takenCandidates ?? []).map((item) => item.slug)
          );
          const availableSuggestions = candidates
            .filter((candidate) => !takenSet.has(candidate))
            .slice(0, 3);

          setSuggestions(
            availableSuggestions.length > 0
              ? availableSuggestions
              : [
                  `${slug}-merkez`,
                  `${slug}-${Math.floor(10 + Math.random() * 89)}`,
                  `${slug}-tr`,
                ]
          );
        }
      } catch {
        setSlugStatus("idle");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [slug, supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = businessName.trim();
    const cleanSlug = generateSlug(slug);

    if (!trimmedName) {
      setFormError("Lütfen işletmenizin adını girin.");
      return;
    }

    if (!cleanSlug || cleanSlug.length < 2) {
      setFormError("Menü linki en az 2 karakter olmalıdır.");
      return;
    }

    if (slugStatus === "taken") {
      setFormError(
        "Seçtiğiniz menü linki başka bir işletme tarafından kullanılıyor. Lütfen önerilen alternatiflerden birini seçin."
      );
      return;
    }

    setSubmitting(true);

    try {
      const { error } = await supabase.from("businesses").insert({
        user_id: userId,
        business_name: trimmedName,
        slug: cleanSlug,
        template_id: selectedTemplate,
      });

      if (error) {
        if (error.code === "23505") {
          if (error.message?.includes("user_id")) {
            // Kullanıcının zaten işletmesi varsa doğrudan panele yönlendir
            window.location.href = "/dashboard";
            return;
          }
          setSlugStatus("taken");
          setFormError(
            "Bu menü linki az önce alındı. Lütfen alternatif bir link seçin."
          );
        } else {
          setFormError(
            `İşletme kaydedilirken bir hata oluştu: ${error.message}`
          );
        }
        setSubmitting(false);
        return;
      }

      window.location.href = "/dashboard";
    } catch {
      setFormError("Beklenmeyen bir bağlantı hatası oluştu. Lütfen tekrar deneyin.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/70 via-white to-slate-50 py-10 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Üst Başlık */}
        <div className="text-center space-y-2.5">
          <div>
            <Link
              href="/"
              aria-label="menuGT Ana Sayfa"
              className="inline-block mx-auto mb-2"
            >
              <BrandLogo
                variant="light"
                height={38}
                className="h-9 sm:h-10 w-auto mx-auto"
              />
            </Link>
          </div>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-orange-100 text-orange-800 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-orange-600" />
            Hızlı Kurulum Sihirbazı
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            İşletmenizi 1 Dakikada Hazırlayalım
          </h1>
          <p className="text-sm text-slate-600 max-w-lg mx-auto">
            {userEmail ? `${userEmail} hesabınız için ` : ""}
            işletme adınızı, müşterilerinizin gireceği menü linkini ve başlangıç
            tasarımınızı seçin.
          </p>
        </div>

        {/* Kurulum Formu Kartı */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-6 sm:p-8 space-y-7"
        >
          {formError && (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* 1. İşletme Adı */}
          <div className="space-y-2">
            <label
              htmlFor="businessName"
              className="block text-sm font-bold text-slate-800"
            >
              1. İşletme Adı <span className="text-orange-600">*</span>
            </label>
            <p className="text-xs text-slate-500">
              Menünüzün en üstünde müşterilerinize görünecek tabela adınız.
            </p>
            <div className="relative">
              <Store className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="businessName"
                type="text"
                required
                maxLength={80}
                value={businessName}
                onChange={(e) => handleBusinessNameChange(e.target.value)}
                placeholder="Örn: Yumru Cafe & Bistro"
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 transition-all"
              />
            </div>
          </div>

          {/* 2. Benzersiz Menü Linki (Slug) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label
                htmlFor="slug"
                className="block text-sm font-bold text-slate-800"
              >
                2. Menü Linki / Uzantısı <span className="text-orange-600">*</span>
              </label>
              {isSlugManuallyEdited && businessName && (
                <button
                  type="button"
                  onClick={() => {
                    setIsSlugManuallyEdited(false);
                    setSlug(generateSlug(businessName));
                  }}
                  className="text-xs text-orange-600 hover:underline font-medium cursor-pointer"
                >
                  Otomatik sıfırla
                </button>
              )}
            </div>
            <p className="text-xs text-slate-500">
              QR kodunuz okutulduğunda açılacak benzersiz adresiniz. Türkçe
              karakterler otomatik dönüştürülür.
            </p>

            <div className="flex items-stretch rounded-xl border border-slate-200 overflow-hidden focus-within:ring-2 focus-within:ring-orange-500/20 focus-within:border-orange-600 transition-all">
              <div className="bg-slate-100 px-3.5 flex items-center gap-1.5 border-r border-slate-200 text-xs sm:text-sm font-mono text-slate-500 select-none shrink-0">
                <Link2 className="w-4 h-4 text-slate-400 hidden sm:inline" />
                <span>menugt.mehmetkaban.tr/m/</span>
              </div>
              <input
                id="slug"
                type="text"
                required
                maxLength={60}
                value={slug}
                onChange={(e) => handleSlugInputChange(e.target.value)}
                placeholder="yumru-cafe"
                className="w-full px-3.5 py-3 text-sm font-mono font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none"
              />
              <div className="pr-3.5 flex items-center">
                {slugStatus === "checking" && (
                  <Loader2 className="w-5 h-5 text-orange-600 animate-spin" />
                )}
                {slugStatus === "available" && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                )}
                {slugStatus === "taken" && (
                  <XCircle className="w-5 h-5 text-red-600" />
                )}
              </div>
            </div>

            {/* Canlı Durum Göstergesi ve Alternatif Öneriler */}
            {slugStatus === "checking" && (
              <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-orange-600" />
                <span>Link müsaitliği kontrol ediliyor...</span>
              </p>
            )}

            {slugStatus === "invalid" && (
              <p className="text-xs text-amber-700 pt-1">
                Menü uzantısı en az 2 karakter olmalıdır.
              </p>
            )}

            {slugStatus === "available" && slug && (
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong className="font-mono">
                    menugt.mehmetkaban.tr/m/{slug}
                  </strong>{" "}
                  kullanılabilir!
                </span>
              </div>
            )}

            {slugStatus === "taken" && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
                <div className="flex items-start gap-2 text-red-800 text-xs sm:text-sm">
                  <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>
                    <strong className="font-mono">
                      menugt.mehmetkaban.tr/m/{slug}
                    </strong>{" "}
                    daha önce alınmış. Aşağıdaki müsait alternatiflerden birine
                    tıklayarak hemen seçebilirsiniz:
                  </span>
                </div>

                {suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {suggestions.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => handleSelectSuggestion(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-orange-50 border border-red-200 hover:border-orange-400 text-xs font-mono font-semibold text-slate-800 hover:text-orange-700 shadow-2xs transition-all cursor-pointer"
                      >
                        <span>/m/{item}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. Başlangıç Tasarım Şablonu Seçimi */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-bold text-slate-800">
                3. Başlangıç Menü Şablonu Seçin
              </label>
              <p className="text-xs text-slate-500 mt-0.5">
                Merak etmeyin, bu şablonu daha sonra yönetim panelinden istediğiniz
                zaman tek tıkla değiştirebilirsiniz.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {TEMPLATE_OPTIONS.map((tpl) => {
                const Icon = tpl.icon;
                const isSelected = selectedTemplate === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplate(tpl.id)}
                    className={`text-left p-4 rounded-2xl border-2 transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                      isSelected
                        ? "border-orange-600 bg-orange-50/40 shadow-sm"
                        : "border-slate-200 hover:border-slate-300 bg-white"
                    }`}
                  >
                    <div className="space-y-2.5">
                      {/* Mini Görsel Önizleme Kutusu */}
                      <div
                        className={`h-20 rounded-xl border p-2.5 flex flex-col justify-between ${tpl.previewStyle}`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className="w-4 h-4" />
                          <span className="text-[10px] font-mono uppercase opacity-75">
                            {tpl.codeLabel}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="h-1.5 w-3/4 rounded-full bg-current opacity-30" />
                          <div className="h-1.5 w-1/2 rounded-full bg-current opacity-20" />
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
                          {tpl.subtitle}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Kaydet ve Tamamla Butonu */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={
                submitting ||
                slugStatus === "checking" ||
                slugStatus === "taken" ||
                !businessName.trim() ||
                slug.length < 2
              }
              className="w-full py-3.5 px-6 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-300 disabled:text-slate-500 text-white font-bold text-sm shadow-md shadow-orange-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>İşletmeniz Oluşturuluyor...</span>
                </>
              ) : (
                <>
                  <span>İşletmemi Kaydet ve Panele Geç</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

