import Link from "next/link";
import type { Metadata } from "next";

import { procedures, doctors, clinics } from "@/data";
import { Card } from "@/components/ui/card";
import { Disclaimer } from "@/components/ui/disclaimer";
import { buildMetadata } from "@/lib/seo/metadata";
import { ALPHABETICAL_DISCLAIMER, SITE_NAME, SITE_URL } from "@/lib/seo/title";
import { breadcrumb, jsonLdScript } from "@/lib/seo/jsonld";

export const metadata: Metadata = buildMetadata({
  title: "Tedavi Rehberleri — Saç Ekimi, Estetik, Diş, Göz",
  description:
    "Saç ekimi, rinoplasti, diş implantı, LASIK, meme estetiği ve daha fazla tedavi rehberi. Tıbbi inceleyici onaylı bilgilendirme, kaynaklı içerik.",
  path: "/tedaviler",
});

export default function TedavilerPage() {
  const bc = breadcrumb([
    { name: "Anasayfa", url: "/" },
    { name: "Tedaviler", url: "/tedaviler" },
  ]);

  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tedavi Rehberleri — TurkaDoctor",
    description:
      "Saç ekimi, estetik cerrahi, diş, göz ve diğer tedaviler için tıbbi inceleyici onaylı bilgilendirme rehberleri.",
    url: `${SITE_URL}/tedaviler`,
    inLanguage: "tr-TR",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  const stats = procedures
    .map((p) => ({
      ...p,
      count:
        doctors.filter((d) => d.procedureSlugs.includes(p.slug)).length +
        clinics.filter((c) => c.procedures.includes(p.slug)).length,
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
          <li className="text-zinc-900">Tedaviler</li>
        </ol>
      </nav>

      <header className="rounded-xl border border-zinc-200 bg-white p-6 md:p-8">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl">
          Tedavi Rehberleri — Saç Ekimi, Estetik, Diş, Göz ve Daha Fazlası
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-700">
          <strong>Kısa cevap:</strong> {procedures.length} tedavi rehberi —
          her biri yöntemler, hazırlık, iyileşme dönemleri, risk ve
          komplikasyonlar, hekim seçim kriterleri bölümleriyle. Tıbbi
          inceleyici onaylı, kaynaklı ve güncel. Bilgilendirme amaçlıdır;
          tedavi kararı için hekiminize danışın.
        </p>
        <p className="mt-3 text-sm text-zinc-600">
          Her tedavi sayfasında o işlemi yapan doktor ve klinik dizini,
          şehir dağılımı ve sık sorulan sorular bulunur. Mevzuata uyumlu:
          fiyat, &quot;en iyi&quot; sıralama, garanti vaadi veya
          öncesi-sonrası fotoğraf yoktur.
        </p>
      </header>

      <div className="mt-6">
        <Disclaimer variant="muted">{ALPHABETICAL_DISCLAIMER}</Disclaimer>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((p) => (
          <Card key={p.slug} as="article">
            <h2 className="text-base font-semibold text-zinc-900">
              <Link href={`/tedaviler/${p.slug}`} className="hover:underline">
                {p.name}
              </Link>
            </h2>
            {p.description ? (
              <p className="mt-2 line-clamp-3 text-sm text-zinc-600">
                {p.description}
              </p>
            ) : null}
            {p.count > 0 ? (
              <p className="mt-3 text-xs text-zinc-500">
                {p.count} listing
              </p>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
