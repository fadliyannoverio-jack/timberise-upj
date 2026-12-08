"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/drizzle";
import { pesanan, produkKerajinan, vouchers } from "@/drizzle/schema";
import { requireRole } from "@/lib/auth";
import { ORDER_STATUSES, calculateSellingPrice } from "@/lib/constants";
import { uploadImageToTimberiseStorage } from "@/lib/storage";

export interface ActionFeedback {
  ok: boolean;
  message: string;
}

export async function updateOrderStatusMitraAction(
  orderId: number,
  statusPesanan: string
): Promise<ActionFeedback> {
  const user = await requireRole(["mitra"]);

  if (
    !ORDER_STATUSES.includes(statusPesanan as (typeof ORDER_STATUSES)[number])
  ) {
    return { ok: false, message: "Status pesanan tidak valid." };
  }

  try {
    await db
      .update(pesanan)
      .set({ statusPesanan })
      .where(and(eq(pesanan.id, orderId), eq(pesanan.penjual, user.username)));
  } catch {
    return { ok: false, message: "Gagal memperbarui status pesanan." };
  }

  revalidatePath("/mitra");
  revalidatePath("/pesanan-saya");
  revalidatePath("/admin");
  return {
    ok: true,
    message: `Status pesanan #TMB-${orderId} diperbarui menjadi "${statusPesanan}".`,
  };
}

export async function createProductMitraAction(
  formData: FormData
): Promise<ActionFeedback> {
  const user = await requireRole(["mitra"]);
  const namaProduk = String(formData.get("nama_produk") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const hargaVendorRaw = Number(formData.get("harga_vendor") ?? 0);
  const file = formData.get("gambar");

  if (!namaProduk || !deskripsi) {
    return { ok: false, message: "Nama dan deskripsi produk wajib diisi." };
  }

  if (!Number.isFinite(hargaVendorRaw) || hargaVendorRaw <= 0) {
    return { ok: false, message: "Harga vendor harus lebih dari Rp 0." };
  }

  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Unggah foto produk terlebih dahulu." };
  }

  const upload = await uploadImageToTimberiseStorage(file, "mitra");
  if (!upload.url) {
    return { ok: false, message: upload.error ?? "Gagal mengunggah foto." };
  }

  const { hargaVendor, biayaAdmin, hargaJual } =
    calculateSellingPrice(hargaVendorRaw);

  try {
    await db.insert(produkKerajinan).values({
      namaProduk,
      deskripsi,
      harga: hargaJual,
      hargaVendor,
      biayaAdmin,
      penjual: user.username,
      gambar: upload.url,
    });
  } catch {
    return { ok: false, message: "Gagal menambahkan produk ke database." };
  }

  updateTag("products");
  revalidatePath("/");
  revalidatePath("/mitra");
  revalidatePath("/marketplace");
  revalidatePath("/admin");
  return { ok: true, message: `Produk "${namaProduk}" berhasil ditambahkan.` };
}

export async function updateProductMitraAction(
  formData: FormData
): Promise<ActionFeedback> {
  const user = await requireRole(["mitra"]);
  const id = Number(formData.get("id") ?? 0);
  const namaProduk = String(formData.get("nama_produk") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const hargaVendorRaw = Number(formData.get("harga_vendor") ?? 0);
  const existingGambar = String(formData.get("existing_gambar") ?? "").trim();
  const file = formData.get("gambar");

  if (!id || !namaProduk || !deskripsi) {
    return { ok: false, message: "Data produk belum lengkap." };
  }

  if (!Number.isFinite(hargaVendorRaw) || hargaVendorRaw <= 0) {
    return { ok: false, message: "Harga vendor harus lebih dari Rp 0." };
  }

  let finalGambar = existingGambar;
  if (file instanceof File && file.size > 0) {
    const upload = await uploadImageToTimberiseStorage(file, "mitra");
    if (!upload.url) {
      return { ok: false, message: upload.error ?? "Gagal mengunggah foto baru." };
    }
    finalGambar = upload.url;
  }

  const { hargaVendor, biayaAdmin, hargaJual } =
    calculateSellingPrice(hargaVendorRaw);

  try {
    await db
      .update(produkKerajinan)
      .set({
        namaProduk,
        deskripsi,
        harga: hargaJual,
        hargaVendor,
        biayaAdmin,
        gambar: finalGambar,
      })
      .where(
        and(
          eq(produkKerajinan.id, id),
          eq(produkKerajinan.penjual, user.username)
        )
      );
  } catch {
    return { ok: false, message: "Gagal memperbarui produk." };
  }

  updateTag("products");
  updateTag(`product-${id}`);
  revalidatePath("/");
  revalidatePath("/mitra");
  revalidatePath("/marketplace");
  revalidatePath(`/marketplace/${id}`);
  revalidatePath("/admin");
  return { ok: true, message: `Produk "${namaProduk}" berhasil diperbarui.` };
}

export async function deleteProductMitraAction(
  productId: number
): Promise<ActionFeedback> {
  const user = await requireRole(["mitra"]);

  try {
    await db
      .delete(produkKerajinan)
      .where(
        and(
          eq(produkKerajinan.id, productId),
          eq(produkKerajinan.penjual, user.username)
        )
      );
  } catch {
    return { ok: false, message: "Gagal menghapus produk." };
  }

  updateTag("products");
  updateTag(`product-${productId}`);
  revalidatePath("/");
  revalidatePath("/mitra");
  revalidatePath("/marketplace");
  revalidatePath("/admin");
  return { ok: true, message: "Produk berhasil dihapus dari katalog." };
}

export async function createVoucherMitraAction(
  formData: FormData
): Promise<ActionFeedback> {
  const user = await requireRole(["mitra"]);
  const kode = String(formData.get("kode") ?? "")
    .trim()
    .toUpperCase();
  const potongan = Math.round(Number(formData.get("potongan") ?? 0));

  if (!kode || kode.length < 2) {
    return { ok: false, message: "Kode voucher minimal 2 karakter." };
  }

  if (!Number.isFinite(potongan) || potongan <= 0) {
    return { ok: false, message: "Nilai potongan harus lebih dari Rp 0." };
  }

  try {
    await db.insert(vouchers).values({
      kode,
      potongan,
      penjual: user.username,
    });
  } catch {
    return { ok: false, message: "Gagal membuat voucher toko." };
  }

  revalidatePath("/mitra");
  return { ok: true, message: `Voucher ${kode} berhasil dibuat.` };
}

export async function deleteVoucherMitraAction(
  voucherId: number
): Promise<ActionFeedback> {
  const user = await requireRole(["mitra"]);

  try {
    await db
      .delete(vouchers)
      .where(
        and(eq(vouchers.id, voucherId), eq(vouchers.penjual, user.username))
      );
  } catch {
    return { ok: false, message: "Gagal menghapus voucher." };
  }

  revalidatePath("/mitra");
  return { ok: true, message: "Voucher berhasil dihapus." };
}
