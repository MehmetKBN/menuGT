import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Business, Category, Product } from "@/types/database";
import DashboardClient from "./components/DashboardClient";
import { Loader2 } from "lucide-react";

async function DashboardContent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // 1 Hesap = 1 İşletme kontrolü: İşletmesi yoksa /onboarding sayfasına yönlendir
  const { data: business } = await supabase
    .from("businesses")
    .select("*")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!business) {
    redirect("/onboarding");
  }

  // İşletmeye ait kategorileri ve ürünleri sıralı olarak çek
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("business_id", business.id)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("*")
      .eq("business_id", business.id)
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <DashboardClient
      key={`${user.id}-${business.id}`}
      initialBusiness={business as Business}
      initialCategories={(categories ?? []) as Category[]}
      initialProducts={(products ?? []) as Product[]}
      userEmail={user.email}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-orange-600" />
          <span>Yönetim paneli yükleniyor...</span>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
