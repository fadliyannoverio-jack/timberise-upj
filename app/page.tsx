import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { asc, desc, eq } from "drizzle-orm";
import { AlertCircle, MapPin, Recycle } from "lucide-react";
import { db } from "@/drizzle";
import { dataSampah, produkKerajinan } from "@/drizzle/schema";
import {
  CO2_FACTOR_KG_PER_KG_WOOD,
  MAIN_DROP_POINT,
  formatNumberId,
  formatRupiah,
  getSellerMeta,
} from "@/lib/constants";
import { WasteChart, type WasteChartDatum } from "@/components/waste-chart";
import { DropPointBinShowcase } from "@/components/drop-point-bin-showcase";
import { WorkshopExplorer } from "@/components/workshop-explorer";
import {
  CurtainReveal,
  FadeInSection,
  PageEntrance,
  ScrollDepthPanel,
} from "@/components/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";

async function HeroTelemetrySection() {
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

  const groupedByDate = new Map<string, number>();
  for (const r of rows) {
    const prev = groupedByDate.get(r.tanggalUpdate) ?? 0;
    groupedByDate.set(r.tanggalUpdate, prev + Number(r.jumlahTonase ?? 0));
  }

  let runningTotal = 0;
  const chartData: WasteChartDatum[] = Array.from(groupedByDate.entries()).map(
    ([tgl, kg]) => {
      const value = Number(kg.toFixed(1));
      runningTotal = Number((runningTotal + value).toFixed(1));
      return {
        tanggalLabel: new Date(`${tgl}T00:00:00`).toLocaleDateString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "2-digit",
        }),
        lokasi: MAIN_DROP_POINT,
        totalKg: value,
        cumulativeKg: runningTotal,
      };
    }
  );

  const totalKg = rows.reduce(
    (sum, item) => sum + Number(item.jumlahTonase ?? 0),
    0
  );
  const co2Prevented = totalKg * CO2_FACTOR_KG_PER_KG_WOOD;

  return (
    <section className="hero-atelier-wash border-b border-border">
      <div className="studio-shell grid gap-8 py-6 sm:gap-10 sm:py-10 lg:grid-cols-12 lg:items-stretch lg:gap-12 lg:py-14">
        <div className="flex flex-col justify-between gap-6 lg:col-span-5">
          <div className="space-y-5">
            <h1 className="font-display text-[clamp(1.9rem,3.4vw,3.5rem)] font-extrabold leading-[1.06] tracking-tight text-foreground">
              Serpihan kayu bengkel UPJ, dirangkai ulang menjadi karya pakai.
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              TIMBERISE mencatat limbah potongan kayu dari studio dan bengkel
              di{" "}
              <strong className="text-foreground">{MAIN_DROP_POINT}</strong>,
              lalu menyalurkannya ke pengrajin mitra untuk diolah menjadi produk
              kerajinan kampus.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link
                href="/setor"
                className="btn-terracotta inline-flex min-h-12 items-center justify-center rounded-xl px-6 text-sm font-bold transition-all"
              >
                Catat Setoran Kayu
              </Link>
              <Link
                href="/marketplace"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-border bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                Lihat Hasil Karya
              </Link>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-4 rounded-2xl border border-border bg-card/85 p-4 min-[420px]:grid-cols-3 sm:p-5">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Volume Terkumpul
              </dt>
              <dd className="mt-1 font-mono text-xl font-semibold text-foreground">
                {loadError ? "-" : `${formatNumberId(totalKg, 1)} Kg`}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                CO₂e Dicegah
              </dt>
              <dd className="mt-1 font-mono text-xl font-semibold text-eco">
                {loadError ? "-" : `${formatNumberId(co2Prevented, 1)} Kg`}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Titik Pantauan
              </dt>
              <dd className="mt-1 font-mono text-xl font-semibold text-foreground">
                1 Lokasi
              </dd>
            </div>
          </dl>
        </div>

        <ScrollDepthPanel className="lg:col-span-7">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-xs sm:p-6">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="font-display text-lg font-bold text-foreground sm:text-xl">
                  Berapa volume limbah kayu di {MAIN_DROP_POINT}?
                </h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Rekap setoran tercatat (Kg) dengan faktor 1,65 Kg CO₂e per Kg
                  kayu
                </p>
              </div>
              {!loadError && (
                <div className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                    <MapPin
                      className="size-3.5 text-[var(--terracotta)]"
                      aria-hidden="true"
                    />
                    {MAIN_DROP_POINT}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-eco-soft px-2.5 py-1 font-mono text-xs font-semibold text-eco">
                    <Recycle className="size-3.5" aria-hidden="true" />
                    {formatNumberId(totalKg, 1)} Kg
                  </span>
                </div>
              )}
            </div>

            {loadError ? (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive"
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
              <div className="rounded-xl border border-dashed border-border bg-muted/40 px-4 py-10 text-center">
                <p className="font-semibold text-foreground">
                  Belum ada catatan masuk di {MAIN_DROP_POINT}.
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Grafik akan muncul otomatis setelah setoran pertama
                  dikirimkan.
                </p>
                <Link
                  href="/setor"
                  className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  Catat Setoran Pertama
                </Link>
              </div>
            ) : (
              <WasteChart data={chartData} />
            )}
          </div>
        </ScrollDepthPanel>
      </div>
    </section>
  );
}

async function FeaturedCraftShowcase() {
  let crafts: (typeof produkKerajinan.$inferSelect)[] = [];
  let loadError: string | null = null;

  try {
    crafts = await db
      .select()
      .from(produkKerajinan)
      .orderBy(desc(produkKerajinan.id))
      .limit(4);
  } catch (err) {
    loadError =
      err instanceof Error
        ? err.message
        : "Gagal mengambil daftar produk kerajinan.";
  }

  return (
    <section className="border-t border-border bg-secondary/35 py-12 sm:py-16">
      <div className="studio-shell space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
              Karya terbaru dari potongan kayu studio
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Diproduksi langsung oleh mitra bengkel lokal dan kurasi unit UPJ
              dari stok sisa praktikum.
            </p>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            Buka Semua Katalog
          </Link>
        </div>

        {loadError ? (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive"
          >
            <AlertCircle
              className="mt-0.5 size-5 shrink-0"
              aria-hidden="true"
            />
            <div>
              <p className="font-semibold">Katalog kerajinan gagal dimuat</p>
              <p className="mt-1 text-xs">{loadError}</p>
            </div>
          </div>
        ) : crafts.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
            <p className="font-display text-lg font-bold text-foreground">
              Belum ada produk upcycling yang dipublikasikan
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Mitra atau pengelola dapat mengunggah produk baru lewat panel
              masing-masing.
            </p>
          </div>
        ) : (
          <CurtainReveal className="grid gap-6 lg:grid-cols-12">
            {/* Lead featured item (asymmetric anchor) */}
            {crafts[0] && (
              <article className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card lg:col-span-5">
                <Link
                  href={`/marketplace/${crafts[0].id}`}
                  className="block overflow-hidden bg-muted"
                >
                  <img
                    src={crafts[0].gambar}
                    alt={crafts[0].namaProduk}
                    width={640}
                    height={480}
                    fetchPriority="high"
                    className="aspect-[4/3] max-h-[360px] w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                  />
                </Link>
                <div className="flex flex-1 flex-col justify-between gap-4 p-5 sm:p-6">
                  <div>
                    <span className="inline-flex rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                      {getSellerMeta(crafts[0].penjual).badge}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold text-foreground sm:text-2xl">
                      <Link
                        href={`/marketplace/${crafts[0].id}`}
                        className="hover:underline"
                      >
                        {crafts[0].namaProduk}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {crafts[0].deskripsi}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-mono text-xl font-semibold text-foreground">
                      {formatRupiah(crafts[0].harga)}
                    </p>
                    <Link
                      href={`/marketplace/${crafts[0].id}`}
                      className="btn-terracotta inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-bold"
                    >
                      Lihat Spesifikasi
                    </Link>
                  </div>
                </div>
              </article>
            )}

            {/* Supporting craft ledger list */}
            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:grid-cols-1">
              {crafts.slice(1).map((item, idx) => {
                const meta = getSellerMeta(item.penjual);
                return (
                  <FadeInSection key={item.id} delay={idx * 0.05}>
                    <article className="flex h-full flex-col gap-4 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-[var(--terracotta)]/45 sm:flex-col lg:flex-row lg:items-center">
                      <Link
                        href={`/marketplace/${item.id}`}
                        className="block shrink-0 overflow-hidden rounded-xl bg-muted lg:w-44"
                      >
                        <img
                          src={item.gambar}
                          alt={item.namaProduk}
                          width={240}
                          height={180}
                          loading="lazy"
                          className="aspect-[4/3] w-full object-cover"
                        />
                      </Link>
                      <div className="flex flex-1 flex-col justify-between gap-2">
                        <div>
                          <span className="text-xs font-semibold text-eco">
                            {meta.badge}
                          </span>
                          <h3 className="mt-0.5 font-display text-lg font-bold text-foreground">
                            <Link
                              href={`/marketplace/${item.id}`}
                              className="hover:underline"
                            >
                              {item.namaProduk}
                            </Link>
                          </h3>
                          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                            {item.deskripsi}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-3 pt-2">
                          <span className="font-mono text-base font-semibold text-foreground">
                            {formatRupiah(item.harga)}
                          </span>
                          <Link
                            href={`/marketplace/${item.id}`}
                            className="inline-flex min-h-11 items-center rounded-xl border border-border px-3.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
                          >
                            Buka Detail
                          </Link>
                        </div>
                      </div>
                    </article>
                  </FadeInSection>
                );
              })}
            </div>
          </CurtainReveal>
        )}
      </div>
    </section>
  );
}

function HeroSkeleton() {
  return (
    <section className="hero-atelier-wash border-b border-border">
      <div className="studio-shell grid gap-10 py-12 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-6">
          <Skeleton className="h-14 w-5/6" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
        <div className="lg:col-span-6">
          <Skeleton className="h-[340px] w-full rounded-2xl" />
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
          <HeroTelemetrySection />
        </Suspense>

        <DropPointBinShowcase />

        <section id="siklus" className="py-12 sm:py-16">
          <div className="studio-shell">
            <WorkshopExplorer />
          </div>
        </section>

        <Suspense
          fallback={
            <section className="border-t border-border bg-secondary/35 py-12 sm:py-16">
              <div className="studio-shell">
                <Skeleton className="h-[360px] w-full rounded-2xl" />
              </div>
            </section>
          }
        >
          <FeaturedCraftShowcase />
        </Suspense>
      </PageEntrance>
    </main>
  );
}
