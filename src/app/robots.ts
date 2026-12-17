import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo/title";

export default function robots(): MetadataRoute.Robots {
  // Tek standart endpoint: /sitemap.xml (sitemap index).
  // Bu index içinde /sitemap/<id>.xml shard URL'leri var.
  //
  // AI tool bağlamı için ek dosya: /llms.txt — site tanıtımı + önemli
  // sayfaların listesi. Perplexity, Claude, ChatGPT citation gibi
  // inference-time araçlar için faydalı.
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/profili-duzelt", "/yorum-itiraz"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
