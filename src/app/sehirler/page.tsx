import Link from "next/link";
import type { Metadata } from "next";

import { cities, doctors, clinics } from "@/data";
import { dtDoctorCount, dtDoctorsByCity } from "@/data/dt-doctors";
import { buildMetadata } from "@/lib/seo/metadata";
import { Disclaimer } from "@/components/ui/disclaimer";
import { ALPHABETICAL_DISCLAIMER, SITE_NAME, SITE_URL } from "@/lib/seo/title";
import { breadcrumb, jsonLdScript } from "@/lib/seo/jsonld";

export const metadata: Metadata = buildMetadata({
  title: "81 İl Doktor ve Klinik Dizini — Türkiye Şehirleri",
  description:
    "Türkiye'nin 81 ilindeki doktor ve klinikleri alfabetik olarak listeleyen dizin. Her il için TTB sicil ve sertifika doğrulamalı profiller.",
  path: "/sehirler",
});

export default function SehirlerPage() {
  const bc = breadcrumb([
    { name: "Anasayfa", url: "/" },
    { name: "Şehirler", url: "/sehirler" },
  ]);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Türkiye Şehirleri Doktor ve Klinik Dizini",
    description:
      "Türkiye'nin 81 ilindeki doktor ve klinik profillerinin alfabetik dizini.",
    url: `${SITE_URL}/sehirler`,
    inLanguage: "tr-TR",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  const stats = cities
    .map((c) => ({
      ...c,
      count:
        doctors.filter((d) => d.citySlug === c.slug).length +
        dtDoctorsByCity(c.slug).length +
        clinics.filter((cl) => cl.citySlug === c.slug).length,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, "tr-TR"));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(bc) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(collectionLd) }}
      />

      <nav aria-label="Site içi konum" className="mb-3 text-sm text-zinc-500">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-zinc-700">
              Anasayfa
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li className="text-zinc-900">Şehirler</li>
        </ol>
      </nav>

      <header className="rounded-xl border border-zinc-200 bg-white p-6 md:p-8">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl">
          Türkiye Şehirleri — 81 İl Doktor ve Klinik Dizini
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-700">
          <strong>Kısa cevap:</strong> Türkiye&apos;nin {cities.length}{" "}
          ilindeki doktor ve klinik profilleri alfabetik olarak
          listelenmiştir. Her ilde{" "}
          {(doctors.length + dtDoctorCount()).toLocaleString("tr-TR")}+ doktor
          ve {clinics.length} klinikten branşa uygun profil
          seçebilirsiniz. Listeler TTB sicil ve SB ruhsat doğrulamalıdır;
          bilgilendirme amaçlıdır.
        </p>
        <p className="mt-3 text-sm text-zinc-600">
          İllere tıklayarak o şehirdeki tüm branşlara, klinik ve hekim
          dizinine ulaşabilirsiniz. Şehir hub sayfalarında branş kırılımı,
          popüler tedaviler ve ilçe dağılımı yer alır.
        </p>
      </header>

      <div className="mt-6">
        <Disclaimer variant="muted">{ALPHABETICAL_DISCLAIMER}</Disclaimer>
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
        {stats.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/${c.slug}`}
              className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-3 hover:border-zinc-300 hover:bg-zinc-50"
            >
              <span className="font-medium text-zinc-900">{c.name}</span>
              {c.count > 0 ? (
                <span className="text-xs text-zinc-500">{c.count}</span>
              ) : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
