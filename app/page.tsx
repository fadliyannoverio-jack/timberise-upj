import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  Recycle,
  XCircle,
} from "lucide-react";
import { db } from "@/drizzle";
import { dataSampah } from "@/drizzle/schema";
import {
  ACADEMIC_CITATIONS,
  CO2_FACTOR_KG_PER_KG_WOOD,
  COMPARISON_FLOW,
  CONTRIBUTION_STEPS,
  MAIN_DROP_POINT,
  formatNumberId,
} from "@/lib/constants";
import { WasteChart, type WasteChartDatum } from "@/components/waste-chart";
import { ImpactExplorer } from "@/components/impact-explorer";
import { FadeInSection, PageEntrance } from "@/components/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";

async function HomeWasteDashboard() {
  let rows: { tanggalUpdate: string; jumlahTonase: number }[] = [];
  let loadError: string | null = null;

  try {
    rows = await db
      .select({
        tanggalUpdate: dataSampah.tanggalUpdate,
        jumlahTonase: dataSampah.jumlahTonase,
      })
      .from(dataSampah)
      .where(eq(dataSampah.kecamatan, MAIN_DROP_POINT))
      .orderBy(asc(dataSampah.tanggalUpdate), asc(dataSampah.id));
  } catch (err) {
    loadError =
      err instanceof Error
        ? err.message
        : "Gagal mengambil data limbah kayu dari database.";
  }

  // Group entries of the single Drop-Point Utama UPJ by date for a clean timeline bar chart.
  const groupedByDate = new Map<string, number>();
  for (const r of rows) {
    const prev = groupedByDate.get(r.tanggalUpdate) ?? 0;
    groupedByDate.set(r.tanggalUpdate, prev + Number(r.jumlahTonase ?? 0));
  }

  const chartData: WasteChartDatum[] = Array.from(groupedByDate.entries()).map(
    ([tgl, kg]) => ({
      tanggalLabel: new Date(`${tgl}T00:00:00`).toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "2-digit",
      }),
      lokasi: MAIN_DROP_POINT,
      totalKg: Number(kg.toFixed(1)),
    })
  );

  const totalKg = rows.reduce(
    (sum, item) => sum + Number(item.jumlahTonase ?? 0),
    0
  );
  const co2Prevented = totalKg * CO2_FACTOR_KG_PER_KG_WOOD;

  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-12 lg:py-16">
        <div className="lg:col-span-6">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:leading-[1.08]">
            Ubah sisa kayu bengkel kampus menjadi material kerajinan baru.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
            TIMBERISE memusatkan pencatatan limbah potongan kayu Universitas
            Pembangunan Jaya di <strong>{MAIN_DROP_POINT}</strong>, lalu
            menyalurkannya ke pengrajin mitra dan katalog upcycling.
          </p>

          <div className="mt-7 grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-card p-4 shadow-xs">
            <div className="pr-3">
              <p className="text-xs font-medium text-muted-foreground">
                Volume Terkumpul
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-foreground sm:text-xl">
                {loadError ? "-" : `${formatNumberId(totalKg, 1)} Kg`}
              </p>
            </div>
            <div className="px-3">
              <p className="text-xs font-medium text-muted-foreground">
                CO₂e Dicegah
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-eco sm:text-xl">
                {loadError ? "-" : `${formatNumberId(co2Prevented, 1)} Kg`}
              </p>
            </div>
            <div className="pl-3">
              <p className="text-xs font-medium text-muted-foreground">
                Titik Aktif
              </p>
              <p className="mt-1 font-mono text-lg font-bold text-cedar sm:text-xl">
                1 Drop-Point
              </p>
            </div>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/setor"
              className="inline-flex min-h-12 items-center justify-center rounded-lg bg-cedar px-6 text-sm font-bold text-cedar-foreground transition-opacity hover:opacity-90"
            >
              Setor Limbah Kayu
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Jelajahi Katalog
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="rounded-xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground">
                  Volume Limbah: {MAIN_DROP_POINT}
                </h2>
                <p className="text-xs text-muted-foreground">
                  Catatan setoran pada 1 titik utama kampus UPJ (Kg) &middot;
                  Faktor 1,65 Kg CO₂e/Kg
                </p>
              </div>
              {!loadError && (
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                    <MapPin
                      className="size-3.5 text-cedar"
                      aria-hidden="true"
                    />
                    {MAIN_DROP_POINT}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-eco-soft px-2.5 py-1 font-mono text-xs font-bold text-eco">
                    <Recycle className="size-3.5" aria-hidden="true" />
                    {formatNumberId(totalKg, 1)} Kg
                  </span>
                </div>
              )}
            </div>

            {loadError ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
              >
                <AlertCircle
                  className="mt-0.5 size-5 shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">
                    Data volume limbah belum dapat dimuat
                  </p>
                  <p className="mt-1 text-xs opacity-90">{loadError}</p>
                </div>
              </div>
            ) : chartData.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
                <p className="font-semibold text-foreground">
                  Belum ada data tercatat di {MAIN_DROP_POINT}.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Grafik akan terisi otomatis setelah setoran pertama dikirim.
                </p>
                <Link
                  href="/setor"
                  className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Catat Setoran Pertama
                </Link>
              </div>
            ) : (
              <WasteChart data={chartData} />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroSkeleton() {
  return (
    <section className="border-b border-border bg-background">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <Skeleton className="h-14 w-5/6" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div className="lg:col-span-6">
          <Skeleton className="h-[360px] w-full rounded-xl" />
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <PageEntrance>
        <Suspense fallback={<HeroSkeleton />}>
          <HomeWasteDashboard />
        </Suspense>

        {/* Section 1: Academic Citations */}
        <section className="border-b border-border bg-card/50 py-12 sm:py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-4">
              <p className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
                01 / Landasan Kajian
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Mengapa sisa potongan kayu bengkel perlu dikelola terpusat.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Tiga rujukan akademik yang mendasari pemilahan, pencatatan, dan
                pengolahan ulang material kayu di kampus UPJ.
              </p>
            </div>

            <div className="divide-y divide-border lg:col-span-8">
              {ACADEMIC_CITATIONS.map((item, index) => (
                <FadeInSection
                  key={item.number}
                  delay={index * 0.05}
                  className="flex gap-4 py-5 first:pt-0 last:pb-0 sm:gap-6"
                >
                  <span className="font-mono text-sm font-bold text-cedar">
                    {item.number}
                  </span>
                  <div>
                    <blockquote className="text-base font-medium leading-relaxed text-foreground">
                      &ldquo;{item.quote}&rdquo;
                    </blockquote>
                    <p className="mt-1.5 text-xs font-semibold text-muted-foreground">
                      Sumber: {item.source}
                    </p>
                  </div>
                </FadeInSection>
              ))}
            </div>
          </div>
        </section>

        {/* Section 2: Interactive 6-Impact Explorer */}
        <section id="dampak" className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
                  02 / Enam Dampak Penumpukan
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Telusuri 6 risiko penumpukan sampah kayu
                </h2>
              </div>
              <Link
                href="/setor"
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                Laporkan ke Drop-Point Utama
              </Link>
            </div>

            <ImpactExplorer />
          </div>
        </section>

        {/* Section 3: Comparison (Landfill/Burn vs Upcycle) */}
        <section className="border-y border-border bg-secondary/45 py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 max-w-2xl">
              <p className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
                03 / Perbandingan Alur
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                Dibuang atau dibakar vs di-upcycle di TIMBERISE
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <FadeInSection className="rounded-xl border border-border bg-card p-6">
                <div className="flex items-center gap-2.5 text-destructive">
                  <XCircle className="size-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold">
                    {COMPARISON_FLOW.bad.title}
                  </h3>
                </div>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
                  {COMPARISON_FLOW.bad.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-destructive"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </FadeInSection>

              <FadeInSection
                delay={0.06}
                className="rounded-xl border border-eco/35 bg-eco-soft/65 p-6"
              >
                <div className="flex items-center gap-2.5 text-eco">
                  <CheckCircle2 className="size-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-foreground">
                    {COMPARISON_FLOW.good.title}
                  </h3>
                </div>
                <ul className="mt-4 space-y-3 text-sm leading-relaxed text-foreground/90">
                  {COMPARISON_FLOW.good.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5">
                      <span
                        className="mt-2 size-1.5 shrink-0 rounded-full bg-eco"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </FadeInSection>
            </div>
          </div>
        </section>

        {/* Section 4: 3-Step Campus Contribution Ledger */}
        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
                  04 / Alur Kontribusi
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Tiga langkah menyalurkan sisa kayu bengkel UPJ
                </h2>
              </div>
              <Link
                href="/setor"
                className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Mulai Setor Kayu
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {CONTRIBUTION_STEPS.map((item, idx) => (
                <FadeInSection
                  key={item.step}
                  delay={idx * 0.05}
                  className="rounded-xl border border-border bg-card p-5 shadow-xs"
                >
                  <p className="font-mono text-xs font-bold text-cedar uppercase">
                    {item.step}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </FadeInSection>
              ))}
            </div>
          </div>
        </section>
      </PageEntrance>
    </main>
  );
}
