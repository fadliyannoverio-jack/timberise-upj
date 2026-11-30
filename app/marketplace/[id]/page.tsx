import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { db } from "@/drizzle";
import { produkKerajinan } from "@/drizzle/schema";
import { getSessionUser } from "@/lib/auth";
import { formatRupiah, getSellerMeta } from "@/lib/constants";
import { ProductDetailActions } from "@/components/product-detail-actions";
import { PageEntrance } from "@/components/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";

async function ProductDetailContent({ id }: { id: number }) {
  if (!Number.isFinite(id) || id <= 0) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Produk tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Tautan produk tidak valid.
        </p>
        <Link
          href="/marketplace"
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Lihat Katalog Tersedia
        </Link>
      </div>
    );
  }

  let produk;
  try {
    const [found] = await db
      .select()
      .from(produkKerajinan)
      .where(eq(produkKerajinan.id, id))
      .limit(1);
    produk = found;
  } catch (err) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive"
      >
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">Gagal mengambil detail produk</p>
          <p className="mt-1 text-xs">
            {err instanceof Error ? err.message : "Periksa koneksi database."}
          </p>
        </div>
      </div>
    );
  }

  if (!produk) {
    return (
      <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
        <h1 className="text-2xl font-bold text-foreground">
          Produk tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Produk mungkin sudah dihapus oleh penjual.
        </p>
        <Link
          href="/marketplace"
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Lihat Katalog Tersedia
        </Link>
      </div>
    );
  }

  const user = await getSessionUser();
  const meta = getSellerMeta(produk.penjual);

  return (
    <div className="rounded-2xl border border-border bg-card p-5 sm:p-8">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="overflow-hidden rounded-2xl border border-border bg-muted lg:col-span-6">
          <img
            src={produk.gambar}
            alt={produk.namaProduk}
            width={640}
            height={480}
            fetchPriority="high"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>

        <div className="space-y-4 lg:col-span-6">
          <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 text-xs font-semibold ${
              meta.type === "admin"
                ? "bg-secondary text-foreground"
                : "bg-eco-soft text-eco"
            }`}
          >
            {meta.badge}
          </span>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            {produk.namaProduk}
          </h1>

          <p className="font-mono text-2xl font-semibold text-[var(--terracotta)] sm:text-3xl">
            {formatRupiah(produk.harga)}
          </p>

          <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground sm:text-base">
            {produk.deskripsi}
          </p>

          <div className="border-t border-border pt-5">
            <ProductDetailActions
              produkId={produk.id}
              namaProduk={produk.namaProduk}
              isLoggedIn={Boolean(user)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

async function ProductDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailContent id={Number(id)} />;
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="studio-shell py-8 sm:py-10"
    >
      <PageEntrance>
        <div className="mb-6">
          <Link
            href="/marketplace"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Kembali ke Marketplace</span>
          </Link>
        </div>

        <Suspense
          fallback={<Skeleton className="h-[440px] w-full rounded-xl" />}
        >
          <ProductDetailLoader params={params} />
        </Suspense>
      </PageEntrance>
    </main>
  );
}
