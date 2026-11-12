import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import OnboardingWizard from "./OnboardingWizard";
import { Loader2 } from "lucide-react";

async function OnboardingGuard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1 Hesap = 1 İşletme Kuralı: Kullanıcının zaten işletmesi varsa /dashboard'a yönlendir
  const { data: existingBusiness } = await supabase
    .from("businesses")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (existingBusiness) {
    redirect("/dashboard");
  }

  return <OnboardingWizard userId={user.id} userEmail={user.email} />;
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
          <span>Kurulum sihirbazı yükleniyor...</span>
        </div>
      }
    >
      <OnboardingGuard />
    </Suspense>
  );
}

