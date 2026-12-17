import Link from "next/link";
import type { Metadata } from "next";

import { blogPosts } from "@/data/blog-posts";
import { specialties, findSpecialty } from "@/data";
import { Card } from "@/components/ui/card";
import { Disclaimer } from "@/components/ui/disclaimer";
import { Badge } from "@/components/ui/badge";

import { buildMetadata } from "@/lib/seo/metadata";
import { ALPHABETICAL_DISCLAIMER, SITE_URL, SITE_NAME } from "@/lib/seo/title";
import { breadcrumb, jsonLdScript } from "@/lib/seo/jsonld";
import { formatTrDate } from "@/lib/utils";

export const metadata: Metadata = buildMetadata({
  title: "Sağlık Rehberleri ve Tıbbi Bilgilendirme Blog",
  description:
    "Saç ekimi, estetik cerrahi, diş, göz ve tüm sağlık alanlarında tıbbi inceleyici onaylı rehberler, hekim seçim kriterleri, tedavi süreçleri.",
  path: "/blog",
});

const CATEGORY_LABELS: Record<string, string> = {
  "estetik-cerrahi": "Estetik Cerrahi",
  "sac-ekimi": "Saç Ekimi",
  "dis-hekimligi": "Diş Hekimliği",
  "goz-hastaliklari": "Göz Hastalıkları",
  "dermatoloji": "Dermatoloji",
  "kadin-hastaliklari-ve-dogum": "Kadın Hastalıkları",
  "ic-hastaliklari": "İç Hastalıkları",
  "ortopedi-ve-travmatoloji": "Ortopedi",
  "kardiyoloji": "Kardiyoloji",
  "cocuk-hastaliklari": "Pediatri",
  "psikiyatri": "Psikiyatri",
  "psikoloji": "Psikoloji",
  "kbb": "Kulak Burun Boğaz",
  "diyetisyen": "Beslenme ve Diyet",
  "fizik-tedavi": "Fizik Tedavi",
  "noroloji": "Nöroloji",
  "endokrinoloji": "Endokrinoloji",
  "ortodonti": "Ortodonti",
};

export default function BlogPage() {
  const sorted = [...blogPosts].sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  // En son 3 yazı — featured
  const featured = sorted.slice(0, 3);
  const rest = sorted.slice(3);

  // Kategori gruplaması (ilk relatedSpecialtySlug'a göre)
  const byCategory = new Map<string, typeof rest>();
  for (const p of rest) {
    const cat = p.relatedSpecialtySlugs?.[0] ?? "diger";
    const list = byCategory.get(cat) ?? [];
    list.push(p);
    byCategory.set(cat, list);
  }
  const categoryOrder = [...byCategory.keys()].sort((a, b) => {
    // Sabit sıra: yaygın branşlar başta
    const prefOrder = [
      "estetik-cerrahi",
      "sac-ekimi",
      "dis-hekimligi",
      "goz-hastaliklari",
      "dermatoloji",
      "kadin-hastaliklari-ve-dogum",
    ];
    const ai = prefOrder.indexOf(a);
    const bi = prefOrder.indexOf(b);
    if (ai === -1 && bi === -1) return a.localeCompare(b);
    if (ai === -1) return 1;
    if (bi === -1) return -1;
    return ai - bi;
  });

  const bc = breadcrumb([
    { name: "Anasayfa", url: "/" },
    { name: "Blog", url: "/blog" },
  ]);

  const itemListLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "TurkaDoctor Blog Yazıları",
    inLanguage: "tr-TR",
    itemListOrder: "https://schema.org/ItemListOrderDescending",
    numberOfItems: sorted.length,
    itemListElement: sorted.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_URL}/blog/${p.slug}`,
      name: p.title,
    })),
  };

  // CollectionPage schema — AI Overview için "bu sayfa koleksiyondur" sinyali
  const collectionLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "TurkaDoctor Sağlık Rehberleri",
    description:
      "Tıbbi inceleyici onaylı sağlık, tedavi ve hekim seçim rehberleri.",
    url: `${SITE_URL}/blog`,
    inLanguage: "tr-TR",
    isPartOf: {
      "@type": "WebSite",
      name: SITE_NAME,
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
    },
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(bc) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(collectionLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(itemListLd) }}
      />

      <nav aria-label="Site içi konum" className="mb-3 text-sm text-zinc-500">
        <ol className="flex flex-wrap items-center gap-1">
          <li><Link href="/" className="hover:text-zinc-700">Anasayfa</Link></li>
          <li aria-hidden>›</li>
          <li className="text-zinc-900">Blog</li>
        </ol>
      </nav>

      <header className="rounded-xl border border-zinc-200 bg-white p-6 md:p-8">
        <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900 md:text-4xl">
          Sağlık Rehberleri ve Tıbbi Bilgilendirme
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-700">
          <strong>Kısa cevap:</strong> TurkaDoctor blog; saç ekimi, estetik
          cerrahi, diş, göz ve tüm sağlık alanlarında tıbbi inceleyici onaylı
          rehberlerden oluşur. {sorted.length} yazı — her biri yazar + tıbbi
          inceleyici + güncelleme tarihi + kaynaklar ile. Bilgilendirme
          amaçlıdır, tıbbi tavsiye yerine geçmez.
        </p>
        <p className="mt-3 text-sm text-zinc-600">
          Hekim seçim rehberleri, tedavi süreçleri, iyileşme dönemleri, risk
          ve komplikasyon bilgileri — hepsi Sağlık Hizmetlerinde Tanıtım
          Yönetmeliği 2023 ile uyumlu.
        </p>
      </header>

      <div className="mt-6">
        <Disclaimer variant="muted">{ALPHABETICAL_DISCLAIMER}</Disclaimer>
      </div>

      {sorted.length === 0 ? (
        <div className="mt-12 rounded-xl border border-zinc-200 bg-white p-8 text-center">
          <p className="text-zinc-700">
            Blog yazıları yakında yayımlanacak.
          </p>
        </div>
      ) : (
        <>
          {/* Öne çıkan — son 3 yazı */}
          <section className="mt-10">
            <h2 className="text-xl font-semibold text-zinc-900">
              Son yayınlar
            </h2>
            <p className="mt-1 text-sm text-zinc-600">
              En güncel tıbbi inceleyici onaylı rehberler.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
              {featured.map((p) => (
                <Card key={p.slug} as="article">
                  <h3 className="text-base font-semibold text-zinc-900">
                    <Link href={`/blog/${p.slug}`} className="hover:underline">
                      {p.title}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-sm text-zinc-600">
                    {p.excerpt}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                    {p.medicalReviewerName ? (
                      <Badge variant="verified">✓ İnceleyici onaylı</Badge>
                    ) : null}
                    <span>{formatTrDate(p.publishedAt)}</span>
                  </div>
                </Card>
              ))}
            </div>
          </section>

          {/* Kategori bazlı liste */}
          {categoryOrder.map((cat) => {
            const items = byCategory.get(cat) ?? [];
            if (items.length === 0) return null;
            const label =
              CATEGORY_LABELS[cat] ??
              findSpecialty(cat)?.name ??
              "Diğer";
            const specialty = findSpecialty(cat);
            return (
              <section key={cat} className="mt-10" id={cat}>
                <div className="flex items-end justify-between">
                  <h2 className="text-xl font-semibold text-zinc-900">
                    {label} ({items.length})
                  </h2>
                  {specialty ? (
                    <Link
                      href={`/branslar/${specialty.slug}`}
                      className="text-sm font-medium text-sky-700 hover:underline"
                    >
                      {specialty.name} dizini →
                    </Link>
                  ) : null}
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {items.map((p) => (
                    <Card key={p.slug} as="article">
                      <h3 className="text-base font-semibold text-zinc-900">
                        <Link
                          href={`/blog/${p.slug}`}
                          className="hover:underline"
                        >
                          {p.title}
                        </Link>
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm text-zinc-600">
                        {p.excerpt}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                        {p.medicalReviewerName ? (
                          <Badge variant="verified">✓ İnceleyici</Badge>
                        ) : null}
                        <span>{formatTrDate(p.publishedAt)}</span>
                      </div>
                    </Card>
                  ))}
                </div>
              </section>
            );
          })}

          {/* Kategoriye hızlı atlama */}
          <section className="mt-12 rounded-xl border border-zinc-200 bg-white p-6">
            <h2 className="text-base font-semibold text-zinc-900">
              Hızlı kategori erişimi
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {categoryOrder.map((cat) => {
                const label =
                  CATEGORY_LABELS[cat] ??
                  findSpecialty(cat)?.name ??
                  "Diğer";
                return (
                  <a
                    key={cat}
                    href={`#${cat}`}
                    className="inline-flex items-center rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800 hover:bg-zinc-200"
                  >
                    {label}
                  </a>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
