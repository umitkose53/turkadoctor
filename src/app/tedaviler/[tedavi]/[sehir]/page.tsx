import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";

import {
  cities,
  procedures,
  findCity,
  findProcedure,
  findSpecialty,
  doctorsByCityAndSpecialty,
  clinicsByCityAndSpecialty,
  sortAlphabetical,
} from "@/data";
import { dtDoctorsByCityAndSpecialty } from "@/data/dt-doctors";

import { DoctorCard } from "@/components/listing/DoctorCard";
import { ClinicCard } from "@/components/listing/ClinicCard";
import { Disclaimer } from "@/components/ui/disclaimer";

import { buildMetadata } from "@/lib/seo/metadata";
import {
  ALPHABETICAL_DISCLAIMER,
  MEDICAL_INFO_DISCLAIMER,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/title";
import {
  alphabeticalItemList,
  breadcrumb,
  collectionPageLd,
  jsonLdScript,
  medicalProcedureLd,
} from "@/lib/seo/jsonld";

type RouteParams = { tedavi: string; sehir: string };

/**
 * Şehir × Tedavi route'u. "İstanbul rinoplasti", "Ankara saç ekimi" gibi
 * high-intent sorgular için uzun-kuyruk sayfa. Prosedür → branş map ile
 * curated + DT hekimler filtrelenir. 2026-12-17 eklendi (GSC jenerik
 * sorgu boşluğunu kapatmak için).
 */
export async function generateStaticParams(): Promise<RouteParams[]> {
  const out: RouteParams[] = [];
  for (const p of procedures) {
    for (const c of cities) {
      out.push({ tedavi: p.slug, sehir: c.slug });
    }
  }
  return out;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { tedavi, sehir } = await params;
  const p = findProcedure(tedavi);
  const city = findCity(sehir);
  if (!p || !city) return {};

  const specialty = findSpecialty(p.specialtySlug);
  const docCount = specialty
    ? doctorsByCityAndSpecialty(city.slug, specialty.slug).length +
      dtDoctorsByCityAndSpecialty(city.slug, specialty.slug).length
    : 0;
  const clinicCount = specialty
    ? clinicsByCityAndSpecialty(city.slug, specialty.slug).length
    : 0;
  const total = docCount + clinicCount;

  const procShort = p.name.replace(/ \(.+\)$/, "");
  return buildMetadata({
    title: `${city.name} ${procShort} Yapan Doktor ve Klinikler`,
    description:
      `${city.name} ilinde ${procShort} yapan hekim ve kliniklerin alfabetik dizini. ` +
      `${total} profil. TTB sicil ve sertifika doğrulamalı, bilgilendirme amaçlıdır.`,
    path: `/tedaviler/${tedavi}/${sehir}`,
    // Prosedür+şehir thin olursa noindex. 5 listing eşiği.
    noindex: total < 5,
  });
}

export default async function TreatmentCityPage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { tedavi, sehir } = await params;
  const p = findProcedure(tedavi);
  const city = findCity(sehir);
  if (!p || !city) notFound();

  const specialty = findSpecialty(p.specialtySlug);
  if (!specialty) notFound();

  const procShort = p.name.replace(/ \(.+\)$/, "");

  // Branş bazlı filtre (doktorun specialty match'i yeterli — prosedür
  // atama her doktorda yok, ama branştaysa yapma yetkisi var)
  const curatedDoctors = doctorsByCityAndSpecialty(city.slug, specialty.slug);
  const dtDoctors = dtDoctorsByCityAndSpecialty(city.slug, specialty.slug);
  const seenSlugs = new Set(curatedDoctors.map((d) => d.slug));
  const dtUniq = dtDoctors.filter((d) => !seenSlugs.has(d.slug));

  // procedureSlugs'ında bu prosedürü listeyen curated doktorları başa al
  const explicitProcDocs = curatedDoctors.filter((d) =>
    d.procedureSlugs.includes(tedavi),
  );
  const otherCuratedDocs = curatedDoctors.filter(
    (d) => !d.procedureSlugs.includes(tedavi),
  );
  const allDoctors = [
    ...sortAlphabetical(explicitProcDocs),
    ...sortAlphabetical(otherCuratedDocs),
    ...sortAlphabetical(dtUniq),
  ];

  const DISPLAY_LIMIT = 50;
  const doctors = allDoctors.slice(0, DISPLAY_LIMIT);
  const remainingDoctors = Math.max(0, allDoctors.length - DISPLAY_LIMIT);

  const allClinics = sortAlphabetical(
    clinicsByCityAndSpecialty(city.slug, specialty.slug),
  );
  const clinics = allClinics.slice(0, DISPLAY_LIMIT);
  const remainingClinics = Math.max(0, allClinics.length - DISPLAY_LIMIT);
  const total = allDoctors.length + allClinics.length;

  // Diğer şehirlerde aynı prosedür — top 8
  const relatedCities = cities
    .filter((c) => c.slug !== city.slug)
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      count:
        doctorsByCityAndSpecialty(c.slug, specialty.slug).length +
        dtDoctorsByCityAndSpecialty(c.slug, specialty.slug).length +
        clinicsByCityAndSpecialty(c.slug, specialty.slug).length,
    }))
    .filter((c) => c.count >= 5)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Aynı branş diğer prosedürler — aynı şehir
  const relatedProcedures = procedures
    .filter((pp) => pp.slug !== tedavi && pp.specialtySlug === p.specialtySlug)
    .slice(0, 8);

  const path = `/tedaviler/${tedavi}/${sehir}`;
  const heading = `${city.name}'da ${p.name} Yapan Doktor ve Klinikler`;

  const bc = breadcrumb([
    { name: "Anasayfa", url: "/" },
    { name: "Tedaviler", url: "/tedaviler" },
    { name: p.name, url: `/tedaviler/${tedavi}` },
    { name: city.name, url: path },
  ]);

  const itemList = alphabeticalItemList({
    name: heading,
    items: [
      ...doctors.map((d) => ({
        name: `${d.titlePrefix ?? "Dr."} ${d.fullName}`,
        url: `/doktor/${d.slug}`,
      })),
      ...clinics.map((c) => ({ name: c.name, url: `/klinik/${c.slug}` })),
    ],
  });

  const collection = collectionPageLd({
    name: heading,
    description: `${city.name} ilinde ${p.name} dizini — ${total} profil.`,
    url: path,
    about: { name: p.name, type: "MedicalProcedure" },
  });

  const procedureLd = medicalProcedureLd({
    name: p.name,
    description: p.intro ?? p.description,
    slug: p.slug,
    howPerformed:
      p.process?.join(" ") || p.methods?.map((m) => m.name).join(", "),
    preparation: p.preparation?.join(" "),
    followup: p.recovery
      ?.map((r) => `${r.period}: ${r.description}`)
      .join(" "),
    indication: p.candidates,
    contraindication: p.notCandidates,
    seriousAdverseOutcome: p.risks,
  });

  const medicalWebPageLd = p.lastReviewedAt
    ? {
        "@context": "https://schema.org",
        "@type": "MedicalWebPage",
        headline: heading,
        description: `${city.name} ilinde ${p.name} dizini.`,
        url: `${SITE_URL}${path}`,
        inLanguage: "tr-TR",
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        reviewedBy: p.medicalReviewerName
          ? { "@type": "Person", name: p.medicalReviewerName }
          : undefined,
        dateModified: p.lastReviewedAt,
        lastReviewed: p.lastReviewedAt,
        about: { "@type": "MedicalProcedure", name: p.name },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["h1", "#hub-intro"],
        },
      }
    : null;

  const faqLd =
    p.faq && p.faq.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          inLanguage: "tr-TR",
          mainEntity: p.faq.slice(0, 4).map((q) => ({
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(procedureLd) }}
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
            <Link href="/tedaviler" className="hover:text-zinc-700">
              Tedaviler
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li>
            <Link
              href={`/tedaviler/${tedavi}`}
              className="hover:text-zinc-700"
            >
              {p.name}
            </Link>
          </li>
          <li aria-hidden>›</li>
          <li className="text-zinc-900">{city.name}</li>
        </ol>
      </nav>

      <h1 className="text-balance text-3xl font-semibold tracking-tight text-zinc-900">
        {heading}
      </h1>
      <p className="mt-1 text-sm text-zinc-600">
        {total} listing · alfabetik sırada
      </p>

      {/* TL;DR — AI search için */}
      <p
        id="hub-intro"
        className="mt-4 rounded-xl border border-zinc-200 bg-white p-4 text-base leading-relaxed text-zinc-800"
      >
        <strong>Kısa cevap:</strong> {city.name} ilinde {p.name} yapan{" "}
        {allDoctors.length} doktor ve {allClinics.length} klinik profili
        alfabetik dizin. Hekimler {specialty.name} branşındandır; profilde{" "}
        {p.name} belirten hekimler başa alınmıştır.{" "}
        {p.lastReviewedAt
          ? `Son güncelleme: ${p.lastReviewedAt}. `
          : ""}
        Bilgilendirme amaçlıdır; tedavi kararı için hekiminize danışın.
      </p>

      <div className="mt-4 space-y-3">
        <Disclaimer variant="muted">{ALPHABETICAL_DISCLAIMER}</Disclaimer>
        <Disclaimer variant="info">{MEDICAL_INFO_DISCLAIMER}</Disclaimer>
      </div>

      {/* Doktorlar */}
      {doctors.length > 0 ? (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900">
            {procShort} yapan doktorlar ({allDoctors.length})
          </h2>
          <p className="mt-1 text-xs text-zinc-500">
            {specialty.name} branşı altında {city.name}&apos;da hizmet veren
            hekimler. {explicitProcDocs.length > 0 ? (
              <span>
                İlk {explicitProcDocs.length} hekim {procShort} prosedürünü
                profilinde belirtmiş; diğerleri aynı branştan.
              </span>
            ) : null}
          </p>
          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
            {doctors.map((d) => (
              <DoctorCard key={d.slug} doctor={d} />
            ))}
          </div>
          {remainingDoctors > 0 ? (
            <div className="mt-4 rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
              <strong>{remainingDoctors}</strong> hekim daha listede.
            </div>
          ) : null}
        </section>
      ) : null}

      {/* Klinikler */}
      {clinics.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-lg font-semibold text-zinc-900">
            {procShort} yapan klinikler ({allClinics.length})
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
          Bu kombinasyon için henüz doğrulanmış listing yok. Aşağıdaki ilgili
          sayfalara bakabilirsiniz.
        </Disclaimer>
      ) : null}

      {/* Prosedür özeti */}
      <section className="mt-12 rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-zinc-900">
          {p.name} hakkında
        </h2>
        <p className="mt-3 text-base leading-relaxed text-zinc-800">
          {p.intro ?? p.description ?? `${p.name} bilgilendirme amaçlı özet.`}
        </p>
        <p className="mt-3 text-sm text-zinc-600">
          Detaylı yöntem, hazırlık, iyileşme ve risk bilgisi için{" "}
          <Link
            href={`/tedaviler/${tedavi}`}
            className="text-sky-700 hover:underline"
          >
            {p.name} rehberine
          </Link>
          {" "}bakın.
        </p>
      </section>

      {/* Hekim seçim kriterleri */}
      <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-xl font-semibold text-zinc-900">
          {city.name}&apos;da {procShort} için hekim seçerken
        </h2>
        <ul className="mt-4 space-y-2 text-base leading-relaxed text-zinc-800">
          <li>
            <strong>Branş uyumu:</strong> {procShort} {specialty.name}{" "}
            branşında uygulanır. Hekimin aktif uzmanlık belgesi ve TTB sicili
            profilde doğrulanır.
          </li>
          <li>
            <strong>Klinik akreditasyonu:</strong> Sağlık Bakanlığı ruhsatı
            dışında JCI, ISO 9001 veya Temos akreditasyonu olan merkezler
            uluslararası standartlara uyum gösterir.
          </li>
          <li>
            <strong>Risk ve iyileşme şeffaflığı:</strong> Prosedür öncesi
            hekim ile risk, komplikasyon ve iyileşme süreci hakkında detaylı
            görüşmek — garantili sonuç vaatlerinden kaçınmak önemlidir.
          </li>
          <li>
            <strong>Çoklu kaynak yorum sinyali:</strong> Tek platform yerine
            Google, Trustpilot gibi birden fazla kaynağın sinyallerini
            değerlendirin. Hekim profillerinde bu kaynakların bağlantıları
            yer alır.
          </li>
        </ul>
        <p className="mt-4 text-xs text-zinc-500">
          Bu kriterler bilgilendirme amaçlıdır; tedavi kararları için
          hekiminize danışın.
        </p>
      </section>

      {/* FAQ */}
      {p.faq && p.faq.length > 0 ? (
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-zinc-900">
            {p.name} hakkında sık sorulan sorular
          </h2>
          <div className="mt-4 space-y-3">
            {p.faq.slice(0, 4).map((q, i) => (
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

      {/* Diğer şehirlerde aynı prosedür */}
      {relatedCities.length > 0 ? (
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-zinc-900">
            Diğer şehirlerde {procShort}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-8">
            {relatedCities.map((c) => (
              <Link
                key={c.slug}
                href={`/tedaviler/${tedavi}/${c.slug}`}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm hover:border-zinc-300 hover:bg-zinc-50"
              >
                <span className="font-medium text-zinc-800">{c.name}</span>
                <span className="text-xs text-zinc-500">{c.count}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {/* Aynı branş diğer prosedürler — aynı şehir */}
      {relatedProcedures.length > 0 ? (
        <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-6">
          <h2 className="text-xl font-semibold text-zinc-900">
            {city.name}&apos;da {specialty.name} altında diğer işlemler
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
            {relatedProcedures.map((pp) => (
              <Link
                key={pp.slug}
                href={`/tedaviler/${pp.slug}/${city.slug}`}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50"
              >
                {pp.name.replace(/ \(.+\)$/, "")}
              </Link>
            ))}
          </div>
          <p className="mt-4 text-sm text-zinc-600">
            <Link
              href={`/${city.slug}/${specialty.slug}`}
              className="text-sky-700 hover:underline"
            >
              {city.name} {specialty.name} tüm dizin →
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}
