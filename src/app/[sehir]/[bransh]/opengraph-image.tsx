import { ImageResponse } from "next/og";

import {
  findCity,
  findSpecialty,
  doctorsByCityAndSpecialty,
  clinicsByCityAndSpecialty,
} from "@/data";
import { dtDoctorsByCityAndSpecialty } from "@/data/dt-doctors";

export const alt = "TurkaDoctor şehir×branş dizini";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

type RouteParams = { sehir: string; bransh: string };

export default async function OgImage({
  params,
}: {
  params: Promise<RouteParams>;
}) {
  const { sehir, bransh } = await params;
  const city = findCity(sehir);
  const sp = findSpecialty(bransh);
  if (!city || !sp) {
    // Fallback — sade brand kartı
    return new ImageResponse(
      (
        <div
          style={{
            width: "100%",
            height: "100%",
            background:
              "linear-gradient(135deg, #0c4a6e 0%, #082f49 50%, #1e3a8a 100%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "white",
            fontSize: 72,
            fontWeight: 700,
          }}
        >
          TurkaDoctor
        </div>
      ),
      { ...size },
    );
  }

  const doctorCount =
    doctorsByCityAndSpecialty(city.slug, sp.slug).length +
    dtDoctorsByCityAndSpecialty(city.slug, sp.slug).length;
  const clinicCount = clinicsByCityAndSpecialty(city.slug, sp.slug).length;

  const branchName = sp.name.replace(/ \(.+\)$/, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(135deg, #0c4a6e 0%, #082f49 55%, #1e3a8a 100%)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "white",
          fontFamily: "system-ui, -apple-system, sans-serif",
          position: "relative",
        }}
      >
        {/* Üst — brand şerit */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 28,
            fontWeight: 600,
            opacity: 0.95,
          }}
        >
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 10,
              background: "#f59e0b",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#082f49",
              fontSize: 26,
              fontWeight: 900,
            }}
          >
            T
          </div>
          <span>TurkaDoctor</span>
          <span style={{ opacity: 0.6, fontWeight: 400 }}>
            · Doğrulanmış sağlık dizini
          </span>
        </div>

        {/* Orta — başlık */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div
            style={{
              fontSize: 36,
              fontWeight: 500,
              color: "#fbbf24",
              letterSpacing: 2,
              textTransform: "uppercase",
            }}
          >
            {city.name}
          </div>
          <div
            style={{
              fontSize: 76,
              fontWeight: 800,
              lineHeight: 1.05,
              maxWidth: 1000,
              letterSpacing: -1,
            }}
          >
            {branchName} doktor ve klinikleri
          </div>
          <div
            style={{
              fontSize: 30,
              fontWeight: 400,
              opacity: 0.85,
              marginTop: 8,
            }}
          >
            TTB sicil ve sertifika doğrulamalı alfabetik dizin
          </div>
        </div>

        {/* Alt — istatistikler */}
        <div
          style={{
            display: "flex",
            gap: 20,
            alignItems: "center",
          }}
        >
          {doctorCount > 0 ? (
            <div
              style={{
                padding: "14px 24px",
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: 14,
                fontSize: 26,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span style={{ color: "#fbbf24" }}>✓</span>
              {doctorCount} doktor
            </div>
          ) : null}
          {clinicCount > 0 ? (
            <div
              style={{
                padding: "14px 24px",
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: 14,
                fontSize: 26,
                fontWeight: 600,
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <span style={{ color: "#fbbf24" }}>✓</span>
              {clinicCount} klinik
            </div>
          ) : null}
          <div
            style={{
              marginLeft: "auto",
              fontSize: 22,
              opacity: 0.7,
            }}
          >
            turkadoctor.com
          </div>
        </div>

        {/* Gold accent — alt şerit */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 6,
            background:
              "linear-gradient(90deg, #f59e0b 0%, #fbbf24 50%, #f59e0b 100%)",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
