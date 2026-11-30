"use server";

import { and, eq, inArray, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/drizzle";
import { keranjang, pesanan, produkKerajinan, vouchers } from "@/drizzle/schema";
import { requireUser } from "@/lib/auth";
import { formatRupiah } from "@/lib/constants";

export interface VoucherValidationResult {
  valid: boolean;
  kode: string;
  potongan: number;
  penjual?: string;
  message: string;
}

export async function validateVoucherAction(
  rawKode: string,
  sellers: string[]
): Promise<VoucherValidationResult> {
  await requireUser();
  const kode = rawKode.trim().toUpperCase();

  if (!kode) {
    return {
      valid: false,
      kode: "",
      potongan: 0,
      message: "Masukkan kode voucher terlebih dahulu.",
    };
  }

  const allowedSellers = Array.from(
    new Set(["admin", ...sellers.map((s) => s.trim()).filter(Boolean)])
  );

  try {
    const [found] = await db
      .select()
      .from(vouchers)
      .where(
        and(eq(vouchers.kode, kode), inArray(vouchers.penjual, allowedSellers))
      )
      .limit(1);

    if (!found) {
      return {
        valid: false,
        kode,
        potongan: 0,
        message: `Kode voucher ${kode} tidak ditemukan atau tidak berlaku untuk penjual produk ini.`,
      };
    }

    return {
      valid: true,
      kode: found.kode,
      potongan: found.potongan,
      penjual: found.penjual,
      message: `Voucher ${found.kode} aktif: potongan ${formatRupiah(found.potongan)} (${found.penjual === "admin" ? "Global Admin" : `Toko ${found.penjual}`}).`,
    };
  } catch {
    return {
      valid: false,
      kode,
      potongan: 0,
      message: "Gagal memvalidasi voucher ke database.",
    };
  }
}

export interface CheckoutSubmitResult {
  success?: boolean;
  error?: string;
  orderIds?: number[];
  grandTotal?: number;
}

export async function confirmCheckoutAction(payload: {
  mode: "direct" | "cart";
  directProductId?: number;
  directQuantity?: number;
  voucherCode?: string;
}): Promise<CheckoutSubmitResult> {
  const user = await requireUser();

  try {
    interface CheckoutLine {
      idProduk: number;
      namaProduk: string;
      hargaSatuan: number;
      jumlah: number;
      penjual: string;
    }

    const lines: CheckoutLine[] = [];

    if (payload.mode === "direct") {
      const prodId = Number(payload.directProductId ?? 0);
      const qty = Math.max(1, Math.min(99, Math.round(payload.directQuantity ?? 1)));
      if (!prodId) {
        return { error: "Produk yang dipilih tidak valid." };
      }

      const [produk] = await db
        .select()
        .from(produkKerajinan)
        .where(eq(produkKerajinan.id, prodId))
        .limit(1);

      if (!produk) {
        return { error: "Produk tidak ditemukan atau sudah dihapus." };
      }

      lines.push({
        idProduk: produk.id,
        namaProduk: produk.namaProduk,
        hargaSatuan: produk.harga,
        jumlah: qty,
        penjual: produk.penjual || "admin",
      });
    } else {
      const cartRows = await db
        .select({
          cartId: keranjang.id,
          jumlah: keranjang.jumlah,
          idProduk: produkKerajinan.id,
          namaProduk: produkKerajinan.namaProduk,
          harga: produkKerajinan.harga,
          penjual: produkKerajinan.penjual,
        })
        .from(keranjang)
        .innerJoin(produkKerajinan, eq(keranjang.idProduk, produkKerajinan.id))
        .where(eq(keranjang.username, user.username));

      if (cartRows.length === 0) {
        return { error: "Keranjang belanja Anda masih kosong." };
      }

      for (const row of cartRows) {
        lines.push({
          idProduk: row.idProduk,
          namaProduk: row.namaProduk,
          hargaSatuan: row.harga,
          jumlah: Math.max(1, row.jumlah ?? 1),
          penjual: row.penjual || "admin",
        });
      }
    }

    let voucherPotongan = 0;
    let voucherPenjual: string | null = null;
    const cleanCode = (payload.voucherCode ?? "").trim().toUpperCase();

    if (cleanCode) {
      const sellers = Array.from(
        new Set(["admin", ...lines.map((l) => l.penjual)])
      );
      const [foundVoucher] = await db
        .select()
        .from(vouchers)
        .where(
          and(
            eq(vouchers.kode, cleanCode),
            or(...sellers.map((s) => eq(vouchers.penjual, s)))
          )
        )
        .limit(1);

      if (foundVoucher) {
        voucherPotongan = foundVoucher.potongan;
        voucherPenjual = foundVoucher.penjual;
      }
    }

    let remainingDiscount = voucherPotongan;
    const createdIds: number[] = [];
    let grandTotal = 0;

    for (const line of lines) {
      const lineSubtotal = line.hargaSatuan * line.jumlah;
      let lineDiscount = 0;
      if (
        remainingDiscount > 0 &&
        (voucherPenjual === "admin" || voucherPenjual === line.penjual)
      ) {
        lineDiscount = Math.min(lineSubtotal, remainingDiscount);
        remainingDiscount -= lineDiscount;
      }
      const lineTotal = Math.max(0, lineSubtotal - lineDiscount);
      grandTotal += lineTotal;

      const [inserted] = await db
        .insert(pesanan)
        .values({
          username: user.username,
          idProduk: line.idProduk,
          penjual: line.penjual,
          totalHarga: lineTotal,
          statusPesanan: "Menunggu Pembayaran",
        })
        .returning({ id: pesanan.id });

      if (inserted) createdIds.push(inserted.id);
    }

    if (payload.mode === "cart") {
      await db.delete(keranjang).where(eq(keranjang.username, user.username));
    }

    revalidatePath("/", "layout");
    revalidatePath("/checkout");
    revalidatePath("/pesanan-saya");
    revalidatePath("/mitra");
    revalidatePath("/admin");

    return {
      success: true,
      orderIds: createdIds,
      grandTotal,
    };
  } catch {
    return {
      error: "Gagal memproses pesanan. Pastikan koneksi database aktif.",
    };
  }
}
