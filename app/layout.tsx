import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://menugt.mehmetkaban.tr"),
  title: {
    default: "menuGT | Ücretsiz Kafe ve Restoran QR Menü Oluşturma Sistemi",
    template: "%s | menuGT",
  },
  description:
    "Kafe, restoran, lokanta ve pub işletmeleri için teknik bilgi gerektirmeyen, dakikalar içinde kurulan ücretsiz dijital QR menü ve baskıya hazır A5 masa kartı platformu.",
  keywords: [
    "menuGT",
    "ücretsiz qr menü",
    "dijital menü oluşturucu",
    "kafe qr menü",
    "restoran qr menü sistemi",
    "masa kartı qr kod",
    "karekod menü yapma",
    "dijital fiyat listesi",
  ],
  alternates: {
    canonical: "https://menugt.mehmetkaban.tr",
  },
  openGraph: {
    title: "menuGT | Ücretsiz Kafe ve Restoran QR Menü Oluşturma Sistemi",
    description:
      "Dakikalar içinde işletmenizin dijital QR menüsünü oluşturun, 3 farklı şablondan birini seçin ve baskıya hazır A5 masa kartınızı hemen indirin.",
    url: "https://menugt.mehmetkaban.tr",
    siteName: "menuGT",
    locale: "tr_TR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-slate-50 text-slate-900">
        {children}
      </body>
    </html>
  );
}
