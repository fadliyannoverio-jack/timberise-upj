"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { db } from "@/drizzle";
import { penarikanDana } from "@/drizzle/schema";
import { requireRole } from "@/lib/auth";
import {
  MIN_WITHDRAWAL_RP,
  PAYOUT_CHANNELS,
  formatRupiah,
} from "@/lib/constants";
import { getWalletSummaryForUser } from "@/lib/wallet";

export interface WithdrawWalletResult {
  ok: boolean;
  message: string;
  referenceCode?: string;
}

export async function withdrawWalletAction(
  formData: FormData
): Promise<WithdrawWalletResult> {
  const user = await requireRole(["admin", "mitra"]);
  const role = user.role === "admin" ? "admin" : "mitra";

  const channelRaw = String(formData.get("channel") ?? "").trim();
  const accountNumber = String(formData.get("account_number") ?? "")
    .replace(/\s+/g, "")
    .trim();
  const accountHolder = String(formData.get("account_holder") ?? "").trim();
  const rawAmount = String(formData.get("amount") ?? "0").replace(/\D/g, "");
  const amount = Number.parseInt(rawAmount, 10) || 0;
  const notes = String(formData.get("notes") ?? "").trim();

  const validChannel = PAYOUT_CHANNELS.find((c) => c.id === channelRaw);
  if (!validChannel) {
    return { ok: false, message: "Pilih metode e-wallet atau bank tujuan yang valid." };
  }

  if (accountNumber.length < 8 || accountNumber.length > 24 || !/^\+?\d+$/.test(accountNumber)) {
    return {
      ok: false,
      message: "Nomor e-wallet atau rekening harus berupa 8 hingga 24 digit angka.",
    };
  }

  if (accountHolder.length < 3) {
    return { ok: false, message: "Nama pemilik akun minimal 3 karakter." };
  }

  if (amount < MIN_WITHDRAWAL_RP) {
    return {
      ok: false,
      message: `Minimal penarikan dana adalah ${formatRupiah(MIN_WITHDRAWAL_RP)}.`,
    };
  }

  try {
    const summary = await getWalletSummaryForUser(user.username, role);
    if (amount > summary.availableBalance) {
      return {
        ok: false,
        message: `Saldo siap tarik Anda saat ini hanya ${formatRupiah(summary.availableBalance)}.`,
      };
    }

    const randomCode = crypto.randomBytes(3).toString("hex").toUpperCase();
    const referenceCode = `WD-TMB-${randomCode}`;

    await db.insert(penarikanDana).values({
      username: user.username,
      role,
      channel: validChannel.id,
      accountNumber,
      accountHolder,
      amount,
      status: "Berhasil Dicairkan",
      referenceCode,
      notes: notes || null,
    });

    revalidatePath("/dompet");
    revalidatePath("/admin");
    revalidatePath("/mitra");

    return {
      ok: true,
      referenceCode,
      message: `Penarikan ${formatRupiah(amount)} ke ${validChannel.name} (${accountNumber}) berhasil diproses.`,
    };
  } catch {
    return {
      ok: false,
      message: "Terjadi kendala saat menyimpan transaksi penarikan dana.",
    };
  }
}
