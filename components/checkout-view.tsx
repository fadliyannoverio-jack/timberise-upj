"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
} from "lucide-react";
import {
  removeCartItemAction,
  updateCartQtyAction,
} from "@/app/actions/cart";
import {
  confirmCheckoutAction,
  validateVoucherAction,
} from "@/app/actions/checkout";
import { formatRupiah, getSellerMeta } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export interface CheckoutItem {
  cartId?: number;
  idProduk: number;
  namaProduk: string;
  deskripsi: string;
  harga: number;
  penjual: string;
  gambar: string;
  jumlah: number;
}

export function CheckoutView({
  mode,
  initialItems,
}: {
  mode: "direct" | "cart";
  initialItems: CheckoutItem[];
}) {
  const [items, setItems] = React.useState<CheckoutItem[]>(initialItems);
  const [voucherInput, setVoucherInput] = React.useState("");
  const [appliedVoucher, setAppliedVoucher] = React.useState<{
    kode: string;
    potongan: number;
    penjual: string;
    message: string;
  } | null>(null);
  const [voucherError, setVoucherError] = React.useState<string | null>(null);
  const [validatingVoucher, setValidatingVoucher] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [completed, setCompleted] = React.useState<{
    orderIds: number[];
    grandTotal: number;
  } | null>(null);

  const subtotal = items.reduce((sum, i) => sum + i.harga * i.jumlah, 0);

  const eligibleSubtotal = appliedVoucher
    ? items
        .filter(
          (i) =>
            appliedVoucher.penjual === "admin" ||
            appliedVoucher.penjual === i.penjual
        )
        .reduce((sum, i) => sum + i.harga * i.jumlah, 0)
    : 0;

  const discount = appliedVoucher
    ? Math.min(eligibleSubtotal, appliedVoucher.potongan)
    : 0;

  const grandTotal = Math.max(0, subtotal - discount);

  async function handleQtyChange(index: number, nextQty: number) {
    const target = items[index];
    if (!target) return;

    if (mode === "direct") {
      const clamped = Math.max(1, Math.min(99, nextQty));
      setItems((prev) =>
        prev.map((item, idx) =>
          idx === index ? { ...item, jumlah: clamped } : item
        )
      );
      return;
    }

    if (!target.cartId) return;
    const res = await updateCartQtyAction(target.cartId, nextQty);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }

    if (nextQty <= 0) {
      setItems((prev) => prev.filter((_, idx) => idx !== index));
      toast.success("Item dihapus dari keranjang.");
    } else {
      setItems((prev) =>
        prev.map((item, idx) =>
          idx === index ? { ...item, jumlah: nextQty } : item
        )
      );
    }
  }

  async function handleRemoveCartItem(cartId: number) {
    const res = await removeCartItemAction(cartId);
    if (!res.ok) {
      toast.error(res.message);
      return;
    }
    setItems((prev) => prev.filter((item) => item.cartId !== cartId));
    toast.success("Item dihapus dari keranjang.");
  }

  async function handleApplyVoucher(e: React.FormEvent) {
    e.preventDefault();
    setVoucherError(null);
    setValidatingVoucher(true);

    const sellers = items.map((i) => i.penjual);
    const res = await validateVoucherAction(voucherInput, sellers);
    setValidatingVoucher(false);

    if (!res.valid) {
      setAppliedVoucher(null);
      setVoucherError(res.message);
      toast.error(res.message);
      return;
    }

    setAppliedVoucher({
      kode: res.kode,
      potongan: res.potongan,
      penjual: res.penjual ?? "admin",
      message: res.message,
    });
    toast.success(res.message);
  }

  async function handleConfirmOrder() {
    setSubmitting(true);
    const res = await confirmCheckoutAction({
      mode,
      directProductId: mode === "direct" ? items[0]?.idProduk : undefined,
      directQuantity: mode === "direct" ? items[0]?.jumlah : undefined,
      voucherCode: appliedVoucher?.kode,
    });
    setSubmitting(false);

    if (!res.success) {
      toast.error(res.error ?? "Gagal membuat pesanan.");
      return;
    }

    toast.success("Pesanan berhasil dicatat ke sistem TIMBERISE.");
    setCompleted({
      orderIds: res.orderIds ?? [],
      grandTotal: res.grandTotal ?? grandTotal,
    });
  }

  if (completed) {
    return (
      <div
        role="status"
        className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center shadow-xs"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-eco-soft text-eco">
          <CheckCircle2 className="size-7" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-foreground">
          Pesanan berhasil dicatat
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Nomor pesanan:{" "}
          <strong className="text-foreground">
            {completed.orderIds.map((id) => `#TMB-${id}`).join(", ")}
          </strong>{" "}
          dengan total{" "}
          <strong className="text-foreground">
            {formatRupiah(completed.grandTotal)}
          </strong>{" "}
          (status: Menunggu Pembayaran).
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/pesanan-saya"
            className="inline-flex min-h-11 items-center rounded-lg bg-eco px-5 text-sm font-semibold text-eco-foreground"
          >
            Lihat Pesanan Saya
          </Link>
          <Link
            href="/marketplace"
            className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-secondary"
          >
            Lanjut Belanja
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-border bg-card p-8 text-center shadow-xs">
        <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-secondary text-primary">
          <ShoppingBag className="size-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-bold text-foreground">
          Keranjang belanja masih kosong
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Pilih produk kerajinan upcycling dari katalog marketplace terlebih
          dahulu sebelum melakukan checkout.
        </p>
        <Link
          href="/marketplace"
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Jelajahi Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Konfirmasi Checkout
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {mode === "direct"
            ? "Pembelian langsung satu produk."
            : `Terdapat ${items.length} jenis produk di keranjang Anda.`}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Items list */}
        <div className="space-y-4 lg:col-span-7">
          {items.map((item, idx) => {
            const sellerMeta = getSellerMeta(item.penjual);
            return (
              <div
                key={item.cartId ?? item.idProduk}
                className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center"
              >
                <img
                  src={item.gambar}
                  alt={item.namaProduk}
                  width={120}
                  height={90}
                  className="aspect-[4/3] w-full rounded-lg border border-border object-cover sm:w-28"
                />

                <div className="min-w-0 flex-1 space-y-1">
                  <span
                    className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                      sellerMeta.type === "admin"
                        ? "bg-primary/10 text-primary"
                        : "bg-eco-soft text-eco"
                    }`}
                  >
                    {sellerMeta.badge}
                  </span>
                  <h2 className="text-base font-bold text-foreground">
                    {item.namaProduk}
                  </h2>
                  <p className="text-sm font-semibold text-primary">
                    {formatRupiah(item.harga)} / unit
                  </p>
                </div>

                <div className="flex items-center justify-between gap-2 sm:justify-end">
                  <div className="inline-flex items-center rounded-lg border border-border bg-background">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQtyChange(idx, item.jumlah - 1)}
                      aria-label={`Kurangi jumlah ${item.namaProduk}`}
                      className="min-h-10 min-w-10"
                    >
                      <Minus className="size-3.5" aria-hidden="true" />
                    </Button>
                    <span className="min-w-8 text-center text-sm font-bold">
                      {item.jumlah}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQtyChange(idx, item.jumlah + 1)}
                      aria-label={`Tambah jumlah ${item.namaProduk}`}
                      className="min-h-10 min-w-10"
                    >
                      <Plus className="size-3.5" aria-hidden="true" />
                    </Button>
                  </div>

                  {mode === "cart" && item.cartId && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveCartItem(item.cartId!)}
                      aria-label={`Hapus ${item.namaProduk} dari keranjang`}
                      className="min-h-10 min-w-10 text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary & Promo */}
        <aside className="rounded-xl border border-border bg-card p-6 shadow-xs lg:col-span-5">
          <form
            onSubmit={handleApplyVoucher}
            className="space-y-3 border-b border-border pb-5"
          >
            <Label htmlFor="kode_voucher" className="flex items-center gap-1.5">
              <Tag className="size-3.5 text-eco" aria-hidden="true" />
              <span>Kode Promo / Voucher</span>
            </Label>
            <div className="flex gap-2">
              <Input
                id="kode_voucher"
                type="text"
                value={voucherInput}
                onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                placeholder="Contoh: DISKON atau UPJ"
                className="min-h-11 uppercase"
              />
              <Button
                type="submit"
                variant="outline"
                disabled={validatingVoucher}
                className="min-h-11 shrink-0 font-semibold"
              >
                {validatingVoucher ? "Cek..." : "Terapkan"}
              </Button>
            </div>

            {appliedVoucher && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-eco/40 bg-eco-soft p-3 text-xs text-eco"
              >
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{appliedVoucher.message}</span>
              </div>
            )}

            {voucherError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-xs text-destructive"
              >
                <AlertCircle
                  className="mt-0.5 size-4 shrink-0"
                  aria-hidden="true"
                />
                <span>{voucherError}</span>
              </div>
            )}
          </form>

          <div className="space-y-2.5 py-5 text-sm">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal produk</span>
              <span>{formatRupiah(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between font-medium text-eco">
                <span>Potongan voucher ({appliedVoucher?.kode})</span>
                <span>-{formatRupiah(discount)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-border pt-3">
              <span className="font-bold text-foreground">Total Bayar</span>
              <span className="text-2xl font-extrabold text-primary">
                {formatRupiah(grandTotal)}
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <Button
              type="button"
              disabled={submitting}
              onClick={handleConfirmOrder}
              className="min-h-11 w-full rounded-lg bg-cedar text-sm font-bold text-cedar-foreground hover:opacity-90"
            >
              {submitting ? "Membuat pesanan..." : "Buat Pesanan Sekarang"}
            </Button>
            <Link
              href="/marketplace"
              className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-border bg-card text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
            >
              Kembali ke Marketplace
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
