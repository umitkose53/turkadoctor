import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

import {
  cities,
  specialties,
  findCity,
  findSpecialty,
  doctorsByCityAndSpecialty,
  clinicsByCityAndSpecialty,
  doctorsBySpecialty,
  clinicsBySpecialty,
  sortAlphabetical,
} from "@/data";
import {
  dtDoctorsByCityAndSpecialty,
  dtDoctorsBySpecialty,
} from "@/data/dt-doctors";

import { DoctorCard } from "@/components/listing/DoctorCard";
import { ClinicCard } from "@/components/listing/ClinicCard";
import { Disclaimer } from "@/components/ui/disclaimer";

import { buildMetadata } from "@/lib/seo/metadata";
import {
  ALPHABETICAL_DISCLAIMER,
  cityBranchDescription,
  cityBranchHeading,
  cityBranchTitle,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/title";
import {
  alphabeticalItemList,
  breadcrumb,
  collectionPageLd,
  jsonLdScript,
} from "@/lib/seo/jsonld";

type RouteParams = { sehir: string; bransh: string };

export async function generateStaticParams(): Promise<RouteParams[]> {
  const out: RouteParams[] = [];
  for (const city of cities) {
    for (const sp of specialties) {
      out.push({ sehir: city.slug, bransh: sp.slug });
    }
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { sehir, bransh } = await params;
  const city = findCity(sehir);
  const sp = findSpecialty(bransh);
  if (!city || !sp) return {};

  const doctorCount =
    doctorsByCityAndSpecialty(city.slug, sp.slug).length +
    dtDoctorsByCityAndSpecialty(city.slug, sp.slug).length;
  const clinicCount = clinicsByCityAndSpecialty(city.slug, sp.slug).length;
  const total = doctorCount + clinicCount;

  // Doorway koruma: <10 listing → noindex. 2026-12-17'de 5'ten 10'a sıkıldı
  // (HCU sonrası daha katı kalite eşiği — ince hub sayfaları Google'ın
  // genel site kalitesi algısını da bozuyor).
  return buildMetadata({
    title: cityBranchTitle({ city: city.name, branch: sp.name }),
    description: cityBranchDescription({
      city: city.name,
      branch: sp.name,
      count: total,
    }),
    path: `/${sehir}/${bransh}`,
    noindex: total < 10,
  });
}

export default async function CityBranchPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { sehir, bransh } = await params;
  const city = findCity(sehir);
  const sp = findSpecialty(bransh);
  if (!city || !sp) notFound();

  const curatedDoctors = doctorsByCityAndSpecialty(city.slug, sp.slug);
  const dtDoctors = dtDoctorsByCityAndSpecialty(city.slug, sp.slug);
  const seenSlugs = new Set(curatedDoctors.map((d) => d.slug));
  const dtUniq = dtDoctors.filter((d) => !seenSlugs.has(d.slug));
  const allDoctors = sortAlphabetical([...curatedDoctors, ...dtUniq]);

  // K-6 sayfalama — HTML payload'u küçük tutmak için ilk 50 doktor + 50 klinik.
  // Tüm doktorların URL'leri sitemap'te zaten Google'a tanıtılıyor.
  const DISPLAY_LIMIT = 50;
  const doctors = allDoctors.slice(0, DISPLAY_LIMIT);
  const remainingDoctors = Math.max(0, allDoctors.length - DISPLAY_LIMIT);
  const allClinics = sortAlphabetical(
    clinicsByCityAndSpecialty(city.slug, sp.slug),
  );
  const clinics = allClinics.slice(0, DISPLAY_LIMIT);
  const remainingClinics = Math.max(0, allClinics.length - DISPLAY_LIMIT);
  const total = allDoctors.length + allClinics.length;

  // İlçe dağılımı (curated + DT birleşik) — SEO uzun-kuyruk fırsatı
  // "istanbul şişli estetik cerrah" gibi lokal aramalar için
  const districtCounts = new Map<string, number>();
  for (const d of allDoctors) {
    if (!d.districtSlug) continue;
    districtCounts.set(d.districtSlug, (districtCounts.get(d.districtSlug) ?? 0) + 1);
  }
  const districtList = [...districtCounts.entries()]
    .map(([slug, count]) => ({
      slug,
      name:
        slug.charAt(0).toLocaleUpperCase("tr-TR") +
        slug.slice(1).replace(/-/g, " "),
      count,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 16);

  // Aynı branş, farklı şehirler — top 6
  const relatedCities = cities
    .filter((c) => c.slug !== city.slug)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      count:
        doctorsByCityAndSpecialty(c.slug, sp.slug).length +
        dtDoctorsByCityAndSpecialty(c.slug, sp.slug).length +
        clinicsByCityAndSpecialty(c.slug, sp.slug).length,
    }))
    .filter((c) => c.count >= 5)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Aynı şehir, farklı branşlar — top 6
  const allCitySpecialties = specialties
    .filter((s) => s.slug !== sp.slug)
    .map((s) => ({
      slug: s.slug,
      name: s.name,
      count:
        doctorsByCityAndSpecialty(city.slug, s.slug).length +
        dtDoctorsByCityAndSpecialty(city.slug, s.slug).length +
        clinicsByCityAndSpecialty(city.slug, s.slug).length,
    }))
    .filter((s) => s.count >= 5)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Türkiye genel toplam (branş) — "şehre göre dağılım" bilgisi için
  const nationalTotal =
    doctorsBySpecialty(sp.slug).length +
    dtDoctorsBySpecialty(sp.slug).length +
    clinicsBySpecialty(sp.slug).length;

  const heading = cityBranchHeading({ city: city.name, branch: sp.name });
  const path = `/${sehir}/${bransh}`;

  const bc = breadcrumb([
    { name: "Anasayfa", url: "/" },
    { name: city.name, url: `/${city.slug}` },
    { name: sp.name, url: path },
  ]);

  const itemList = alphabeticalItemList({
    name: heading,
    items: [
      ...doctors.map((d) => ({
        name: `${d.titlePrefix ?? "Dr."} ${d.fullName}`,
        url: `/doktor/${d.slug}`,
      })),
      ...clinics.map((c) => ({
        name: c.name,
        url: `/klinik/${c.slug}`,
      })),
    ],
  });

  const collection = collectionPageLd({
    name: heading,
    description: cityBranchDescription({
      city: city.name,
      branch: sp.name,
      count: total,
    }),
    url: path,
    about: { name: city.name, type: "City" },
  });

  // MedicalWebPage — E-E-A-T sinyali, dateModified + reviewer
  const medicalWebPageLd = sp.lastReviewedAt
    ? {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage",
        headline: heading,
        description: cityBranchDescription({
          city: city.name,
          branch: sp.name,
          count: total,
        }),
        url: `${SITE_URL}${path}`,
        inLanguage: "tr-TR",
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        reviewedBy: sp.medicalReviewerName
          ? { "@type": "Person", name: sp.medicalReviewerName }
          : undefined,
        dateModified: sp.lastReviewedAt,
        lastReviewed: sp.lastReviewedAt,
        about: { "@type": "MedicalSpecialty", name: sp.name },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "#hub-intro"],
        },
      }
    : null;

  // FAQ — branş datasından devşir, 4 ile sınırla
  const faqLd =
    sp.faq && sp.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: "tr-TR",
          mainEntity: sp.faq.slice(0, 4).map((q) => ({
            "@type": "Question",
            name: q.question,
            acceptedAnswer: { "@type": "Answer", text: q.answer },
          })),
        }
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(bc) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(collection) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(itemList) }}
      />
      {medicalWebPageLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(medicalWebPageLd) }}
        />
      ) : null}
      {faqLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(faqLd) }}
        />
      ) : null}

      {/* Breadcrumb */}
      <nav
        aria-label="Site içi konum"
        className="mb-3 text-sm text-zinc-500"
      >
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link href="/" className="hover:text-zinc-700">
              Anasayfa
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li>
            <Link href={`/${city.slug}`} className="hover:text-zinc-700">
              {city.name}
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li className="text-zinc-900">{sp.name}</li>
        </ol>
      </nav>

      {/* H1 (her zaman nötr — mevzuat) */}
      <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900">
        {heading}
      </h1>
      <p className="mt-1 text-sm text-zinc-600">
        {total} listing · alfabetik sırada
      </p>

      {/* TL;DR — AI search için Kısa cevap */}
      <p
        id="hub-intro"
        className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 text-base leading-relaxed text-zinc-800"
      >
        <strong>Kısa cevap:</strong> {city.name} ilinde {sp.name} alanında
        hizmet veren {allDoctors.length} doktor ve {allClinics.length}{" "}
        klinik profili TTB sicil ve SB ruhsat doğrulamalı olarak alfabetik
        sırayla listelenmiştir. TurkaDoctor sıralama ve tıbbi reklam yapmaz;
        içerik bilgilendirme amaçlıdır.
      </p>

      <div className="mt-4">
        <Disclaimer variant="muted">{ALPHABETICAL_DISCLAIMER}</Disclaimer>
      </div>

      {/* Doktorlar */}
      {doctors.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900">
            Doktorlar ({allDoctors.length})
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {doctors.map((d) => (
              <DoctorCard key={d.slug} doctor={d} />
            ))}
          </div>
          {remainingDoctors > 0 ? (
            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
              <strong>{remainingDoctors}</strong> doktor daha listede.{" "}
              {sp.name} branşında {city.name} ilçeleri için daha dar bir arama
              yapmak isterseniz aşağıdaki ilçe filtresinden faydalanabilirsiniz.
              Tüm doktorlar arama motorlarında indekslenmektedir.
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Klinikler */}
      {clinics.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-zinc-900">
            Klinikler ({allClinics.length})
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {clinics.map((c) => (
              <ClinicCard key={c.slug} clinic={c} />
            ))}
          </div>
          {remainingClinics > 0 ? (
            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
              <strong>{remainingClinics}</strong> klinik daha listede.
            </div>
          ) : null}
        </section>
      ) : null}

      {total === 0 ? (
        <Disclaimer variant="warning" className="mt-8">
          Bu kombinasyon için henüz doğrulanmış listing yok. Yakın branş veya
          şehir için aşağıdaki linkleri deneyebilirsiniz.
        </Disclaimer>
      ) : null}

      {/* Branş hakkında — city context'li */}
      <section className="mt-12 rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-zinc-900">
          {city.name}&apos;da {sp.name}
        </h2>
        <div className="mt-3 space-y-3 text-base leading-relaxed text-zinc-800">
          <p>
            {sp.intro ??
              sp.description ??
              `${sp.name}; tıbbın özel uzmanlık alanlarından biridir.`}
          </p>
          <p>
            Bu sayfada {city.name} il sınırları içinde {sp.name} alanında hizmet
            veren <strong>{allDoctors.length} doktor</strong> ve{" "}
            <strong>{allClinics.length} klinik</strong> alfabetik sırayla
            listelenir. Türkiye genelinde aynı branşta toplam{" "}
            <strong>{nationalTotal} profil</strong> bulunmaktadır.
          </p>
          <p>
            Listede yer alan tüm profiller; Türk Tabipleri Birliği (TTB) sicil
            numarası, Sağlık Bakanlığı ruhsatı ve — varsa — uluslararası
            akreditasyonlar (JCI, ISO 9001, Temos) üzerinden doğrulanır. Fiyat
            bilgisi, kampanya veya sıralama bu platformda yayımlanmaz; tüm
            listeler alfabetiktir ve içerik bilgilendirme amaçlıdır.
          </p>
        </div>
      </section>

      {/* Hekim seçim rehberi */}
      <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-zinc-900">
          {sp.name} hekimi seçerken dikkat edilmesi gerekenler
        </h2>
        <ul className="mt-4 space-y-2 text-base leading-relaxed text-zinc-800">
          <li>
            <strong>TTB sicil kontrolü:</strong> Hekimin Türk Tabipleri Birliği
            sicil numarasının aktif olduğundan emin olun. Bu sayfadaki her
            doktor profilinde sicil doğrulama tarihi görünür.
          </li>
          <li>
            <strong>Uzmanlık belgesi:</strong> {sp.name} alanında aktif uzmanlık
            belgesi ve çalıştığı kurum bilgileri profilde yer alır.
          </li>
          <li>
            <strong>Klinik akreditasyonları:</strong> Hastane veya klinik
            tercihinde SB ruhsatı dışında JCI, ISO 9001 veya Temos gibi
            uluslararası akreditasyonları değerlendirin.
          </li>
          <li>
            <strong>Çoklu kaynak yorumlar:</strong> Tek bir platform yerine
            Google, Trustpilot, WhatClinic gibi birden fazla kaynağın
            sinyallerini karşılaştırın. TurkaDoctor profillerinde bu
            kaynakların bağlantıları yer alır.
          </li>
          <li>
            <strong>Komplikasyon ve risk şeffaflığı:</strong> Tedavi
            kararı öncesinde hekim ile risk, iyileşme süreci ve alternatifler
            hakkında detaylı görüşmek — garantili sonuç vaadinden kaçınmak
            önemlidir.
          </li>
        </ul>
        <p className="mt-4 text-xs text-zinc-500">
          Bu kriterler bilgilendirme amaçlıdır; tedavi kararları için
          hekiminize danışın.
        </p>
      </section>

      {/* SSS — sp.faq devşirilmiş */}
      {sp.faq && sp.faq.length > 0 ? (
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-zinc-900">
            {sp.name} hakkında sık sorulan sorular
          </h2>
          <div className="mt-4 space-y-3">
            {sp.faq.slice(0, 4).map((q, i) => (
              <details
                key={i}
                className="group rounded-lg border border-zinc-200 bg-zinc-50 p-4 open:bg-white"
              >
                <summary className="cursor-pointer list-none text-sm font-semibold text-zinc-900 group-open:text-sky-700">
                  <span aria-hidden className="mr-2">
                    ›
                  </span>
                  {q.question}
                </summary>
                <div className="mt-2 text-sm leading-relaxed text-zinc-700">
                  {q.answer.split("\n\n").map((para, j) => (
                    <p key={j} className={j > 0 ? "mt-2" : undefined}>
                      {para}
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {/* İlçe dağılımı */}
      {districtList.length > 1 ? (
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-zinc-900">
            {city.name} ilçelerinde {sp.name}
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            {city.name} genelinde ilçe bilgisi girilmiş hekimlerin
            dağılımı ({districtList.length} ilçe).
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {districtList.map((d) => (
              <span
                key={d.slug}
                className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-800"
              >
                <span className="font-medium">{d.name}</span>
                <span className="text-zinc-500">· {d.count}</span>
              </span>
            ))}
          </div>
        </section>
      ) : null}

      {/* Aynı branş diğer şehirler */}
      {relatedCities.length > 0 ? (
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-zinc-900">
            Diğer şehirlerde {sp.name}
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            {sp.name} alanında en fazla profil bulunan diğer şehirler.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
            {relatedCities.map((c) => (
              <Link
                key={c.slug}
                href={`/${c.slug}/${sp.slug}`}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm hover:border-zinc-300 hover:bg-zinc-50"
              >
                <span className="font-medium text-zinc-800">{c.name}</span>
                <span className="text-xs text-zinc-500">{c.count}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Aynı şehir diğer branşlar */}
      {allCitySpecialties.length > 0 ? (
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-zinc-900">
            {city.name}&apos;da öne çıkan diğer branşlar
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6">
            {allCitySpecialties.map((s) => (
              <Link
                key={s.slug}
                href={`/${city.slug}/${s.slug}`}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm hover:border-zinc-300 hover:bg-zinc-50"
              >
                <span className="font-medium text-zinc-800">{s.name}</span>
                <span className="text-xs text-zinc-500">{s.count}</span>
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-zinc-600">
            <Link
              href={`/${city.slug}`}
              className="text-sky-700 hover:underline"
            >
              {city.name} tüm branşları →
            </Link>
            {" · "}
            <Link
              href={`/branslar/${sp.slug}`}
              className="text-sky-700 hover:underline"
            >
              Türkiye geneli {sp.name} →
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}
