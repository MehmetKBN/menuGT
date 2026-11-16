import type { Metadata } from "next";
import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Gizlilik Politikası ve KVKK Aydınlatma Metni",
  description:
    "menuGT Dijital QR Menü Platformu gizlilik politikası, kişisel verilerin korunması (KVKK) aydınlatma metni ve veri güvenliği ilkeleri.",
  alternates: {
    canonical: "https://menugt.mehmetkaban.tr/gizlilik",
  },
};

export default function PrivacyPolicyPage() {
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
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                Gizlilik Politikası ve KVKK Aydınlatma Metni
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Son Güncelleme: Kasım 2026 &bull; menugt.mehmetkaban.tr
              </p>
            </div>
          </div>

          <div className="space-y-5 text-sm text-slate-600 leading-relaxed">
            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                1. Veri Sorumlusu ve Kapsam
              </h2>
              <p>
                <strong>menuGT</strong> (<code>menugt.mehmetkaban.tr</code>)
                olarak, 6698 sayılı Kişisel Verilerin Korunması Kanunu
                (&ldquo;KVKK&rdquo;) uyarınca işletme sahiplerinin ve menü
                ziyaretçilerinin kişisel verilerinin güvenliğine en üst düzeyde
                önem veriyoruz.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                2. İşlenen Kişisel Veriler ve İşleme Amaçları
              </h2>
              <p>
                Platformumuza kayıt olan işletme hesaplarından yalnızca hizmetin
                sunulması için zorunlu olan şu bilgiler işlenmektedir:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Hesap Bilgileri:</strong> E-posta adresi ve şifrelenmiş
                  (hashlenmiş) kimlik doğrulama bilgisi.
                </li>
                <li>
                  <strong>İşletme Profil Bilgileri:</strong> İşletme adı, menü
                  bağlantı uzantısı (slug), logo, ürün fotoğrafları, fiyat
                  listesi ve isteğe bağlı paylaşılan misafir Wi-Fi / Instagram /
                  çalışma saati bilgileri.
                </li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                3. Ziyaretçi (Müşteri) Gizliliği
              </h2>
              <p>
                Masadaki QR kodu okutarak menüyü görüntüleyen son müşterilerden
                (ziyaretçilerden) herhangi bir üyelik, ad-soyad, telefon numarası
                veya konum izni talep edilmez.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                4. Veri Güvenliği ve Saklama
              </h2>
              <p>
                Tüm veriler SSL/TLS şifrelemesi ve satır düzeyinde güvenlik
                (Row Level Security - RLS) politikaları ile korunmaktadır. Her
                işletme yalnızca kendi menü verilerini yönetebilir.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-extrabold text-slate-900">
                5. KVKK Kapsamındaki Haklarınız
              </h2>
              <p>
                KVKK&apos;nın 11. maddesi kapsamında verilerinizin düzeltilmesini
                veya hesabınızla birlikte kalıcı olarak silinmesini her zaman
                talep edebilirsiniz.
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
          <Link href="/gizlilik" className="text-orange-600 font-bold">
            KVKK &amp; Gizlilik
          </Link>
          <span>&bull;</span>
          <Link href="/kullanim-kosullari" className="hover:text-orange-600">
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
