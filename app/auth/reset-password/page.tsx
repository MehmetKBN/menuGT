"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import BrandLogo from "@/components/BrandLogo";
import {
  Lock,
  Eye,
  EyeOff,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";

export default function ResetPasswordPage() {
  const supabase = useMemo(() => createClient(), []);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (password.length < 8) {
      setErrorMessage("Güvenliğiniz için yeni şifreniz en az 8 karakter olmalıdır.");
      return;
    }

    if (!/[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage(
        "Yeni şifreniz en az 1 harf ve 1 rakam içermelidir (Örn: Kahve2026)."
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Girdiğiniz şifreler birbiriyle eşleşmiyor.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password,
      });

      setLoading(false);

      if (error) {
        const lower = error.message.toLowerCase();
        if (lower.includes("same_password") || lower.includes("different from the old")) {
          setErrorMessage("Yeni şifreniz eski şifrenizden farklı olmalıdır.");
        } else if (lower.includes("session") || lower.includes("not authenticated")) {
          setErrorMessage(
            "Şifre sıfırlama bağlantınızın süresi dolmuş veya geçersiz. Lütfen giriş sayfasından yeni bir sıfırlama bağlantısı isteyin."
          );
        } else {
          setErrorMessage(`Şifre güncellenemedi: ${error.message}`);
        }
        return;
      }

      setSuccess(true);
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1800);
    } catch {
      setLoading(false);
      setErrorMessage(
        "Sunucu ile bağlantı kurulamadı. Lütfen internet bağlantınızı kontrol edin."
      );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50/70 via-white to-slate-50 flex flex-col justify-between p-4 sm:p-6">
      <div className="max-w-md w-full mx-auto pt-2">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Giriş Ekranına Dön
        </Link>
      </div>

      <div className="max-w-md w-full mx-auto my-8">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-6 sm:p-8 space-y-6">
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
              Yeni Şifre Belirle
            </h1>
            <p className="text-sm text-slate-500">
              İşletme hesabınız için yeni ve güvenli bir şifre belirleyin.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{errorMessage}</span>
            </div>
          )}

          {success ? (
            <div className="space-y-4 text-center py-2">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex flex-col items-center gap-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
                <p className="font-bold">Şifreniz Başarıyla Güncellendi!</p>
                <p className="text-xs text-emerald-800">
                  Yönetim panelinize yönlendiriliyorsunuz...
                </p>
              </div>
              <Link
                href="/dashboard"
                className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-semibold text-sm shadow-sm"
              >
                <span>Yönetim Paneline Git</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="new-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Yeni Şifre
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="new-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="En az 8 karakter (harf ve rakam)"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label={showPassword ? "Şifreyi gizle" : "Şifreyi göster"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="confirm-password"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Yeni Şifre (Tekrar)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Yeni şifrenizi tekrar girin"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-600 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-4 rounded-xl bg-orange-600 hover:bg-orange-700 disabled:bg-orange-400 text-white font-semibold text-sm shadow-sm shadow-orange-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Güncelleniyor...</span>
                  </>
                ) : (
                  <>
                    <span>Şifremi Güncelle ve Devam Et</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="text-center text-xs text-slate-400 pb-2">
        menuGT &bull; Güvenli İşletme Hesap Yönetimi
      </div>
    </div>
  );
}
