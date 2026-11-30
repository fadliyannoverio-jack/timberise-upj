import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { AlertCircle, ArrowLeft } from "lucide-react";
import { db } from "@/drizzle";
import { keranjang, produkKerajinan } from "@/drizzle/schema";
import { requireUser } from "@/lib/auth";
import { CheckoutView, type CheckoutItem } from "@/components/checkout-view";
import { PageEntrance } from "@/components/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";

async function CheckoutLoader({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  const user = await requireUser();
  const { id } = await searchParams;
  const directId = Number(id ?? 0);
  const isDirect = Number.isFinite(directId) && directId > 0;

  let items: CheckoutItem[] = [];
  let loadError: string | null = null;

  try {
    if (isDirect) {
      const [produk] = await db
        .select()
        .from(produkKerajinan)
        .where(eq(produkKerajinan.id, directId))
        .limit(1);

      items = produk
        ? [
            {
              idProduk: produk.id,
              namaProduk: produk.namaProduk,
              deskripsi: produk.deskripsi,
              harga: produk.harga,
              penjual: produk.penjual || "admin",
              gambar: produk.gambar,
              jumlah: 1,
            },
          ]
        : [];
    } else {
      const cartRows = await db
        .select({
          cartId: keranjang.id,
          jumlah: keranjang.jumlah,
          idProduk: produkKerajinan.id,
          namaProduk: produkKerajinan.namaProduk,
          deskripsi: produkKerajinan.deskripsi,
          harga: produkKerajinan.harga,
          penjual: produkKerajinan.penjual,
          gambar: produkKerajinan.gambar,
        })
        .from(keranjang)
        .innerJoin(produkKerajinan, eq(keranjang.idProduk, produkKerajinan.id))
        .where(eq(keranjang.username, user.username));

      items = cartRows.map((row) => ({
        cartId: row.cartId,
        idProduk: row.idProduk,
        namaProduk: row.namaProduk,
        deskripsi: row.deskripsi,
        harga: row.harga,
        penjual: row.penjual || "admin",
        gambar: row.gambar,
        jumlah: Math.max(1, row.jumlah ?? 1),
      }));
    }
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Periksa koneksi database.";
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive"
      >
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">Halaman checkout gagal dimuat</p>
          <p className="mt-1 text-xs">{loadError}</p>
        </div>
      </div>
    );
  }

  return (
    <CheckoutView
      mode={isDirect ? "direct" : "cart"}
      initialItems={items}
    />
  );
}

export default function CheckoutPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>;
}) {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10"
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
          fallback={<Skeleton className="h-[420px] w-full rounded-xl" />}
        >
          <CheckoutLoader searchParams={searchParams} />
        </Suspense>
      </PageEntrance>
    </main>
  );
}
