"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import BrandLogo from "@/components/BrandLogo";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  MailCheck,
  RefreshCw,
  KeyRound,
} from "lucide-react";

type AuthMode = "login" | "register" | "forgot";

const COOLDOWN_SECONDS = 60;
const COOLDOWN_STORAGE_KEY = "last_verification_email_sent_at";

function isRateLimitError(message: string, code?: string, status?: number): boolean {
  const lower = message.toLowerCase();
  return (
    code === "over_email_send_rate_limit" ||
    status === 429 ||
    lower.includes("over_email_send_rate_limit") ||
    lower.includes("rate limit") ||
    lower.includes("too many requests") ||
    lower.includes("for security purposes, you can only request this")
  );
}

function translateAuthError(message: string, code?: string, status?: number): string {
  const lower = message.toLowerCase();

  if (isRateLimitError(message, code, status)) {
    return "Çok sık deneme yaptınız. Güvenlik nedeniyle lütfen birkaç dakika bekleyip tekrar deneyin.";
  }
  if (lower.includes("invalid login credentials")) {
    return "E-posta adresi veya şifre hatalı. Lütfen bilgilerinizi kontrol edin.";
  }
  if (lower.includes("user already registered") || lower.includes("already registered")) {
    return "Bu e-posta adresi zaten kayıtlı. Eğer e-postanızı henüz doğrulamadıysanız aşağıdaki butondan yeni bir onay e-postası isteyebilirsiniz veya Giriş Yap sekmesinden giriş yapabilirsiniz.";
  }
  if (lower.includes("email not confirmed")) {
    return "E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzu kontrol edin veya yeni bir doğrulama bağlantısı gönderin.";
  }
  if (lower.includes("password should be at least")) {
    return "Şifreniz en az 8 karakter uzunluğunda olmalıdır.";
  }
  if (
    lower.includes("unable to validate email address") ||
    lower.includes("invalid email")
  ) {
    return "Lütfen geçerli bir e-posta adresi girin.";
  }
  return `İşlem sırasında bir hata oluştu: ${message}`;
}

export default function LoginForm() {
  const searchParams = useSearchParams();
  const initialMode: AuthMode =
    searchParams.get("tab") === "register" ? "register" : "login";
  const oauthError = searchParams.get("error");

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // E-posta doğrulama & Tekrar Gönder (Resend + 60s Cooldown) state'leri
  const [awaitingEmailConfirmation, setAwaitingEmailConfirmation] =
    useState(false);
  const [pendingEmail, setPendingEmail] = useState("");
  const [showInlineResendButton, setShowInlineResendButton] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  const [errorMessage, setErrorMessage] = useState<string | null>(
    oauthError === "oauth_hatasi"
      ? "Doğrulama veya Google ile giriş işlemi sırasında bir sorun oluştu. Lütfen tekrar deneyin."
      : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const supabase = useMemo(() => createClient(), []);

  // localStorage'daki son gönderim zamanına göre kalan geri sayım süresini hesapla
  const syncCooldownFromStorage = useCallback(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(COOLDOWN_STORAGE_KEY);
      if (!raw) {
        setCooldownLeft(0);
        return;
      }
      const lastSentAt = Number(raw);
      if (isNaN(lastSentAt) || lastSentAt <= 0) {
        setCooldownLeft(0);
        return;
      }
      const elapsedSeconds = Math.floor((Date.now() - lastSentAt) / 1000);
      const remaining = COOLDOWN_SECONDS - elapsedSeconds;
      if (remaining > 0) {
        setCooldownLeft(remaining);
      } else {
        setCooldownLeft(0);
        window.localStorage.removeItem(COOLDOWN_STORAGE_KEY);
      }
    } catch {
      // localStorage erişilemezse sessizce geç
    }
  }, []);

  // 60 Saniyelik Geri Sayımı Başlat ve localStorage'a Yaz
  const startCooldown = useCallback(() => {
    setCooldownLeft(COOLDOWN_SECONDS);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(COOLDOWN_STORAGE_KEY, String(Date.now()));
      } catch {
        // Fallback
      }
    }
  }, []);

  // İlk açılışta localStorage'dan mevcut geri sayımı yükle
  useEffect(() => {
    syncCooldownFromStorage();
  }, [syncCooldownFromStorage]);

  // Cooldown aktifken her saniye sayacı güncelle
  useEffect(() => {
    if (cooldownLeft <= 0) return;

    const interval = setInterval(() => {
      setCooldownLeft((prev) => {
        if (prev <= 1) {
          try {
            window.localStorage.removeItem(COOLDOWN_STORAGE_KEY);
          } catch {
            // Fallback
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [cooldownLeft]);

  const handleModeChange = (newMode: AuthMode) => {
    setMode(newMode);
    setAwaitingEmailConfirmation(false);
    setShowInlineResendButton(false);
    setErrorMessage(null);
    setSuccessMessage(null);
  };

  // Şifre Sıfırlama E-postası Gönder (supabase.auth.resetPasswordForEmail)
  const handlePasswordResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setErrorMessage("Lütfen hesabınıza ait e-posta adresinizi girin.");
      return;
    }

    if (cooldownLeft > 0 || loading) return;

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(trimmedEmail, {
        redirectTo: `${window.location.origin}/auth/callback?next=/auth/reset-password`,
      });

      setLoading(false);

      if (error) {
        const errWithMeta = error as {
          message: string;
          code?: string;
          status?: number;
        };
        setErrorMessage(
          translateAuthError(
            errWithMeta.message,
            errWithMeta.code,
            errWithMeta.status
          )
        );
        if (
          isRateLimitError(
            errWithMeta.message,
            errWithMeta.code,
            errWithMeta.status
          )
        ) {
          startCooldown();
        }
        return;
      }

      startCooldown();
      setSuccessMessage(
        `${trimmedEmail} adresine şifre sıfırlama bağlantısı gönderildi. Lütfen gelen kutunuzu (ve Spam / Gereksiz klasörünü) kontrol edin.`
      );
    } catch {
      setLoading(false);
      setErrorMessage(
        "Şifre sıfırlama e-postası gönderilirken bağlantı hatası oluştu. Lütfen tekrar deneyin."
      );
    }
  };

  // Doğrulama E-postasını Tekrar Gönder (supabase.auth.resend)
  const handleResendVerificationEmail = async () => {
    const targetEmail = (pendingEmail || email).trim();
    if (!targetEmail) {
      setErrorMessage("Lütfen önce e-posta adresinizi girin.");
      return;
    }

    if (cooldownLeft > 0 || resendLoading) return;

    setResendLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email: targetEmail,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      setResendLoading(false);

      if (error) {
        const errWithMeta = error as {
          message: string;
          code?: string;
          status?: number;
        };
        setErrorMessage(
          translateAuthError(
            errWithMeta.message,
            errWithMeta.code,
            errWithMeta.status
          )
        );
        // Rate limit hatası alındıysa da butonu 60 saniye kilitle
        if (
          isRateLimitError(
            errWithMeta.message,
            errWithMeta.code,
            errWithMeta.status
          )
        ) {
          startCooldown();
        }
        return;
      }

      startCooldown();
      setSuccessMessage(
        `${targetEmail} adresine yeni bir doğrulama bağlantısı gönderildi. Lütfen gelen kutunuzu (ve Spam klasörünü) kontrol edin.`
      );
    } catch {
      setResendLoading(false);
      setErrorMessage(
        "Doğrulama e-postası gönderilirken bağlantı hatası oluştu. Lütfen tekrar deneyin."
      );
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setShowInlineResendButton(false);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setErrorMessage("Lütfen e-posta adresinizi ve şifrenizi girin.");
      return;
    }

    if (mode === "register") {
      if (password.length < 8) {
        setErrorMessage("Güvenliğiniz için şifreniz en az 8 karakter olmalıdır.");
        return;
      }
      if (!/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(password) || !/[0-9]/.test(password)) {
        setErrorMessage(
          "Şifreniz en az 1 harf ve 1 rakam içermelidir (Örn: Kahve2026)."
        );
        return;
      }
    } else if (password.length < 6) {
      setErrorMessage("Lütfen geçerli şifrenizi girin.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: trimmedEmail,
          password,
        });

        if (error) {
          const errWithMeta = error as {
            message: string;
            code?: string;
            status?: number;
          };
          const lowerMsg = errWithMeta.message.toLowerCase();

          // E-posta henüz doğrulanmamışsa özel uyarı ve Tekrar Gönder butonunu göster
          if (lowerMsg.includes("email not confirmed")) {
            setPendingEmail(trimmedEmail);
            setShowInlineResendButton(true);
            setErrorMessage(
              "E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzu kontrol edin veya yeni bir doğrulama bağlantısı gönderin."
            );
          } else {
            setErrorMessage(
              translateAuthError(
                errWithMeta.message,
                errWithMeta.code,
                errWithMeta.status
              )
            );
          }

          setLoading(false);
          return;
        }

        // Tam sayfa yönlendirmesi ile önceki hesaptan kalan önbelleği sıfırla
        window.location.href = "/dashboard";
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (error) {
          const errWithMeta = error as {
            message: string;
            code?: string;
            status?: number;
          };
          const lowerMsg = errWithMeta.message.toLowerCase();

          if (
            lowerMsg.includes("user already registered") ||
            lowerMsg.includes("already registered")
          ) {
            setPendingEmail(trimmedEmail);
            setShowInlineResendButton(true);
            setErrorMessage(
              "Bu e-posta adresi zaten kayıtlı. Eğer e-postanızı henüz doğrulamadıysanız aşağıdaki butondan yeni bir onay e-postası isteyebilirsiniz veya Giriş Yap sekmesinden giriş yapabilirsiniz."
            );
          } else {
            setErrorMessage(
              translateAuthError(
                errWithMeta.message,
                errWithMeta.code,
                errWithMeta.status
              )
            );
          }

          setLoading(false);
          return;
        }

        // Supabase'de e-posta zaten kayıtlıysa (identities dizisi boş döner)
        if (
          data.user &&
          Array.isArray(data.user.identities) &&
          data.user.identities.length === 0
        ) {
          setPendingEmail(trimmedEmail);
          setShowInlineResendButton(true);
          setErrorMessage(
            "Bu e-posta adresi zaten kayıtlı. Eğer e-postanızı henüz doğrulamadıysanız aşağıdaki butondan yeni bir onay e-postası isteyebilirsiniz veya Giriş Yap sekmesinden giriş yapabilirsiniz."
          );
          setLoading(false);
          return;
        }

        // Eğer oturum doğrudan açıldıysa /onboarding'e yönlendir
        if (data.session) {
          window.location.href = "/onboarding";
          return;
        }

        // E-posta doğrulaması bekleniyor (data.user var ve data.session === null)
        if (data.user && data.session === null) {
          setPendingEmail(trimmedEmail);
          startCooldown();
          setAwaitingEmailConfirmation(true);
          setLoading(false);
          return;
        }

        setLoading(false);
      }
    } catch {
      setErrorMessage(
        "Sunucu ile bağlantı kurulamadı. Lütfen internet bağlantınızı kontrol edin."
      );
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setGoogleLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) {
        const errWithMeta = error as {
          message: string;
          code?: string;
          status?: number;
        };
        setErrorMessage(
          translateAuthError(
            errWithMeta.message,
            errWithMeta.code,
            errWithMeta.status
          )
        );
        setGoogleLoading(false);
      }
    } catch {
      setErrorMessage("Google ile giriş başlatılamadı.");
      setGoogleLoading(false);
    }
  };

  // Cooldown Kontrollü "Doğrulama E-postasını Tekrar Gönder" Butonu
  const renderResendButton = (variant: "primary" | "outline" = "outline") => {
    const isDisabled = cooldownLeft > 0 || resendLoading;

    return (
      <button
        type="button"
        disabled={isDisabled}
        onClick={handleResendVerificationEmail}
        className={`w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed ${
          variant === "primary"
            ? "bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-500 text-white shadow-sm shadow-orange-600/20"
            : "border border-orange-300 bg-white hover:bg-orange-50 disabled:border-slate-200 disabled:bg-slate-100 disabled:text-slate-400 text-orange-700"
        }`}
      >
        {resendLoading ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Gönderiliyor...</span>
          </>
        ) : cooldownLeft > 0 ? (
          <>
            <RefreshCw className="w-4 h-4" />
            <span>Tekrar Gönder ({cooldownLeft}s)</span>
          </>
        ) : (
          <>
            <RefreshCw className="w-4 h-4" />
            <span>Doğrulama E-postasını Tekrar Gönder</span>
          </>
        )}
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/70 via-white to-slate-50 flex flex-col justify-between p-4 sm:p-6">
      {/* Üst Geri Dönüş Barı */}
      <div className="max-w-md w-full mx-auto pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Ana Sayfaya Dön
        </Link>
      </div>

      {/* Giriş / Kayıt veya E-posta Doğrulaması Bekleniyor Kartı */}
      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-6 sm:p-8 space-y-6">
          {awaitingEmailConfirmation ? (
            /* ================================================================
               E-POSTA DOĞRULAMASI BEKLENİYOR EKRANI (KAYIT SONRASI)
               ================================================================ */
            <div className="space-y-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto shadow-xs">
                <MailCheck className="w-8 h-8" />
              </div>

              <div className="space-y-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  Son 1 Adım Kaldı
                </span>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  E-posta Doğrulaması Bekleniyor
                </h1>
                <p className="text-sm text-slate-600 leading-relaxed">
                  <strong className="font-bold text-slate-900 break-all">
                    {pendingEmail}
                  </strong>{" "}
                  adresine bir doğrulama bağlantısı gönderdik.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-orange-50/70 border border-orange-200/80 text-left space-y-1.5 text-xs sm:text-sm text-slate-700">
                <p className="font-bold text-orange-950">Ne yapmalısınız?</p>
                <p className="leading-relaxed">
                  Lütfen gelen kutunuzu (ve{" "}
                  <strong>Spam / Gereksiz</strong> klasörünü) kontrol ederek
                  gönderdiğimiz doğrulama bağlantısına tıklayın. Bağlantıya
                  tıkladığınız anda hesabınız aktifleşecek ve kurulum ekranına
                  yönlendirileceksiniz.
                </p>
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5 text-left">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-2.5 text-left">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{successMessage}</span>
                </div>
              )}

              <div className="space-y-3 pt-1">
                {renderResendButton("primary")}

                <button
                  type="button"
                  onClick={() => handleModeChange("login")}
                  className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer"
                >
                  Giriş Yap Sekmesine Dön
                </button>
              </div>
            </div>
          ) : mode === "forgot" ? (
            /* ================================================================
               ŞİFREMİ UNUTTUM (ŞİFRE SIFIRLAMA E-POSTASI GÖNDERME) EKRANI
               ================================================================ */
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shadow-xs mx-auto">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight pt-1">
                  Şifremi Unuttum
                </h1>
                <p className="text-sm text-slate-500 leading-relaxed">
                  Kayıtlı e-posta adresinizi girin, yeni şifrenizi
                  belirleyebilmeniz için size güvenli bir sıfırlama bağlantısı
                  gönderelim.
                </p>
              </div>

              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{errorMessage}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{successMessage}</span>
                </div>
              )}

              <form onSubmit={handlePasswordResetRequest} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="reset-email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    E-Posta Adresi
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reset-email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ornek@kafeadi.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 transition-all"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || cooldownLeft > 0}
                  className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-slate-200 disabled:text-slate-500 text-white font-semibold text-sm shadow-sm shadow-orange-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Gönderiliyor...</span>
                    </>
                  ) : cooldownLeft > 0 ? (
                    <>
                      <RefreshCw className="w-4 h-4" />
                      <span>Tekrar Gönder ({cooldownLeft}s)</span>
                    </>
                  ) : (
                    <>
                      <span>Şifre Sıfırlama Bağlantısı Gönder</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              <button
                type="button"
                onClick={() => handleModeChange("login")}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs sm:text-sm transition-all cursor-pointer"
              >
                Giriş Ekranına Dön
              </button>
            </div>
          ) : (
            /* ================================================================
               STANDART GİRİŞ YAP / KAYIT OL FORMU
               ================================================================ */
            <>
              {/* Logo ve Başlık */}
              <div className="text-center space-y-2">
                <Link
                  href="/"
                  aria-label="menuGT Ana Sayfa"
                  className="inline-block mx-auto"
                >
                  <BrandLogo
                    variant="light"
                    height={40}
                    className="h-10 w-auto mx-auto"
                  />
                </Link>
                <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight pt-1">
                  {mode === "login"
                    ? "İşletme Paneline Giriş"
                    : "Ücretsiz Dijital Menünü Kur"}
                </h1>
                <p className="text-sm text-slate-500">
                  {mode === "login"
                    ? "Menünüzü ve fiyatlarınızı yönetmek için hesabınıza giriş yapın."
                    : "1 dakikada kayıt olun, işletmenizin QR menüsünü hemen yayınlayın."}
                </p>
              </div>

              {/* Sekmeler (Giriş Yap / Kayıt Ol) */}
              <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl">
                <button
                  type="button"
                  onClick={() => handleModeChange("login")}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    mode === "login"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Giriş Yap
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("register")}
                  className={`py-2.5 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                    mode === "register"
                      ? "bg-white text-slate-900 shadow-xs"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  Kayıt Ol
                </button>
              </div>

              {/* Hata Mesajı + Varsa "Doğrulama E-postasını Tekrar Gönder" Butonu */}
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm space-y-3">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{errorMessage}</span>
                  </div>

                  {showInlineResendButton && (
                    <div className="pt-1">{renderResendButton("outline")}</div>
                  )}
                </div>
              )}

              {/* Başarı Mesajı */}
              {successMessage && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{successMessage}</span>
                </div>
              )}

              {/* E-posta & Şifre Formu */}
              <form onSubmit={handleEmailAuth} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="email"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    E-Posta Adresi
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="ornek@kafeadi.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="password"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Şifre
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={mode === "register" ? 8 : 6}
                      autoComplete={
                        mode === "login" ? "current-password" : "new-password"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === "register"
                          ? "En az 8 karakter (harf ve rakam)"
                          : "Şifrenizi girin"
                      }
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label={
                        showPassword ? "Şifreyi gizle" : "Şifreyi göster"
                      }
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {mode === "login" && (
                    <div className="flex justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => handleModeChange("forgot")}
                        className="text-xs font-semibold text-orange-600 hover:text-orange-700 hover:underline cursor-pointer"
                      >
                        Şifremi Unuttum?
                      </button>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading || googleLoading}
                  className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-semibold text-sm shadow-sm shadow-orange-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {mode === "login"
                          ? "Giriş yapılıyor..."
                          : "Hesap oluşturuluyor..."}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        {mode === "login"
                          ? "Giriş Yap"
                          : "Hesap Oluştur ve Devam Et"}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                {mode === "register" && (
                  <p className="text-[11px] text-slate-500 leading-relaxed text-center">
                    Hesap oluşturarak{" "}
                    <Link
                      href="/kullanim-kosullari"
                      className="text-orange-600 hover:underline font-medium"
                    >
                      Kullanım Koşulları
                    </Link>{" "}
                    ve{" "}
                    <Link
                      href="/gizlilik"
                      className="text-orange-600 hover:underline font-medium"
                    >
                      KVKK &amp; Gizlilik Politikası
                    </Link>{" "}
                    metinlerini kabul etmiş olursunuz.
                  </p>
                )}
              </form>

              {/* Ayırıcı */}
              <div className="relative flex items-center justify-center">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-xs text-slate-400 font-medium shrink-0">
                  veya tek tıkla
                </span>
                <div className="border-t border-slate-200 w-full" />
              </div>

              {/* Google ile Devam Et */}
              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading || googleLoading}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-700 font-semibold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-slate-600" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                <span>Google ile Devam Et</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alt Bilgi */}
      <div className="text-center text-xs text-slate-400 pb-2 space-x-2">
        <span>menuGT &bull; Güvenli İşletme Girişi</span>
        <span>&bull;</span>
        <Link href="/gizlilik" className="hover:text-slate-600 underline">
          KVKK &amp; Gizlilik
        </Link>
        <span>&bull;</span>
        <Link
          href="/kullanim-kosullari"
          className="hover:text-slate-600 underline"
        >
          Kullanım Koşulları
        </Link>
      </div>
    </div>
  );
}
