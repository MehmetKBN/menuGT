import { Suspense, cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import { PublicBusiness, Category, Product } from "@/types/database";
import PublicMenuClient from "./PublicMenuClient";
import { QrCode, SearchX, ArrowLeft, Loader2 } from "lucide-react";

type PageProps = {
  params: Promise<{ slug: string }>;
};

const PUBLIC_BUSINESS_COLUMNS =
  "id, business_name, slug, logo_url, template_id, theme_color, wifi_name, wifi_password, instagram_username, working_hours, currency";

const PUBLIC_CATEGORY_COLUMNS =
  "id, business_id, name, sort_order, is_active";

const PUBLIC_PRODUCT_COLUMNS =
  "id, category_id, business_id, name, description, price, image_url, is_available, sort_order";

const getBusinessBySlug = cache(
  async (slug: string): Promise<PublicBusiness | null> => {
    const supabase = await createClient();
    const { data: business } = await supabase
      .from("businesses")
      .select(PUBLIC_BUSINESS_COLUMNS)
      .eq("slug", slug)
      .maybeSingle();

    return (business as PublicBusiness | null) ?? null;
  }
);

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const canonicalUrl = `https://menugt.mehmetkaban.tr/m/${slug}`;

  try {
    const business = await getBusinessBySlug(slug);

    if (!business) {
      return {
        title: "Menü Bulunamadı | menuGT",
        description: "Aradığınız işletme menüsü bulunamadı.",
        robots: { index: false, follow: false },
      };
    }

    const title = `${business.business_name} - Dijital Menü`;
    const description = `${business.business_name} güncel dijital QR menüsü ve fiyat listesi.`;

    return {
      title,
      description,
      alternates: {
        canonical: canonicalUrl,
      },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        type: "website",
        locale: "tr_TR",
        siteName: "menuGT",
        ...(business.logo_url
          ? {
              images: [
                {
                  url: business.logo_url,
                  alt: `${business.business_name} Logo`,
                },
              ],
            }
          : {}),
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        ...(business.logo_url ? { images: [business.logo_url] } : {}),
      },
    };
  } catch {
    return {
      title: "Dijital Menü | menuGT",
      alternates: {
        canonical: canonicalUrl,
      },
    };
  }
}

async function PublicMenuContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const business = await getBusinessBySlug(slug);

  // İşletme bulunamadıysa şık 404 ekranı göster
  if (!business) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-orange-50/70 via-white to-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200/80 shadow-xl p-8 text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mx-auto">
            <SearchX className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              İşletme veya Menü Bulunamadı
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Aradığınız{" "}
              <code className="px-2 py-0.5 rounded bg-slate-100 font-mono text-orange-700 font-semibold">
                /m/{slug}
              </code>{" "}
              adresine ait aktif bir dijital menü kaydı bulunmuyor. Link değişmiş
              veya yanlış yazılmış olabilir.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold text-sm shadow-sm shadow-orange-600/20 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>menuGT Ana Sayfasına Dön</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Kategorileri ve ürünleri yalnızca vitrin sütunlarıyla, sort_order sırasına göre çek
  const supabase = await createClient();
  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase
      .from("categories")
      .select(PUBLIC_CATEGORY_COLUMNS)
      .eq("business_id", business.id)
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select(PUBLIC_PRODUCT_COLUMNS)
      .eq("business_id", business.id)
      .order("sort_order", { ascending: true }),
  ]);

  return (
    <PublicMenuClient
      business={business}
      categories={(categories ?? []) as Category[]}
      products={(products ?? []) as Product[]}
    />
  );
}

export default function PublicMenuPage({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-3 p-4 text-slate-600">
          <div className="w-12 h-12 rounded-2xl bg-orange-600 flex items-center justify-center text-white shadow-md shadow-orange-600/20">
            <QrCode className="w-6 h-6" />
          </div>
          <div className="flex items-center gap-2 text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-orange-600" />
            <span>Menü yükleniyor...</span>
          </div>
        </div>
      }
    >
      <PublicMenuContent params={params} />
    </Suspense>
  );
}

