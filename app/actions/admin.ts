"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/drizzle";
import {
  dataSampah,
  pesanan,
  produkKerajinan,
  users,
  vouchers,
  type UserRole,
} from "@/drizzle/schema";
import { hashPassword, requireRole } from "@/lib/auth";
import { ORDER_STATUSES, calculateSellingPrice } from "@/lib/constants";
import { uploadImageToTimberiseStorage } from "@/lib/storage";

export interface AdminActionFeedback {
  ok: boolean;
  message: string;
}

// Data volume limbah kayu
export async function createSampahAdminAction(
  formData: FormData
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  const kecamatan = String(formData.get("kecamatan") ?? "").trim();
  const jumlahTonase = Number(formData.get("jumlah_tonase") ?? 0);
  const tanggalUpdate =
    String(formData.get("tanggal_update") ?? "").trim() ||
    new Date().toISOString().slice(0, 10);

  if (!kecamatan) {
    return { ok: false, message: "Lokasi sumber kayu wajib diisi." };
  }
  if (!Number.isFinite(jumlahTonase) || jumlahTonase <= 0) {
    return { ok: false, message: "Volume limbah harus lebih dari 0 Kg." };
  }

  try {
    await db.insert(dataSampah).values({
      kecamatan,
      jumlahTonase,
      tanggalUpdate,
    });
  } catch {
    return { ok: false, message: "Gagal menambahkan data limbah." };
  }

  updateTag("waste-telemetry");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: "Data volume limbah berhasil ditambahkan." };
}

export async function updateSampahAdminAction(
  formData: FormData
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  const id = Number(formData.get("id") ?? 0);
  const kecamatan = String(formData.get("kecamatan") ?? "").trim();
  const jumlahTonase = Number(formData.get("jumlah_tonase") ?? 0);
  const tanggalUpdate = String(formData.get("tanggal_update") ?? "").trim();

  if (!id || !kecamatan || !tanggalUpdate) {
    return { ok: false, message: "Data limbah tidak lengkap." };
  }
  if (!Number.isFinite(jumlahTonase) || jumlahTonase <= 0) {
    return { ok: false, message: "Volume limbah harus lebih dari 0 Kg." };
  }

  try {
    await db
      .update(dataSampah)
      .set({ kecamatan, jumlahTonase, tanggalUpdate })
      .where(eq(dataSampah.id, id));
  } catch {
    return { ok: false, message: "Gagal memperbarui data limbah." };
  }

  updateTag("waste-telemetry");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: "Data limbah berhasil diperbarui." };
}

export async function deleteSampahAdminAction(
  id: number
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  try {
    await db.delete(dataSampah).where(eq(dataSampah.id, id));
  } catch {
    return { ok: false, message: "Gagal menghapus data limbah." };
  }

  updateTag("waste-telemetry");
  revalidatePath("/");
  revalidatePath("/admin");
  return { ok: true, message: "Data limbah berhasil dihapus." };
}

// Pembaruan status pesanan
export async function updateOrderStatusAdminAction(
  orderId: number,
  statusPesanan: string
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  if (
    !ORDER_STATUSES.includes(statusPesanan as (typeof ORDER_STATUSES)[number])
  ) {
    return { ok: false, message: "Status pesanan tidak valid." };
  }

  try {
    await db
      .update(pesanan)
      .set({ statusPesanan })
      .where(eq(pesanan.id, orderId));
  } catch {
    return { ok: false, message: "Gagal memperbarui status pesanan." };
  }

  revalidatePath("/admin");
  revalidatePath("/mitra");
  revalidatePath("/pesanan-saya");
  return {
    ok: true,
    message: `Status pesanan #TMB-${orderId} diperbarui menjadi "${statusPesanan}".`,
  };
}

// Pengelolaan produk kerajinan
export async function createProductAdminAction(
  formData: FormData
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  const namaProduk = String(formData.get("nama_produk") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const hargaVendorRaw = Number(formData.get("harga_vendor") ?? 0);
  const file = formData.get("gambar");

  if (!namaProduk || !deskripsi) {
    return { ok: false, message: "Nama dan deskripsi produk wajib diisi." };
  }
  if (!Number.isFinite(hargaVendorRaw) || hargaVendorRaw <= 0) {
    return { ok: false, message: "Harga dasar harus lebih dari Rp 0." };
  }
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, message: "Unggah foto produk terlebih dahulu." };
  }

  const upload = await uploadImageToTimberiseStorage(file, "admin");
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
      penjual: "admin",
      gambar: upload.url,
    });
  } catch {
    return { ok: false, message: "Gagal menyimpan produk ke database." };
  }

  updateTag("products");
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/marketplace");
  return { ok: true, message: `Produk "${namaProduk}" berhasil ditambahkan.` };
}

export async function updateProductAdminAction(
  formData: FormData
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  const id = Number(formData.get("id") ?? 0);
  const namaProduk = String(formData.get("nama_produk") ?? "").trim();
  const deskripsi = String(formData.get("deskripsi") ?? "").trim();
  const hargaVendorRaw = Number(formData.get("harga_vendor") ?? 0);
  const existingGambar = String(formData.get("existing_gambar") ?? "").trim();
  const file = formData.get("gambar");

  if (!id || !namaProduk || !deskripsi) {
    return { ok: false, message: "Data produk tidak lengkap." };
  }
  if (!Number.isFinite(hargaVendorRaw) || hargaVendorRaw <= 0) {
    return { ok: false, message: "Harga dasar harus lebih dari Rp 0." };
  }

  let finalGambar = existingGambar;
  if (file instanceof File && file.size > 0) {
    const upload = await uploadImageToTimberiseStorage(file, "admin");
    if (!upload.url) {
      return { ok: false, message: upload.error ?? "Gagal mengunggah foto." };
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
      .where(eq(produkKerajinan.id, id));
  } catch {
    return { ok: false, message: "Gagal memperbarui produk." };
  }

  updateTag("products");
  updateTag(`product-${id}`);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/marketplace");
  revalidatePath(`/marketplace/${id}`);
  revalidatePath("/mitra");
  return { ok: true, message: `Produk "${namaProduk}" berhasil diperbarui.` };
}

export async function deleteProductAdminAction(
  id: number
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  try {
    await db.delete(produkKerajinan).where(eq(produkKerajinan.id, id));
  } catch {
    return { ok: false, message: "Gagal menghapus produk." };
  }

  updateTag("products");
  updateTag(`product-${id}`);
  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/marketplace");
  revalidatePath("/mitra");
  return { ok: true, message: "Produk berhasil dihapus." };
}

// Pengelolaan akun pengguna
export async function createUserAdminAction(
  formData: FormData
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const rawRole = String(formData.get("role") ?? "user");
  const role: UserRole =
    rawRole === "admin" || rawRole === "mitra" ? rawRole : "user";

  if (!username || username.length < 3) {
    return { ok: false, message: "Username minimal 3 karakter." };
  }
  if (password.length < 4) {
    return { ok: false, message: "Password minimal 4 karakter." };
  }

  try {
    const [existing] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.username, username))
      .limit(1);

    if (existing) {
      return { ok: false, message: `Username "${username}" sudah terdaftar.` };
    }

    await db.insert(users).values({
      username,
      password: hashPassword(password),
      role,
    });
  } catch {
    return { ok: false, message: "Gagal membuat akun baru." };
  }

  revalidatePath("/admin");
  return { ok: true, message: `Akun "${username}" (${role}) berhasil dibuat.` };
}

export async function updateUserAdminAction(
  formData: FormData
): Promise<AdminActionFeedback> {
  const actor = await requireRole(["admin"]);
  const id = Number(formData.get("id") ?? 0);
  const newPassword = String(formData.get("password") ?? "");
  const rawRole = String(formData.get("role") ?? "user");
  const role: UserRole =
    rawRole === "admin" || rawRole === "mitra" ? rawRole : "user";

  if (!id) {
    return { ok: false, message: "ID akun tidak valid." };
  }

  if (id === actor.id && role !== "admin") {
    return {
      ok: false,
      message: "Tidak dapat menurunkan peran akun Anda sendiri.",
    };
  }

  try {
    const updateValues: { role: UserRole; password?: string } = { role };
    if (newPassword.trim().length > 0) {
      if (newPassword.trim().length < 4) {
        return {
          ok: false,
          message: "Password baru minimal 4 karakter.",
        };
      }
      updateValues.password = hashPassword(newPassword.trim());
    }

    await db.update(users).set(updateValues).where(eq(users.id, id));
  } catch {
    return { ok: false, message: "Gagal memperbarui akun pengguna." };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Data akun berhasil diperbarui." };
}

export async function deleteUserAdminAction(
  id: number
): Promise<AdminActionFeedback> {
  const actor = await requireRole(["admin"]);
  if (id === actor.id) {
    return {
      ok: false,
      message: "Tidak dapat menghapus akun yang sedang aktif digunakan.",
    };
  }

  try {
    await db.delete(users).where(eq(users.id, id));
  } catch {
    return { ok: false, message: "Gagal menghapus akun pengguna." };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Akun pengguna berhasil dihapus." };
}

// Voucher diskon global admin
export async function createVoucherAdminAction(
  formData: FormData
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  const kode = String(formData.get("kode") ?? "")
    .trim()
    .toUpperCase();
  const potongan = Math.round(Number(formData.get("potongan") ?? 0));

  if (!kode || kode.length < 2) {
    return { ok: false, message: "Kode voucher minimal 2 karakter." };
  }
  if (!Number.isFinite(potongan) || potongan <= 0) {
    return { ok: false, message: "Potongan harga harus lebih dari Rp 0." };
  }

  try {
    await db.insert(vouchers).values({
      kode,
      potongan,
      penjual: "admin",
    });
  } catch {
    return { ok: false, message: "Gagal membuat voucher admin." };
  }

  revalidatePath("/admin");
  return { ok: true, message: `Voucher ${kode} berhasil dibuat.` };
}

export async function deleteVoucherAdminAction(
  id: number
): Promise<AdminActionFeedback> {
  await requireRole(["admin"]);
  try {
    await db
      .delete(vouchers)
      .where(and(eq(vouchers.id, id), eq(vouchers.penjual, "admin")));
  } catch {
    return { ok: false, message: "Gagal menghapus voucher." };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Voucher berhasil dihapus." };
}
