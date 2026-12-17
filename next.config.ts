import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone build — Docker image içine self-contained node server export eder.
  // .next/standalone klasörü + .next/static + public copy ile production çalışır.
  output: "standalone",
  async rewrites() {
    return [
      // SEO standart endpoint `/sitemap.xml` → sitemap index handler.
      // (app/sitemap.ts metadata route'u shard'ları /sitemap/<id>.xml'de
      // serve eder; index'i ayrı route ile sağlıyoruz.)
      {
        source: "/sitemap.xml",
        destination: "/sitemap-index",
      },
    ];
  },
  async redirects() {
    return [
      // Dr. Ali Çetinkaya — düzeltme: saç ekimi değil, plastik cerrahi
      {
        source: "/doktor/dr-ali-cetinkaya-sac-ekimi",
        destination: "/doktor/op-dr-ali-cetinkaya",
        permanent: true,
      },
    ];
  },
  async headers() {
    // Cloudflare Free plan Vary'de Accept-Encoding dışında değer varsa
    // HTML cache etmiyor (cache eligibility reddi). Next.js default:
    //   Vary: rsc, next-router-state-tree, next-router-prefetch,
    //         next-router-segment-prefetch, Accept-Encoding
    //
    // RSC prefetch'leri zaten `?_rsc=` query param ile ayrışır, CF cache
    // key'inde query string default dahildir. Yani Vary sadeleştirme
    // güvenli: her URL + query kombinasyonu ayrı cache entry alır.
    //
    // 2026-12-17 (CF cache rule konfigürasyonu sonrası).
    return [
      {
        source: "/:path*",
        headers: [{ key: "Vary", value: "Accept-Encoding" }],
      },
    ];
  },
};

export default nextConfig;
