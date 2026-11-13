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
  title: {
    default: "menuGT | Kafe ve Restoranlar İçin Hızlı QR Menü Oluşturucu",
    template: "%s | menuGT",
  },
  description:
    "Kafe, restoran, lokanta ve pub işletmeleri için teknik bilgi gerektirmeyen, dakikalar içinde kurulan mobil uyumlu dijital QR menü ve baskıya hazır masa kartı platformu.",
  keywords: [
    "dijital menü",
    "qr menü",
    "kafe qr menü",
    "restoran menü oluşturucu",
    "ücretsiz qr menü",
    "masa kartı qr",
    "menuGT",
  ],
  openGraph: {
    title: "menuGT | Kafe ve Restoranlar İçin Hızlı QR Menü Oluşturucu",
    description:
      "Dakikalar içinde işletmenizin dijital QR menüsünü oluşturun, baskıya hazır masa kartınızı hemen indirin.",
    type: "website",
    locale: "tr_TR",
    siteName: "menuGT",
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
