import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Middleware — Cloudflare Free plan HTML cache eligibility fix.
 *
 * Next.js 16 RSC Vary header'ı default olarak şöyle set eder:
 *   Vary: rsc, next-router-state-tree, next-router-prefetch,
 *         next-router-segment-prefetch, Accept-Encoding
 *
 * CF Free plan HTML cache ineligible yapar çünkü Vary'de Accept-Encoding
 * dışında değerler var. next.config.ts headers() ile override çalışmıyor
 * (RSC Vary response pipeline'ında internal set ediliyor). Middleware
 * runtime'da response.headers.set() ile zorla üzerine yazılır.
 *
 * RSC prefetch'leri zaten `?_rsc=...` query param ile ayrışır, CF cache
 * key'inde query string dahildir — ayrı cache entry alır. Vary sadeleştirme
 * güvenli.
 *
 * 2026-12-18 (CF cache aktif hale getirmek için).
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();
  const path = request.nextUrl.pathname;

  // Form / dinamik endpoint'lere dokunma — CF Cache Rule zaten exclude ediyor
  // ama defansif.
  const excluded = [
    "/api/",
    "/_next/",
    "/profili-duzelt",
    "/profili-talep-et",
    "/yorum-itiraz",
    "/ara",
    "/giris",
    "/hesap",
    "/admin",
  ];
  if (excluded.some((p) => path.startsWith(p))) {
    return response;
  }

  response.headers.set("Vary", "Accept-Encoding");
  return response;
}

// Statik asset'leri ve API'yi matcher'dan hariç tut (performance)
export const config = {
  matcher: [
    // Tüm path'ler hariç _next/static, _next/image, favicon, api
    "/((?!api|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|sitemap|llms.txt|opengraph-image|icon|apple-icon).*)",
  ],
};
