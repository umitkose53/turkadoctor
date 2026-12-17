import Link from "next/link";
import type { Metadata } from "next";

import { specialties, doctors, clinics } from "@/data";
import { Disclaimer } from "@/components/ui/disclaimer";
import { buildMetadata } from "@/lib/seo/metadata";
import { ALPHABETICAL_DISCLAIMER, SITE_NAME, SITE_URL } from "@/lib/seo/title";
import { breadcrumb, jsonLdScript } from "@/lib/seo/jsonld";

export const metadata: Metadata = buildMetadata({
  title: "Tıbbi Branşlar — Türkiye Doktor ve Klinik Dizini",
  description:
    "Estetik cerrahi, dermatoloji, diş hekimliği, kardiyoloji dahil tüm tıbbi branşlarda hekim ve klinik dizini. TTB sicil ve sertifika doğrulamalı.",
  path: "/branslar",
});

export default function BranslarPage() {
  const bc = breadcrumb([
    { name: "Anasayfa", url: "/" },
    { name: "Branşlar", url: "/branslar" },
  ]);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tıbbi Branşlar — Türkiye Doktor Dizini",
    description:
      "Türkiye'deki tıbbi branşlar; her branş için doktor ve klinik dizini.",
    url: `${SITE_URL}/branslar`,
    inLanguage: "tr-TR",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  const stats = specialties
    .map((sp) => ({
      ...sp,
      doctorCount: doctors.filter((d) => d.specialtySlugs.includes(sp.slug))
        .length,
      clinicCount: clinics.filter((c) => c.specialties.includes(sp.slug))
        .length,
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
          <li className="text-zinc-900">Branşlar</li>
        </ol>
      </nav>

      <header className="rounded-xl border border-zinc-200 bg-white p-6 md:p-8">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl">
          Tıbbi Branşlar — Türkiye Doktor ve Klinik Dizini
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-700">
          <strong>Kısa cevap:</strong> Türkiye&apos;deki {specialties.length}{" "}
          tıbbi branş — estetik cerrahi, diş hekimliği, dermatoloji,
          kardiyoloji, göz hastalıkları dahil — her biri için doktor ve
          klinik dizini. Branş sayfalarında tedavi rehberleri, popüler
          prosedürler, şehir dağılımı ve tıbbi inceleyici onaylı içerik
          yer alır.
        </p>
        <p className="mt-3 text-sm text-zinc-600">
          Branşa tıklayarak o alanda hizmet veren doktor + klinik dizinine,
          FAQ ve kaynaklara ulaşabilirsiniz. Tüm listeler alfabetiktir.
        </p>
      </header>

      <div className="mt-6">
        <Disclaimer variant="muted">{ALPHABETICAL_DISCLAIMER}</Disclaimer>
      </div>

      <ul className="mt-8 grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
        {stats.map((s) => {
          const total = s.doctorCount + s.clinicCount;
          return (
            <li key={s.slug}>
              <Link
                href={`/branslar/${s.slug}`}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-3 hover:border-zinc-300 hover:bg-zinc-50"
              >
                <span className="font-medium text-zinc-900">{s.name}</span>
                {total > 0 ? (
                  <span className="text-xs text-zinc-500">{total}</span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
