import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import LoginForm from "./LoginForm";
import { Loader2 } from "lucide-react";

async function LoginGuard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/dashboard");
  }

  return <LoginForm />;
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
          <span>Giriş ekranı hazırlanıyor...</span>
        </div>
      }
    >
      <LoginGuard />
    </Suspense>
  );
}

