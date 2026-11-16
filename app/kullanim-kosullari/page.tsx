import type { Metadata } from "next";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Kullanım Koşulları ve Hizmet Sözleşmesi",
  description:
    "menuGT Dijital QR Menü Platformu kullanım koşulları, ücretsiz paket limitleri ve işletme sorumluluk kuralları.",
  alternates: {
    canonical: "https://menugt.mehmetkaban.tr/kullanim-kosullari",
  },
};

export default function TermsOfUsePage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between text-slate-900">
      <header className="w-full border-b border-slate-200/80 bg-white sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" aria-label="menuGT Ana Sayfa" className="flex items-center">
            <BrandLogo variant="light" height={34} className="h-8 sm:h-9 w-auto" />
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-orange-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Ana Sayfaya Dön</span>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14 w-full flex-1">
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Kullanım Koşulları ve Hizmet Sözleşmesi
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Son Güncelleme: Kasım 2026 &bull; menugt.mehmetkaban.tr
              </p>
            </div>
          </div>

          <div className="space-y-5 text-sm text-slate-600 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                1. Hizmetin Tanımı
              </h2>
              <p>
                <strong>menuGT</strong>, kafe, restoran, lokanta ve pub
                işletmelerinin kendi dijital QR menülerini oluşturmasını ve
                baskıya hazır masa kartı çıktısı almasını sağlayan bulut tabanlı
                bir yazılımdır.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                2. Hesap ve Adil Kullanım Limitleri
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  Her kullanıcı hesabı <strong>1 işletme</strong> tanımlayabilir
                  (1 Hesap = 1 İşletme).
                </li>
                <li>
                  Ücretsiz Başlangıç Paketi kapsamında işletme başına maksimum{" "}
                  <strong>15 kategori</strong> ve <strong>100 ürün</strong>{" "}
                  eklenebilir.
                </li>
                <li>
                  Yüklenen görseller sistem performansı için otomatik olarak
                  WebP formatına (~400 KB) optimize edilir.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                3. İçerik Sorumluluğu
              </h2>
              <p>
                Menüde yayınlanan ürün adları, içerik açıklamaları, fotoğraflar
                ve fiyat bilgilerinin doğruluğundan ve yürürlükteki mevzuata
                uygunluğundan ilgili işletme sahibi sorumludur.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                4. Güvenlik ve Şifre Koruma
              </h2>
              <p>
                İşletme sahipleri hesap şifrelerinin güvenliğinden sorumludur.
                Kayıt sırasında en az 8 karakterli güçlü şifre kullanılması
                zorunludur.
              </p>
            </section>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-white py-6 px-4 text-center text-xs text-slate-500 space-y-2">
        <div className="flex flex-wrap items-center justify-center gap-4 font-medium">
          <Link href="/" className="hover:text-orange-600">
            Ana Sayfa
          </Link>
          <span>&bull;</span>
          <Link href="/hakkinda" className="hover:text-orange-600">
            Hakkında
          </Link>
          <span>&bull;</span>
          <Link href="/gizlilik" className="hover:text-orange-600">
            KVKK &amp; Gizlilik
          </Link>
          <span>&bull;</span>
          <Link href="/kullanim-kosullari" className="text-orange-600 font-bold">
            Kullanım Koşulları
          </Link>
        </div>
        <p className="text-[11px] text-slate-400">
          &copy; 2026 <strong className="text-slate-600">menuGT</strong> &mdash;{" "}
          <Link
            href="/hakkinda"
            className="text-slate-600 hover:text-orange-600 font-semibold transition-colors"
          >
            Mehmet Kaban
          </Link>{" "}
          tarafından geliştirilmiştir.
        </p>
      </footer>
    </div>
  );
}
