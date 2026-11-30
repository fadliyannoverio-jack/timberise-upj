import * as React from "react";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { AlertCircle } from "lucide-react";
import { db } from "@/drizzle";
import { pesanan, produkKerajinan, vouchers } from "@/drizzle/schema";
import { requireRole } from "@/lib/auth";
import { getWalletSummaryForUser } from "@/lib/wallet";
import { MitraWorkspace } from "@/components/mitra-workspace";
import { Skeleton } from "@/components/ui/skeleton";

async function MitraContent() {
  const user = await requireRole(["mitra"]);

  let orderRows: {
    id: number;
    username: string;
    namaProduk: string | null;
    totalHarga: number;
    statusPesanan: string | null;
    tanggalPesan: Date | null;
  }[] = [];
  let productRows: (typeof produkKerajinan.$inferSelect)[] = [];
  let voucherRows: (typeof vouchers.$inferSelect)[] = [];
  let loadError: string | null = null;

  try {
    orderRows = await db
      .select({
        id: pesanan.id,
        username: pesanan.username,
        namaProduk: produkKerajinan.namaProduk,
        totalHarga: pesanan.totalHarga,
        statusPesanan: pesanan.statusPesanan,
        tanggalPesan: pesanan.tanggalPesan,
      })
      .from(pesanan)
      .leftJoin(produkKerajinan, eq(pesanan.idProduk, produkKerajinan.id))
      .where(eq(pesanan.penjual, user.username))
      .orderBy(desc(pesanan.id));
    productRows = await db
      .select()
      .from(produkKerajinan)
      .where(eq(produkKerajinan.penjual, user.username))
      .orderBy(desc(produkKerajinan.id));
    voucherRows = await db
      .select()
      .from(vouchers)
      .where(eq(vouchers.penjual, user.username))
      .orderBy(desc(vouchers.id));
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Periksa koneksi database.";
  }

  let walletAvailableBalance = 0;
  if (!loadError) {
    try {
      const walletSummary = await getWalletSummaryForUser(user.username, "mitra");
      walletAvailableBalance = walletSummary.availableBalance;
    } catch {
      walletAvailableBalance = 0;
    }
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-bold">Dashboard Mitra gagal dimuat</p>
            <p className="mt-1 text-xs">{loadError}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MitraWorkspace
      username={user.username}
      orders={orderRows.map((o) => ({
        ...o,
        tanggalPesan: o.tanggalPesan ? o.tanggalPesan.toISOString() : null,
      }))}
      products={productRows}
      vouchers={voucherRows}
      walletAvailableBalance={walletAvailableBalance}
    />
  );
}

export default function MitraPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
          <Skeleton className="h-14 w-64" />
          <Skeleton className="h-[460px] w-full rounded-xl" />
        </div>
      }
    >
      <MitraContent />
    </Suspense>
  );
}
