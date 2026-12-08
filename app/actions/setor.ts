"use server";

import { revalidatePath, updateTag } from "next/cache";
import { db } from "@/drizzle";
import { dataSampah, logSetor } from "@/drizzle/schema";
import { getSessionUser } from "@/lib/auth";
import {
  CO2_FACTOR_KG_PER_KG_WOOD,
  POINTS_PER_KG_WOOD,
} from "@/lib/constants";
import { uploadImageToTimberiseStorage } from "@/lib/storage";

export interface SetorActionResult {
  success?: boolean;
  error?: string;
  lokasi?: string;
  beratKg?: number;
  poinDidapat?: number;
  co2Prevented?: number;
  imageUrl?: string;
}

export async function submitSetorAction(
  _prevState: SetorActionResult,
  formData: FormData
): Promise<SetorActionResult> {
  const lokasi = String(formData.get("kecamatan") ?? "").trim();
  const beratRaw = Number(formData.get("jumlah_tonase") ?? 0);
  const file = formData.get("foto_limbah");

  if (!lokasi) {
    return { error: "Pilih lokasi drop-point UPJ terlebih dahulu." };
  }

  if (!Number.isFinite(beratRaw) || beratRaw <= 0) {
    return { error: "Masukkan berat kayu yang valid (lebih dari 0 Kg)." };
  }

  if (!(file instanceof File) || file.size === 0) {
    return { error: "Unggah foto bukti limbah kayu terlebih dahulu." };
  }

  const upload = await uploadImageToTimberiseStorage(file, "setor");
  if (!upload.url) {
    return { error: upload.error ?? "Gagal mengunggah foto bukti." };
  }

  const sessionUser = await getSessionUser();
  const username = sessionUser?.username ?? "anonim";
  const poinDidapat = Math.round(beratRaw * POINTS_PER_KG_WOOD);
  const today = new Date().toISOString().slice(0, 10);

  try {
    await db.insert(dataSampah).values({
      kecamatan: lokasi,
      jumlahTonase: beratRaw,
      tanggalUpdate: today,
    });

    await db.insert(logSetor).values({
      username,
      lokasiDropPoint: lokasi,
      beratKg: beratRaw,
      poinDidapat,
    });
  } catch {
    return {
      error:
        "Gagal menyimpan setoran ke database. Pastikan DATABASE_URL pada file .env sudah diisi dengan benar.",
    };
  }

  updateTag("waste-telemetry");
  revalidatePath("/");
  revalidatePath("/setor");
  revalidatePath("/pesanan-saya");
  revalidatePath("/admin");

  return {
    success: true,
    lokasi,
    beratKg: beratRaw,
    poinDidapat,
    co2Prevented: Number((beratRaw * CO2_FACTOR_KG_PER_KG_WOOD).toFixed(2)),
    imageUrl: upload.url,
  };
}
