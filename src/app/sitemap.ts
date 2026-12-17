import type { MetadataRoute } from "next";

import {
  cities,
  specialties,
  procedures,
  doctors,
  clinics,
} from "@/data";
import { blogPosts } from "@/data/blog-posts";
import { SITE_URL } from "@/lib/seo/title";

/**
 * Sharded sitemap (Google 50.000 URL / dosya limiti).
 *
 * Shard 0 = curated (statik sayfa, şehir, branş, tedavi, klinik, curated doktor)
 * Shard 1 = blog yazıları (Google blog için weekly changefreq + priority 0.7)
 *
 * 2026-12-17: DT havuzu (~160K) sitemap'ten çıkarıldı. Audit sonucu
 * sayfaların %100'ü thin content (procedureSlugs/clinicSlugs/signals boş)
 * → 2026-06-07 HCU vurduğu profil. Google'a aktif tanıtım kesildi; DT
 * doktor sayfaları ayrıca noindex,follow ile işaretli (doktor/[slug]/page.tsx).
 * Crawl discovery iç linklerden mümkün; ama kalite sinyalini bozmaz.
 *
 * Next.js her shard'ı `/sitemap/<id>.xml` olarak üretir; `/sitemap.xml` ise
 * sitemap index (sitemap-index/route.ts).
 */

const CURATED_SHARD_ID = 0;
const BLOG_SHARD_ID = 1;

export async function generateSitemaps(): Promise<{ id: number }[]> {
  return [{ id: CURATED_SHARD_ID }, { id: BLOG_SHARD_ID }];
}

// Build-time sabit lastModified. Her request'te `new Date()` döndürmek
// Google'a "her sayfa güncel" diye yalan söyler, güven sinyali bozar.
// ISR revalidate ile 1 saatte bir yeniden derlenir ama tarih build'e bağlı.
const BUILD_TIME = new Date();

export default async function sitemap({
  id,
}: {
  id: Promise<number>;
}): Promise<MetadataRoute.Sitemap> {
  // Next.js 16: `id` Promise olarak geliyor (params API uyumluluğu).
  const resolvedId = await id;
  const numId =
    typeof resolvedId === "string" ? parseInt(resolvedId, 10) : resolvedId;

  if (numId === BLOG_SHARD_ID) return blogSitemap(BUILD_TIME);
  return curatedSitemap(BUILD_TIME);
}

/** Blog sitemap — Google'a blog yazılarını ayrı sinyal olarak tanıtır. */
function blogSitemap(now: Date): MetadataRoute.Sitemap {
  const blogIndex: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
  const posts: MetadataRoute.Sitemap = blogPosts.map((p) => ({
    url: `${SITE_URL}/blog/${p.slug}`,
    lastModified: new Date(p.lastReviewedAt ?? p.publishedAt),
    changeFrequency: "monthly",
    priority: 0.7,
  }));
  return [...blogIndex, ...posts];
}

function curatedSitemap(now: Date): MetadataRoute.Sitemap {
  const staticPaths: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/branslar`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/sehirler`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/tedaviler`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    // /blog ve /blog/[slug] artık shard 1 (blog sitemap) içinde
    { url: `${SITE_URL}/hakkimizda`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/tibbi-danisma-kurulu`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/editoryel-politika`, lastModified: now, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/iletisim`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/kvkk`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/aydinlatma-metni`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/cerez-politikasi`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
  ];

  const cityPaths: MetadataRoute.Sitemap = cities.map((c) => ({
    url: `${SITE_URL}/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const branchPaths: MetadataRoute.Sitemap = specialties.map((s) => ({
    url: `${SITE_URL}/branslar/${s.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const cityBranchPaths: MetadataRoute.Sitemap = [];
  for (const c of cities) {
    for (const s of specialties) {
      const hasContent =
        doctors.some(
          (d) =>
            d.citySlug === c.slug && d.specialtySlugs.includes(s.slug),
        ) ||
        clinics.some(
          (cl) =>
            cl.citySlug === c.slug && cl.specialties.includes(s.slug),
        );
      if (!hasContent) continue;
      cityBranchPaths.push({
        url: `${SITE_URL}/${c.slug}/${s.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      });
    }
  }

  const procedurePaths: MetadataRoute.Sitemap = procedures.map((p) => ({
    url: `${SITE_URL}/tedaviler/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  // Prosedür × şehir sayfaları — high-intent long-tail ("istanbul rinoplasti")
  const procedureCityPaths: MetadataRoute.Sitemap = [];
  for (const p of procedures) {
    for (const c of cities) {
      procedureCityPaths.push({
        url: `${SITE_URL}/tedaviler/${p.slug}/${c.slug}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  }

  const doctorPaths: MetadataRoute.Sitemap = doctors.map((d) => ({
    url: `${SITE_URL}/doktor/${d.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const clinicPaths: MetadataRoute.Sitemap = clinics.map((c) => ({
    url: `${SITE_URL}/klinik/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [
    ...staticPaths,
    ...cityPaths,
    ...branchPaths,
    ...cityBranchPaths,
    ...procedurePaths,
    ...procedureCityPaths,
    ...doctorPaths,
    ...clinicPaths,
  ];
}
