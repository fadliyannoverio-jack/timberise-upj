import "server-only";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/drizzle";
import { penarikanDana, pesanan } from "@/drizzle/schema";
import { calculateAdminFee, getSellerMeta } from "@/lib/constants";

export interface WalletWithdrawalRecord {
  id: number;
  channel: string;
  accountNumber: string;
  accountHolder: string;
  amount: number;
  status: string;
  referenceCode: string;
  notes: string | null;
  createdAt: string;
}

export interface WalletSummary {
  username: string;
  role: "admin" | "mitra";
  settledCommission: number;
  settledDirectSales: number;
  totalSettled: number;
  pendingBalance: number;
  totalWithdrawn: number;
  availableBalance: number;
  completedOrderCount: number;
  pendingOrderCount: number;
  withdrawals: WalletWithdrawalRecord[];
}

export async function getWalletSummaryForUser(
  username: string,
  role: "admin" | "mitra"
): Promise<WalletSummary> {
  // Query sequentially so PgBouncer transaction pooling never deadlocks under Suspense.
  const orderRows =
    role === "admin"
      ? await db
          .select({
            penjual: pesanan.penjual,
            totalHarga: pesanan.totalHarga,
            statusPesanan: pesanan.statusPesanan,
          })
          .from(pesanan)
      : await db
          .select({
            penjual: pesanan.penjual,
            totalHarga: pesanan.totalHarga,
            statusPesanan: pesanan.statusPesanan,
          })
          .from(pesanan)
          .where(eq(pesanan.penjual, username));

  const withdrawalRows = await db
    .select()
    .from(penarikanDana)
    .where(and(eq(penarikanDana.username, username), eq(penarikanDana.role, role)))
    .orderBy(desc(penarikanDana.id));

  let settledCommission = 0;
  let settledDirectSales = 0;
  let pendingBalance = 0;
  let completedOrderCount = 0;
  let pendingOrderCount = 0;

  for (const order of orderRows) {
    const isCompleted = order.statusPesanan === "Selesai / Diambil";
    const fee = calculateAdminFee(order.totalHarga);
    const vendorNet = Math.max(0, order.totalHarga - fee);

    if (role === "admin") {
      const isOfficial = getSellerMeta(order.penjual).type === "admin";
      if (isCompleted) {
        completedOrderCount += 1;
        settledCommission += fee;
        if (isOfficial) settledDirectSales += vendorNet;
      } else {
        pendingOrderCount += 1;
        pendingBalance += fee + (isOfficial ? vendorNet : 0);
      }
    } else {
      if (isCompleted) {
        completedOrderCount += 1;
        settledDirectSales += vendorNet;
      } else {
        pendingOrderCount += 1;
        pendingBalance += vendorNet;
      }
    }
  }

  const totalSettled = settledCommission + settledDirectSales;
  const totalWithdrawn = withdrawalRows.reduce((sum, w) => sum + w.amount, 0);
  const availableBalance = Math.max(0, totalSettled - totalWithdrawn);

  return {
    username,
    role,
    settledCommission,
    settledDirectSales,
    totalSettled,
    pendingBalance,
    totalWithdrawn,
    availableBalance,
    completedOrderCount,
    pendingOrderCount,
    withdrawals: withdrawalRows.map((w) => ({
      id: w.id,
      channel: w.channel,
      accountNumber: w.accountNumber,
      accountHolder: w.accountHolder,
      amount: w.amount,
      status: w.status,
      referenceCode: w.referenceCode,
      notes: w.notes,
      createdAt: w.createdAt.toISOString(),
    })),
  };
}
