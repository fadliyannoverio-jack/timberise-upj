import * as React from "react";
import { Suspense } from "react";
import { desc, eq } from "drizzle-orm";
import { AlertCircle } from "lucide-react";
import { db } from "@/drizzle";
import {
  dataSampah,
  pesanan,
  produkKerajinan,
  users,
  vouchers,
} from "@/drizzle/schema";
import { requireRole } from "@/lib/auth";
import { getWalletSummaryForUser } from "@/lib/wallet";
import { AdminWorkspace } from "@/components/admin-workspace";
import { Skeleton } from "@/components/ui/skeleton";

async function AdminContent() {
  const adminUser = await requireRole(["admin"]);

  let sampahRows: (typeof dataSampah.$inferSelect)[] = [];
  let orderRows: {
    id: number;
    username: string;
    penjual: string;
    namaProduk: string | null;
    totalHarga: number;
    statusPesanan: string | null;
    tanggalPesan: Date | null;
  }[] = [];
  let productRows: (typeof produkKerajinan.$inferSelect)[] = [];
  let userRows: { id: number; username: string; role: string }[] = [];
  let voucherRows: (typeof vouchers.$inferSelect)[] = [];
  let loadError: string | null = null;

  try {
    // Query sequentially to avoid exhausting/deadlocking the transaction pooler during concurrent Suspense streaming in dev.
    sampahRows = await db
      .select()
      .from(dataSampah)
      .orderBy(desc(dataSampah.id));
    orderRows = await db
      .select({
        id: pesanan.id,
        username: pesanan.username,
        penjual: pesanan.penjual,
        namaProduk: produkKerajinan.namaProduk,
        totalHarga: pesanan.totalHarga,
        statusPesanan: pesanan.statusPesanan,
        tanggalPesan: pesanan.tanggalPesan,
      })
      .from(pesanan)
      .leftJoin(produkKerajinan, eq(pesanan.idProduk, produkKerajinan.id))
      .orderBy(desc(pesanan.id));
    productRows = await db
      .select()
      .from(produkKerajinan)
      .orderBy(desc(produkKerajinan.id));
    userRows = await db
      .select({
        id: users.id,
        username: users.username,
        role: users.role,
      })
      .from(users)
      .orderBy(desc(users.id));
    voucherRows = await db
      .select()
      .from(vouchers)
      .where(eq(vouchers.penjual, "admin"))
      .orderBy(desc(vouchers.id));
  } catch (err) {
    loadError =
      err instanceof Error ? err.message : "Periksa koneksi database.";
  }

  let walletAvailableBalance = 0;
  if (!loadError) {
    try {
      const walletSummary = await getWalletSummaryForUser(adminUser.username, "admin");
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
            <p className="font-bold">Panel Admin gagal dimuat</p>
            <p className="mt-1 text-xs">{loadError}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <AdminWorkspace
      currentAdminId={adminUser.id}
      currentAdminName={adminUser.username}
      sampahList={sampahRows}
      orders={orderRows.map((o) => ({
        ...o,
        tanggalPesan: o.tanggalPesan ? o.tanggalPesan.toISOString() : null,
      }))}
      products={productRows}
      usersList={userRows}
      adminVouchers={voucherRows}
      walletAvailableBalance={walletAvailableBalance}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
          <Skeleton className="h-14 w-72" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </div>
          <Skeleton className="h-[460px] w-full rounded-xl" />
        </div>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
