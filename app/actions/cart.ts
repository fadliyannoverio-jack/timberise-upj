"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/drizzle";
import { keranjang } from "@/drizzle/schema";
import { getSessionUser } from "@/lib/auth";

export interface CartActionResult {
  ok: boolean;
  requiresLogin?: boolean;
  message: string;
}

export async function addToCartAction(
  idProduk: number,
  quantity = 1
): Promise<CartActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      requiresLogin: true,
      message: "Masuk terlebih dahulu untuk menambahkan produk ke keranjang.",
    };
  }

  const qty = Math.max(1, Math.min(99, Math.round(quantity)));

  try {
    const [existing] = await db
      .select()
      .from(keranjang)
      .where(
        and(
          eq(keranjang.username, user.username),
          eq(keranjang.idProduk, idProduk)
        )
      )
      .limit(1);

    if (existing) {
      await db
        .update(keranjang)
        .set({ jumlah: (existing.jumlah ?? 1) + qty })
        .where(eq(keranjang.id, existing.id));
    } else {
      await db.insert(keranjang).values({
        username: user.username,
        idProduk,
        jumlah: qty,
      });
    }
  } catch {
    return {
      ok: false,
      message: "Gagal menambahkan produk ke keranjang. Periksa koneksi database.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/checkout");

  return {
    ok: true,
    message: "Produk ditambahkan ke keranjang.",
  };
}

export async function updateCartQtyAction(
  cartItemId: number,
  nextQty: number
): Promise<CartActionResult> {
  const user = await getSessionUser();
  if (!user) {
    return {
      ok: false,
      requiresLogin: true,
      message: "Sesi berakhir. Silakan masuk kembali.",
    };
  }

  try {
    if (nextQty <= 0) {
      await db
        .delete(keranjang)
        .where(
          and(
            eq(keranjang.id, cartItemId),
            eq(keranjang.username, user.username)
          )
        );
    } else {
      await db
        .update(keranjang)
        .set({ jumlah: Math.min(99, Math.round(nextQty)) })
        .where(
          and(
            eq(keranjang.id, cartItemId),
            eq(keranjang.username, user.username)
          )
        );
    }
  } catch {
    return {
      ok: false,
      message: "Gagal memperbarui jumlah item di keranjang.",
    };
  }

  revalidatePath("/", "layout");
  revalidatePath("/checkout");
  return { ok: true, message: "Keranjang diperbarui." };
}

export async function removeCartItemAction(
  cartItemId: number
): Promise<CartActionResult> {
  return updateCartQtyAction(cartItemId, 0);
}
