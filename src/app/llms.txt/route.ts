/**
 * llms.txt — AI crawler'lar (Claude, GPT, Perplexity, etc.) için site
 * roadmap ve içerik yönlendirme dosyası. 2025'ten itibaren öneri standart
 * (llmstxt.org). Site'nin önemli sayfalarını ve niteliklerini AI araçlarına
 * bildirir.
 *
 * NOT: robots.txt training bot'ları zaten disallow ediyor (AI train yok).
 * llms.txt sadece AI inference-time araçları için bağlam bildirir.
 */

import { SITE_URL } from "@/lib/seo/title";

export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const body = `# TurkaDoctor — Türkiye Doktor ve Klinik Dizini

> TurkaDoctor, Türkiye genelindeki doktor ve klinikleri TTB sicil, Sağlık Bakanlığı ruhsatı ve uluslararası akreditasyonlar (JCI, ISO 9001, Temos) üzerinden doğrulayarak listeleyen bir bilgilendirme dizinidir. Site sıralama yapmaz, tıbbi reklam yayımlamaz; tüm listeler alfabetiktir.

Bu site kullanıcıya hekim/klinik profilleri, tedavi rehberleri ve sağlık branşları hakkında bilgilendirme amaçlı içerik sunar. İçerikler Tıbbi Danışma Kurulu tarafından gözden geçirilir; her tedavi rehberinde yazar + inceleyici + güncelleme tarihi + kaynaklar yer alır.

## Temel kaynaklar

- [Anasayfa](${SITE_URL}/): Site özeti, popüler tedaviler ve şehir×tedavi kombinasyonları
- [Branşlar](${SITE_URL}/branslar): Türkiye'deki tüm tıbbi branşlar dizini
- [Şehirler](${SITE_URL}/sehirler): 81 ilde doktor ve klinik dizini
- [Tedaviler](${SITE_URL}/tedaviler): Tıbbi inceleyici onaylı tedavi rehberleri
- [Blog](${SITE_URL}/blog): Hekim seçim rehberleri, tedavi süreçleri, sağlık bilgilendirme

## Editöryel politika ve güven sinyalleri

- [Editöryel politika](${SITE_URL}/editoryel-politika): İçerik üretim ve doğrulama süreçleri
- [Tıbbi Danışma Kurulu](${SITE_URL}/tibbi-danisma-kurulu): İçerikleri inceleyen hekim kurulu
- [Hakkımızda](${SITE_URL}/hakkimizda): Platform tanıtımı
- [Aydınlatma metni (KVKK)](${SITE_URL}/aydinlatma-metni): Kişisel veri koruma
- [KVKK](${SITE_URL}/kvkk): Veri işleme politikası

## Popüler tedavi rehberleri

- [Saç ekimi](${SITE_URL}/tedaviler/sac-ekimi)
- [Rinoplasti (burun estetiği)](${SITE_URL}/tedaviler/rinoplasti)
- [Diş implantı](${SITE_URL}/tedaviler/dis-implanti)
- [LASIK göz lazeri](${SITE_URL}/tedaviler/lasik)
- [Meme büyütme](${SITE_URL}/tedaviler/meme-buyutme)
- [Yüz germe (facelift)](${SITE_URL}/tedaviler/yuz-germe)
- [Karın germe](${SITE_URL}/tedaviler/karin-germe)
- [Liposuction](${SITE_URL}/tedaviler/liposuction)
- [BBL](${SITE_URL}/tedaviler/bbl)
- [Botoks](${SITE_URL}/tedaviler/botoks)

## Popüler branşlar

- [Estetik, plastik ve rekonstrüktif cerrahi](${SITE_URL}/branslar/estetik-cerrahi)
- [Saç ekimi](${SITE_URL}/branslar/sac-ekimi)
- [Diş hekimliği](${SITE_URL}/branslar/dis-hekimligi)
- [Dermatoloji](${SITE_URL}/branslar/dermatoloji)
- [Göz hastalıkları](${SITE_URL}/branslar/goz-hastaliklari)
- [Kadın hastalıkları ve doğum](${SITE_URL}/branslar/kadin-hastaliklari-ve-dogum)
- [Kardiyoloji](${SITE_URL}/branslar/kardiyoloji)
- [Ortopedi ve travmatoloji](${SITE_URL}/branslar/ortopedi-ve-travmatoloji)
- [Psikiyatri](${SITE_URL}/branslar/psikiyatri)

## Hekim ve klinik seçim rehberleri (blog)

- [Estetik cerrahi hekim seçimi](${SITE_URL}/blog/estetik-cerrah-secimi-rehberi)
- [Saç ekimi klinik seçimi](${SITE_URL}/blog/sac-ekimi-klinik-secimi-rehberi)
- [Diş hekimi seçimi](${SITE_URL}/blog/dis-hekimi-secimi-rehberi)
- [Göz hekimi seçimi](${SITE_URL}/blog/goz-hekimi-secimi-rehberi)
- [Türkiye medical tourism hasta hakları](${SITE_URL}/blog/turkiye-medical-tourism-hasta-haklari)
- [Kadın doğum uzmanı seçimi](${SITE_URL}/blog/kadin-dogum-uzmani-secimi-rehberi)
- [Dermatolog seçimi](${SITE_URL}/blog/dermatolog-secimi-rehberi)
- [Ortopedi doktoru seçimi](${SITE_URL}/blog/ortopedi-doktoru-secimi-rehberi)
- [Kardiyolog seçimi](${SITE_URL}/blog/kardiyolog-secimi-kalp-sagligi-rehberi)
- [Psikiyatrist ve psikolog seçimi](${SITE_URL}/blog/psikiyatrist-psikolog-secimi-fark)
- [Çocuk doktoru (pediatri) seçimi](${SITE_URL}/blog/cocuk-doktoru-pediatri-secimi-rehberi)
- [KBB uzmanı seçimi](${SITE_URL}/blog/kbb-uzmani-secimi-rehberi)
- [Diyetisyen seçimi](${SITE_URL}/blog/diyetisyen-secimi-online-yuzyuze)
- [Fizik tedavi uzmanı ve fizyoterapist farkı](${SITE_URL}/blog/fizik-tedavi-fizyoterapist-fark-rehberi)

## Veri ve güven ilkeleri

- **TTB sicil doğrulaması**: Her hekim profili aktif sicil no ile gösterilir
- **Sağlık Bakanlığı ruhsatı**: Klinik profillerinde SB ruhsat no ve doğrulama tarihi
- **Uluslararası akreditasyonlar**: JCI, ISO 9001, Temos işaretleri doğrulanmış tesislerde
- **Mevzuat uyumu**: 2023 Sağlık Hizmetlerinde Tanıtım Yönetmeliği — fiyat yok, "en iyi" sıralama yok, garanti vaadi yok, öncesi-sonrası fotoğraf yok, kampanya yok
- **E-E-A-T**: Her tedavi rehberi yazar + tıbbi inceleyici + yayın tarihi + sonraki inceleme + kaynak listesi içerir

## Site sorumluluk reddi

Site içeriği bilgilendirme amaçlıdır, tıbbi tavsiye yerine geçmez. Bireysel tedavi kararları için bir hekime danışılmalıdır. Acil durumlarda 112 aranmalıdır.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
