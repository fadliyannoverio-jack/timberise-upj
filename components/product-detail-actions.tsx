"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag } from "lucide-react";
import { addToCartAction } from "@/app/actions/cart";
import { Button } from "@/components/ui/button";

export function ProductDetailActions({
  produkId,
  namaProduk,
  isLoggedIn,
}: {
  produkId: number;
  namaProduk: string;
  isLoggedIn: boolean;
}) {
  const router = useRouter();
  const [qty, setQty] = React.useState(1);
  const [loading, setLoading] = React.useState(false);

  async function handleAddToCart() {
    if (!isLoggedIn) {
      toast.info("Silakan masuk terlebih dahulu untuk menambahkan ke keranjang.");
      router.push(`/login?next=/marketplace/${produkId}`);
      return;
    }

    setLoading(true);
    const res = await addToCartAction(produkId, qty);
    setLoading(false);

    if (res.requiresLogin) {
      router.push(`/login?next=/marketplace/${produkId}`);
      return;
    }

    if (!res.ok) {
      toast.error(res.message);
      return;
    }

    toast.success(`${qty}x "${namaProduk}" ditambahkan ke keranjang.`);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-foreground">Jumlah:</span>
        <div className="inline-flex items-center rounded-lg border border-border bg-background">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setQty((prev) => Math.max(1, prev - 1))}
            aria-label="Kurangi jumlah"
            className="min-h-11 min-w-11"
          >
            <Minus className="size-4" aria-hidden="true" />
          </Button>
          <span
            className="min-w-10 text-center text-sm font-bold"
            aria-live="polite"
          >
            {qty}
          </span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setQty((prev) => Math.min(99, prev + 1))}
            aria-label="Tambah jumlah"
            className="min-h-11 min-w-11"
          >
            <Plus className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {isLoggedIn ? (
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={handleAddToCart}
            className="min-h-11 flex-1 gap-2 rounded-lg text-sm font-semibold"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            <span>
              {loading ? "Menambahkan..." : "Tambah ke Keranjang"}
            </span>
          </Button>
          <Link
            href={`/checkout?id=${produkId}`}
            className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-cedar px-5 text-sm font-bold text-cedar-foreground transition-opacity hover:opacity-90"
          >
            Lanjut ke Checkout
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Link
            href={`/login?next=/marketplace/${produkId}`}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Masuk untuk Membeli
          </Link>
          <span className="text-xs text-muted-foreground">
            Diperlukan akun aktif untuk menambahkan keranjang dan memesan.
          </span>
        </div>
      )}
    </div>
  );
}
