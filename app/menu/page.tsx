import type { Metadata } from "next";
import DemoMenuClient from "./DemoMenuClient";

export const metadata: Metadata = {
  title: "Canlı Örnek QR Menü (Demo) - Aroma Artisan Cafe & Bistro",
  description:
    "menuGT ile oluşturulmuş örnek dijital QR menüyü canlı test edin. Modern Cafe, Görsel Restoran ve Gece/Pub şablonları arasında anında geçiş yapın.",
  alternates: {
    canonical: "https://menugt.mehmetkaban.tr/menu",
  },
  openGraph: {
    title: "Canlı Örnek QR Menü (Demo) | menuGT",
    description:
      "Kafe ve restoranlar için hazırlanan dijital QR menü şablonlarını kayıt olmadan canlı inceleyin.",
    url: "https://menugt.mehmetkaban.tr/menu",
    siteName: "menuGT",
    locale: "tr_TR",
    type: "website",
  },
};

export default function DemoMenuPage() {
  return <DemoMenuClient />;
}
