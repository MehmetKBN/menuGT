import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

function resolveSafeRedirectUrl(
  rawNext: string | null,
  origin: string,
  defaultPath: string
): string {
  const fallbackUrl = new URL(defaultPath, origin).toString();

  if (!rawNext) {
    return fallbackUrl;
  }

  // Yalnızca tek '/' ile başlayan, '//' veya '\' içermeyen göreli yolları kabul et
  if (
    !rawNext.startsWith("/") ||
    rawNext.startsWith("//") ||
    rawNext.includes("\\")
  ) {
    return fallbackUrl;
  }

  try {
    const parsedUrl = new URL(rawNext, origin);
    if (parsedUrl.origin !== origin) {
      return fallbackUrl;
    }
    return `${parsedUrl.origin}${parsedUrl.pathname}${parsedUrl.search}${parsedUrl.hash}`;
  } catch {
    return fallbackUrl;
  }
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const rawNext = searchParams.get("next");

  const defaultNext =
    type === "recovery" ? "/auth/reset-password" : "/dashboard";
  const safeRedirectUrl = resolveSafeRedirectUrl(rawNext, origin, defaultNext);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(safeRedirectUrl);
    }
  }

  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });

    if (!error) {
      return NextResponse.redirect(safeRedirectUrl);
    }
  }

  // Hata durumunda kullanıcıyı hata parametresiyle giriş ekranına yönlendir
  return NextResponse.redirect(`${origin}/login?error=oauth_hatasi`);
}
