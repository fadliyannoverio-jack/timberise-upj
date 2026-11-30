"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Calculator,
  Globe,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Store,
  Trash2,
} from "lucide-react";
import type { ProdukKerajinan, Voucher } from "@/drizzle/schema";
import { logoutAction } from "@/app/actions/auth";
import {
  createProductMitraAction,
  createVoucherMitraAction,
  deleteProductMitraAction,
  deleteVoucherMitraAction,
  updateOrderStatusMitraAction,
  updateProductMitraAction,
} from "@/app/actions/mitra";
import {
  ORDER_STATUSES,
  calculateSellingPrice,
  formatRupiah,
} from "@/lib/constants";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export interface MitraOrderRow {
  id: number;
  username: string;
  namaProduk: string | null;
  totalHarga: number;
  statusPesanan: string | null;
  tanggalPesan: string | null;
}

interface MitraWorkspaceProps {
  username: string;
  orders: MitraOrderRow[];
  products: ProdukKerajinan[];
  vouchers: Voucher[];
}

export function MitraWorkspace({
  username,
  orders,
  products,
  vouchers,
}: MitraWorkspaceProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Add Product modal
  const [addProductOpen, setAddProductOpen] = React.useState(false);
  const [addVendorPrice, setAddVendorPrice] = React.useState("30000");
  const [submittingProduct, setSubmittingProduct] = React.useState(false);

  // Edit Product modal
  const [editingProduct, setEditingProduct] =
    React.useState<ProdukKerajinan | null>(null);
  const [editVendorPrice, setEditVendorPrice] = React.useState("0");

  // Add Voucher modal
  const [addVoucherOpen, setAddVoucherOpen] = React.useState(false);
  const [submittingVoucher, setSubmittingVoucher] = React.useState(false);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = React.useState<{
    type: "product" | "voucher";
    id: number;
    label: string;
  } | null>(null);

  // Per-order status saving
  const [savingOrderId, setSavingOrderId] = React.useState<number | null>(null);
  const [orderStatusDraft, setOrderStatusDraft] = React.useState<
    Record<number, string>
  >({});

  const addSim = calculateSellingPrice(Number(addVendorPrice) || 0);
  const editSim = calculateSellingPrice(Number(editVendorPrice) || 0);

  function openEditModal(product: ProdukKerajinan) {
    const inferredVendor =
      product.hargaVendor > 0
        ? product.hargaVendor
        : Math.round(product.harga / 1.11);
    setEditVendorPrice(String(inferredVendor));
    setEditingProduct(product);
  }

  async function handleOrderSave(orderId: number, currentStatus: string | null) {
    const nextStatus =
      orderStatusDraft[orderId] ?? currentStatus ?? "Menunggu Pembayaran";
    setSavingOrderId(orderId);
    const res = await updateOrderStatusMitraAction(orderId, nextStatus);
    setSavingOrderId(null);
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  }

  async function handleCreateProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setSubmittingProduct(true);
    const res = await createProductMitraAction(formData);
    setSubmittingProduct(false);
    if (res.ok) {
      toast.success(res.message);
      setAddProductOpen(false);
      setAddVendorPrice("30000");
    } else {
      toast.error(res.message);
    }
  }

  async function handleUpdateProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setSubmittingProduct(true);
    const res = await updateProductMitraAction(formData);
    setSubmittingProduct(false);
    if (res.ok) {
      toast.success(res.message);
      setEditingProduct(null);
    } else {
      toast.error(res.message);
    }
  }

  async function handleCreateVoucher(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setSubmittingVoucher(true);
    const res = await createVoucherMitraAction(formData);
    setSubmittingVoucher(false);
    if (res.ok) {
      toast.success(res.message);
      setAddVoucherOpen(false);
    } else {
      toast.error(res.message);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    const res =
      target.type === "product"
        ? await deleteProductMitraAction(target.id)
        : await deleteVoucherMitraAction(target.id);

    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  }

  return (
    <div className="min-h-[calc(100vh-80px)] lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Navigasi mitra"
        className="hidden flex-col border-r border-border bg-sidebar p-5 lg:flex"
      >
        <Link
          href="/"
          className="mb-6 flex items-center gap-2.5 font-display text-base font-extrabold text-foreground"
        >
          <BrandMark className="size-6 text-cedar" />
          <span>TIMBERISE</span>
        </Link>

        <p className="mb-2 px-2 text-xs font-bold tracking-wider text-muted-foreground uppercase">
          Ruang Kerja Mitra
        </p>

        <nav className="space-y-1">
          <Link
            href="/mitra"
            aria-current="page"
            className="flex min-h-11 items-center gap-2.5 rounded-lg bg-primary/10 px-3 text-sm font-semibold text-primary"
          >
            <Store className="size-4" aria-hidden="true" />
            <span>Dashboard Toko</span>
          </Link>
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2.5 rounded-lg px-3 text-sm font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          >
            <Globe className="size-4" aria-hidden="true" />
            <span>Lihat Situs Publik</span>
          </Link>
        </nav>

        <div className="mt-auto border-t border-border pt-4">
          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              className="min-h-11 w-full justify-start gap-2.5 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Keluar</span>
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex flex-col">
        {/* Mobile Top Bar */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:hidden">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-bold text-foreground"
          >
            <BrandMark className="size-5 text-primary" />
            <span>TIMBERISE Mitra</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 gap-2 px-3 font-semibold"
                  />
                }
              >
                <Menu className="size-4" aria-hidden="true" />
                <span>Menu</span>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px]">
                <SheetHeader className="border-b border-border pb-4 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <BrandMark className="size-5 text-primary" />
                    <span>TIMBERISE Mitra</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Link
                    href="/mitra"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-2 rounded-lg bg-primary/10 px-3 text-sm font-semibold text-primary"
                  >
                    <Store className="size-4" aria-hidden="true" />
                    <span>Dashboard Toko</span>
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-foreground hover:bg-secondary"
                  >
                    <Globe className="size-4" aria-hidden="true" />
                    <span>Lihat Situs Publik</span>
                  </Link>
                  <div className="mt-auto border-t border-border pt-4">
                    <form action={logoutAction}>
                      <Button
                        type="submit"
                        variant="ghost"
                        className="min-h-11 w-full justify-start gap-2 text-destructive"
                      >
                        <LogOut className="size-4" aria-hidden="true" />
                        <span>Keluar</span>
                      </Button>
                    </form>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
                Panel Mitra Penjual
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                Toko {username}
              </h1>
            </div>
            <div className="hidden lg:block">
              <ThemeToggle />
            </div>
          </div>

          <Tabs defaultValue="pesanan" className="space-y-6">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-secondary/60 p-1">
              <TabsTrigger value="pesanan" className="min-h-10 px-4">
                Pesanan Masuk ({orders.length})
              </TabsTrigger>
              <TabsTrigger value="produk" className="min-h-10 px-4">
                Produk Saya ({products.length})
              </TabsTrigger>
              <TabsTrigger value="voucher" className="min-h-10 px-4">
                Voucher Toko ({vouchers.length})
              </TabsTrigger>
            </TabsList>

            {/* TAB PESANAN */}
            <TabsContent value="pesanan" className="space-y-4">
              <h2 className="text-lg font-bold text-foreground">
                Pesanan Pelanggan
              </h2>

              {orders.length === 0 ? (
                <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
                  <h3 className="text-base font-bold text-foreground">
                    Belum ada pesanan masuk
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Pesanan pembeli untuk produk toko Anda akan muncul di sini.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Pembeli</th>
                        <th className="px-4 py-3">Produk</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Status &amp; Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.map((order) => {
                        const value =
                          orderStatusDraft[order.id] ??
                          order.statusPesanan ??
                          "Menunggu Pembayaran";
                        return (
                          <tr key={order.id}>
                            <td className="px-4 py-3 font-bold whitespace-nowrap">
                              #TMB-{order.id}
                            </td>
                            <td className="px-4 py-3">{order.username}</td>
                            <td className="px-4 py-3">
                              {order.namaProduk ?? "Produk dihapus"}
                            </td>
                            <td className="px-4 py-3 font-bold whitespace-nowrap text-eco">
                              {formatRupiah(order.totalHarga)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  aria-label={`Status pesanan #TMB-${order.id}`}
                                  value={value}
                                  onChange={(e) =>
                                    setOrderStatusDraft((prev) => ({
                                      ...prev,
                                      [order.id]: e.target.value,
                                    }))
                                  }
                                  className="min-h-10 rounded-lg border border-input bg-background px-2.5 text-xs font-medium"
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                                <Button
                                  type="button"
                                  disabled={savingOrderId === order.id}
                                  onClick={() =>
                                    handleOrderSave(
                                      order.id,
                                      order.statusPesanan
                                    )
                                  }
                                  className="min-h-10 bg-eco px-3 text-xs font-semibold text-eco-foreground hover:opacity-90"
                                >
                                  {savingOrderId === order.id
                                    ? "Menyimpan..."
                                    : "Simpan"}
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>

            {/* TAB PRODUK */}
            <TabsContent value="produk" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-foreground">
                  Katalog Produk Toko
                </h2>
                <Button
                  type="button"
                  onClick={() => setAddProductOpen(true)}
                  className="min-h-11 gap-2 bg-primary text-primary-foreground"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Jual Produk</span>
                </Button>
              </div>

              {products.length === 0 ? (
                <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
                  <h3 className="text-base font-bold text-foreground">
                    Katalog toko masih kosong
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Tambahkan produk upcycling pertama Anda agar tampil di
                    marketplace.
                  </p>
                  <Button
                    type="button"
                    onClick={() => setAddProductOpen(true)}
                    className="mt-4 min-h-11"
                  >
                    Tambah Produk Pertama
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="px-4 py-3">Foto</th>
                        <th className="px-4 py-3">Nama Produk</th>
                        <th className="px-4 py-3">Harga Vendor</th>
                        <th className="px-4 py-3">Admin 11%</th>
                        <th className="px-4 py-3">Harga Jual</th>
                        <th className="px-4 py-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {products.map((product) => (
                        <tr key={product.id}>
                          <td className="px-4 py-3">
                            <img
                              src={product.gambar}
                              alt={product.namaProduk}
                              width={56}
                              height={56}
                              className="size-14 rounded-lg border border-border object-cover"
                            />
                          </td>
                          <td className="px-4 py-3 font-bold text-foreground">
                            {product.namaProduk}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {product.hargaVendor > 0
                              ? formatRupiah(product.hargaVendor)
                              : "-"}
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {product.biayaAdmin > 0
                              ? formatRupiah(product.biayaAdmin)
                              : "-"}
                          </td>
                          <td className="px-4 py-3 font-bold text-eco">
                            {formatRupiah(product.harga)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => openEditModal(product)}
                                className="min-h-10 gap-1.5 px-3 text-xs font-semibold"
                              >
                                <Pencil className="size-3.5" aria-hidden="true" />
                                <span>Edit</span>
                              </Button>
                              <Button
                                type="button"
                                variant="destructive"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: "product",
                                    id: product.id,
                                    label: product.namaProduk,
                                  })
                                }
                                className="min-h-10 gap-1.5 px-3 text-xs font-semibold"
                              >
                                <Trash2 className="size-3.5" aria-hidden="true" />
                                <span>Hapus</span>
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>

            {/* TAB VOUCHER */}
            <TabsContent value="voucher" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-foreground">
                  Kode Promo Toko
                </h2>
                <Button
                  type="button"
                  onClick={() => setAddVoucherOpen(true)}
                  className="min-h-11 gap-2 bg-primary text-primary-foreground"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Buat Voucher</span>
                </Button>
              </div>

              {vouchers.length === 0 ? (
                <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
                  <h3 className="text-base font-bold text-foreground">
                    Belum ada kode voucher
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Buat kode potongan harga khusus untuk produk toko Anda.
                  </p>
                  <Button
                    type="button"
                    onClick={() => setAddVoucherOpen(true)}
                    className="mt-4 min-h-11"
                  >
                    Buat Voucher Pertama
                  </Button>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="px-4 py-3">Kode Voucher</th>
                        <th className="px-4 py-3">Potongan</th>
                        <th className="px-4 py-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {vouchers.map((v) => (
                        <tr key={v.id}>
                          <td className="px-4 py-3 font-bold text-eco">
                            {v.kode}
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {formatRupiah(v.potongan)}
                          </td>
                          <td className="px-4 py-3">
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={() =>
                                setDeleteTarget({
                                  type: "voucher",
                                  id: v.id,
                                  label: `Voucher ${v.kode}`,
                                })
                              }
                              className="min-h-10 gap-1.5 px-3 text-xs font-semibold"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Add Product Dialog with 11% Admin Fee Simulator */}
      <Dialog open={addProductOpen} onOpenChange={setAddProductOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Jual Produk Baru</DialogTitle>
            <DialogDescription>
              Harga jual di marketplace otomatis menambahkan biaya admin 11%
              dari harga vendor.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateProduct} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="mitra-add-nama">Nama Produk</Label>
              <Input
                id="mitra-add-nama"
                name="nama_produk"
                placeholder="Contoh: Phone Stand Kayu Mahoni"
                required
                className="min-h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mitra-add-vendor">Harga Vendor Anda (Rp)</Label>
              <Input
                id="mitra-add-vendor"
                name="harga_vendor"
                type="number"
                min={1}
                value={addVendorPrice}
                onChange={(e) => setAddVendorPrice(e.target.value)}
                required
                className="min-h-11"
              />
              <div className="rounded-lg border border-border bg-secondary/50 p-3 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-primary">
                  <Calculator className="size-3.5" aria-hidden="true" />
                  <span>Simulator Biaya Admin 11%</span>
                </div>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Pendapatan Vendor</span>
                    <span>{formatRupiah(addSim.hargaVendor)}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Biaya Admin (11%)</span>
                    <span>+{formatRupiah(addSim.biayaAdmin)}</span>
                  </div>
                  <div className="flex justify-between border-t border-border pt-1 font-bold text-eco">
                    <span>Harga Tampil di Marketplace</span>
                    <span>{formatRupiah(addSim.hargaJual)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mitra-add-gambar">Foto Produk</Label>
              <Input
                id="mitra-add-gambar"
                name="gambar"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                required
                className="min-h-11 py-2"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="mitra-add-desc">Deskripsi Produk</Label>
              <Textarea
                id="mitra-add-desc"
                name="deskripsi"
                placeholder="Jelaskan bahan kayu, ukuran, dan finishing produk"
                rows={3}
                required
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddProductOpen(false)}
                className="min-h-11"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={submittingProduct}
                className="min-h-11 bg-eco text-eco-foreground"
              >
                {submittingProduct ? "Mengunggah..." : "Simpan & Jual"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Product Dialog */}
      <Dialog
        open={Boolean(editingProduct)}
        onOpenChange={(open) => {
          if (!open) setEditingProduct(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Produk Toko</DialogTitle>
            <DialogDescription>
              Perbarui detail produk atau ganti foto (opsional).
            </DialogDescription>
          </DialogHeader>

          {editingProduct && (
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <input type="hidden" name="id" value={editingProduct.id} />
              <input
                type="hidden"
                name="existing_gambar"
                value={editingProduct.gambar}
              />

              <div className="space-y-1.5">
                <Label htmlFor="mitra-edit-nama">Nama Produk</Label>
                <Input
                  id="mitra-edit-nama"
                  name="nama_produk"
                  defaultValue={editingProduct.namaProduk}
                  required
                  className="min-h-11"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="mitra-edit-vendor">Harga Vendor (Rp)</Label>
                <Input
                  id="mitra-edit-vendor"
                  name="harga_vendor"
                  type="number"
                  min={1}
                  value={editVendorPrice}
                  onChange={(e) => setEditVendorPrice(e.target.value)}
                  required
                  className="min-h-11"
                />
                <div className="rounded-lg border border-border bg-secondary/50 p-3 text-xs">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Biaya Admin (11%)</span>
                    <span>+{formatRupiah(editSim.biayaAdmin)}</span>
                  </div>
                  <div className="mt-1 flex justify-between font-bold text-eco">
                    <span>Harga Jual Baru</span>
                    <span>{formatRupiah(editSim.hargaJual)}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="mitra-edit-gambar">
                  Ganti Foto Produk (opsional)
                </Label>
                <Input
                  id="mitra-edit-gambar"
                  name="gambar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="min-h-11 py-2"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="mitra-edit-desc">Deskripsi Produk</Label>
                <Textarea
                  id="mitra-edit-desc"
                  name="deskripsi"
                  defaultValue={editingProduct.deskripsi}
                  rows={3}
                  required
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingProduct(null)}
                  className="min-h-11"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={submittingProduct}
                  className="min-h-11 bg-eco text-eco-foreground"
                >
                  {submittingProduct ? "Memperbarui..." : "Simpan Perubahan"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Voucher Dialog */}
      <Dialog open={addVoucherOpen} onOpenChange={setAddVoucherOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat Voucher Toko</DialogTitle>
            <DialogDescription>
              Voucher hanya berlaku untuk produk dari toko {username}.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateVoucher} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="mitra-voucher-kode">Kode Promo</Label>
              <Input
                id="mitra-voucher-kode"
                name="kode"
                placeholder="Contoh: UPJHEMAT"
                required
                className="min-h-11 uppercase"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="mitra-voucher-potongan">
                Nilai Potongan (Rp)
              </Label>
              <Input
                id="mitra-voucher-potongan"
                name="potongan"
                type="number"
                min={1}
                placeholder="Contoh: 5000"
                required
                className="min-h-11"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddVoucherOpen(false)}
                className="min-h-11"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={submittingVoucher}
                className="min-h-11 bg-eco text-eco-foreground"
              >
                {submittingVoucher ? "Menyimpan..." : "Simpan Voucher"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Penghapusan</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus{" "}
              <strong>{deleteTarget?.label}</strong>? Tindakan ini tidak dapat
              dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11">Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="min-h-11 bg-destructive text-white hover:bg-destructive/90"
            >
              Ya, Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
