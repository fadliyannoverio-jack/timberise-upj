import "server-only";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";
import { STORAGE_BUCKET } from "@/lib/constants";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadImageToTimberiseStorage(
  file: File,
  prefix: "setor" | "mitra" | "admin"
): Promise<{ url?: string; error?: string }> {
  if (!file || file.size === 0) {
    return { error: "Pilih file gambar terlebih dahulu." };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return { error: "Ukuran gambar maksimal 5 MB." };
  }

  const ext = ALLOWED_MIME_TYPES[file.type.toLowerCase()];
  if (!ext) {
    return { error: "Format gambar harus JPG, PNG, WEBP, atau GIF." };
  }

  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);
  const fileName = `${prefix}_${Date.now()}_${crypto.randomBytes(6).toString("hex")}.${ext}`;
  const buffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(fileName, buffer, {
      contentType: file.type,
      upsert: false,
    });

  if (uploadError) {
    return {
      error: `Gagal mengunggah gambar ke Supabase Storage: ${uploadError.message}`,
    };
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(fileName);
  return { url: data.publicUrl };
}
