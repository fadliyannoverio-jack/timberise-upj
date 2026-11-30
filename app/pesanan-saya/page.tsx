import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { desc, eq, sql } from "drizzle-orm";
import { AlertCircle, ArrowLeft, Award, Package, Recycle } from "lucide-react";
import { db } from "@/drizzle";
import { logSetor, pesanan, produkKerajinan } from "@/drizzle/schema";
import { requireUser } from "@/lib/auth";
import {
  formatNumberId,
  formatRupiah,
  getEcoLevel,
  getSellerMeta,
} from "@/lib/constants";
import { PageEntrance } from "@/components/motion-primitives";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";

function OrderStatusBadge({ status }: { status: string | null }) {
  const label = status || "Menunggu Pembayaran";
  const style =
    label === "Selesai / Diambil"
      ? "bg-eco-soft text-eco border-eco/30"
      : label === "Diproses / Dikemas"
        ? "bg-primary/10 text-primary border-primary/25"
        : "bg-secondary text-foreground border-border";

  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 text-xs font-semibold ${style}`}
    >
      {label}
    </span>
  );
}

async function PesananSayaContent() {
  const user = await requireUser();

  let totalKg = 0;
  let totalPoints = 0;
  let orders: {
    id: number;
    namaProduk: string | null;
    penjual: string;
    totalHarga: number;
    statusPesanan: string | null;
    tanggalPesan: Date | null;
  }[] = [];

  try {
    const [stats] = await db
      .select({
        totalKg: sql<number>`coalesce(sum(${logSetor.beratKg}), 0)`,
        totalPoints: sql<number>`coalesce(sum(${logSetor.poinDidapat}), 0)`,
      })
      .from(logSetor)
      .where(eq(logSetor.username, user.username));

    totalKg = Number(stats?.totalKg ?? 0);
    totalPoints = Number(stats?.totalPoints ?? 0);

    orders = await db
      .select({
        id: pesanan.id,
        namaProduk: produkKerajinan.namaProduk,
        penjual: pesanan.penjual,
        totalHarga: pesanan.totalHarga,
        statusPesanan: pesanan.statusPesanan,
        tanggalPesan: pesanan.tanggalPesan,
      })
      .from(pesanan)
      .leftJoin(produkKerajinan, eq(pesanan.idProduk, produkKerajinan.id))
      .where(eq(pesanan.username, user.username))
      .orderBy(desc(pesanan.id));
  } catch (err) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive"
      >
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">Riwayat pesanan gagal dimuat</p>
          <p className="mt-1 text-xs">
            {err instanceof Error ? err.message : "Periksa koneksi database."}
          </p>
        </div>
      </div>
    );
  }

  const level = getEcoLevel(totalPoints);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider text-eco uppercase">
            Akun {user.username}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
            Profil Kontribusi &amp; Pesanan Saya
          </h1>
        </div>
        <Link
          href="/marketplace"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground hover:bg-secondary"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          <span>Kembali Belanja</span>
        </Link>
      </div>

      {/* Gamification summary card */}
      <section
        aria-labelledby="heading-kontribusi"
        className="grid gap-6 rounded-xl border border-border bg-card p-6 shadow-xs lg:grid-cols-12 lg:items-center"
      >
        <div className="space-y-3 lg:col-span-8">
          <div className="flex items-center gap-2.5">
            <div className="flex size-10 items-center justify-center rounded-lg bg-eco-soft text-eco">
              <Award className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground">
                Level Gamifikasi
              </p>
              <h2
                id="heading-kontribusi"
                className="text-xl font-bold text-foreground"
              >
                {level.name}
              </h2>
            </div>
          </div>

          <p className="text-sm text-muted-foreground">
            Total kayu terselamatkan dari akun Anda:{" "}
            <strong className="text-foreground">
              {formatNumberId(totalKg, 1)} Kg
            </strong>
            .
          </p>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold">
              <span>Menuju {level.nextName}</span>
              <span>{level.progressPct}%</span>
            </div>
            <Progress
              value={level.progressPct}
              aria-label="Progres level kontribusi"
            />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-secondary/45 p-5 lg:col-span-4 lg:text-right">
          <p className="text-xs font-semibold text-muted-foreground">
            Saldo Poin Kontribusi
          </p>
          <p className="mt-1 font-mono text-3xl font-extrabold text-eco">
            {totalPoints.toLocaleString("id-ID")} Poin
          </p>
          <Link
            href="/setor"
            className="btn-terracotta mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-all"
          >
            <Recycle className="size-4" aria-hidden="true" />
            <span>Tambah Setoran Kayu</span>
          </Link>
        </div>
      </section>

      {/* Order history */}
      <section aria-labelledby="heading-riwayat" className="space-y-4">
        <div className="flex items-center gap-2">
          <Package className="size-5 text-primary" aria-hidden="true" />
          <h2 id="heading-riwayat" className="text-xl font-bold text-foreground">
            Riwayat Pesanan ({orders.length})
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
            <h3 className="text-lg font-bold text-foreground">
              Belum ada pesanan
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Transaksi pembelian kerajinan upcycling Anda akan muncul di sini.
            </p>
            <Link
              href="/marketplace"
              className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
            >
              Jelajahi Marketplace
            </Link>
          </div>
        ) : (
          <>
            {/* Mobile Card Stack */}
            <div className="space-y-3 md:hidden">
              {orders.map((order) => {
                const seller = getSellerMeta(order.penjual);
                return (
                  <article
                    key={order.id}
                    className="rounded-xl border border-border bg-card p-4 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-foreground">
                          #TMB-{order.id}
                        </p>
                        <h3 className="mt-0.5 font-display text-base font-bold text-foreground">
                          {order.namaProduk ?? "Produk dihapus"}
                        </h3>
                      </div>
                      <OrderStatusBadge status={order.statusPesanan} />
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs">
                      <span className="text-muted-foreground">
                        {seller.display}
                      </span>
                      <span className="font-mono text-sm font-bold text-foreground">
                        {formatRupiah(order.totalHarga)}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto rounded-xl border border-border bg-card shadow-xs md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                  <tr>
                    <th className="px-4 py-3.5">ID Pesanan</th>
                    <th className="px-4 py-3.5">Produk</th>
                    <th className="px-4 py-3.5">Toko Penjual</th>
                    <th className="px-4 py-3.5">Total Harga</th>
                    <th className="px-4 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {orders.map((order) => {
                    const seller = getSellerMeta(order.penjual);
                    return (
                      <tr key={order.id} className="hover:bg-muted/30">
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <strong className="font-mono font-bold text-foreground">
                            #TMB-{order.id}
                          </strong>
                          {order.tanggalPesan && (
                            <p className="text-xs text-muted-foreground">
                              {new Date(order.tanggalPesan).toLocaleDateString(
                                "id-ID",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                }
                              )}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-foreground">
                          {order.namaProduk ?? "Produk dihapus"}
                        </td>
                        <td className="px-4 py-3.5 text-muted-foreground">
                          {seller.display}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold whitespace-nowrap text-foreground">
                          {formatRupiah(order.totalHarga)}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <OrderStatusBadge status={order.statusPesanan} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export default function PesananSayaPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="studio-shell py-8 sm:py-10"
    >
      <PageEntrance>
        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-48 w-full rounded-xl" />
              <Skeleton className="h-64 w-full rounded-xl" />
            </div>
          }
        >
          <PesananSayaContent />
        </Suspense>
      </PageEntrance>
    </main>
  );
}
