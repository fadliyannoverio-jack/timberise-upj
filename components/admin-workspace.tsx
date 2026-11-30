"use client";

import * as React from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Calculator,
  Coins,
  Globe,
  LogOut,
  Menu,
  Pencil,
  Plus,
  ShieldCheck,
  TrendingUp,
  Trash2,
  Wallet,
} from "lucide-react";
import type { DataSampah, ProdukKerajinan, Voucher } from "@/drizzle/schema";
import { logoutAction } from "@/app/actions/auth";
import {
  createProductAdminAction,
  createSampahAdminAction,
  createUserAdminAction,
  createVoucherAdminAction,
  deleteProductAdminAction,
  deleteSampahAdminAction,
  deleteUserAdminAction,
  deleteVoucherAdminAction,
  updateOrderStatusAdminAction,
  updateProductAdminAction,
  updateSampahAdminAction,
  updateUserAdminAction,
} from "@/app/actions/admin";
import {
  ORDER_STATUSES,
  UPJ_DROP_POINTS,
  calculateAdminFee,
  calculateSellingPrice,
  formatNumberId,
  formatRupiah,
  getSellerMeta,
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

export interface AdminOrderRow {
  id: number;
  username: string;
  penjual: string;
  namaProduk: string | null;
  totalHarga: number;
  statusPesanan: string | null;
  tanggalPesan: string | null;
}

export interface AdminUserRow {
  id: number;
  username: string;
  role: string;
}

interface AdminWorkspaceProps {
  currentAdminId: number;
  currentAdminName: string;
  sampahList: DataSampah[];
  orders: AdminOrderRow[];
  products: ProdukKerajinan[];
  usersList: AdminUserRow[];
  adminVouchers: Voucher[];
}

export function AdminWorkspace({
  currentAdminId,
  currentAdminName,
  sampahList,
  orders,
  products,
  usersList,
  adminVouchers,
}: AdminWorkspaceProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // KPIs
  const completedOrders = orders.filter(
    (o) => o.statusPesanan === "Selesai / Diambil"
  );
  const completedAdminRevenue = completedOrders.reduce(
    (sum, o) => sum + calculateAdminFee(o.totalHarga),
    0
  );
  const estimatedAllAdminFee = orders.reduce(
    (sum, o) => sum + calculateAdminFee(o.totalHarga),
    0
  );
  const totalMarketplaceOmzet = orders.reduce(
    (sum, o) => sum + o.totalHarga,
    0
  );

  // Order status draft
  const [orderStatusDraft, setOrderStatusDraft] = React.useState<
    Record<number, string>
  >({});
  const [savingOrderId, setSavingOrderId] = React.useState<number | null>(null);

  // Sampah dialogs
  const [addSampahOpen, setAddSampahOpen] = React.useState(false);
  const [editingSampah, setEditingSampah] = React.useState<DataSampah | null>(
    null
  );

  // Product dialogs
  const [addProductOpen, setAddProductOpen] = React.useState(false);
  const [addVendorPrice, setAddVendorPrice] = React.useState("30000");
  const [editingProduct, setEditingProduct] =
    React.useState<ProdukKerajinan | null>(null);
  const [editVendorPrice, setEditVendorPrice] = React.useState("0");

  // User dialogs
  const [addUserOpen, setAddUserOpen] = React.useState(false);
  const [editingUser, setEditingUser] = React.useState<AdminUserRow | null>(
    null
  );

  // Voucher dialog
  const [addVoucherOpen, setAddVoucherOpen] = React.useState(false);

  // Delete AlertDialog
  const [deleteTarget, setDeleteTarget] = React.useState<{
    type: "sampah" | "product" | "user" | "voucher";
    id: number;
    label: string;
  } | null>(null);

  const [busy, setBusy] = React.useState(false);

  const addSim = calculateSellingPrice(Number(addVendorPrice) || 0);
  const editSim = calculateSellingPrice(Number(editVendorPrice) || 0);

  function openEditProduct(p: ProdukKerajinan) {
    const base =
      p.hargaVendor > 0 ? p.hargaVendor : Math.round(p.harga / 1.11);
    setEditVendorPrice(String(base));
    setEditingProduct(p);
  }

  async function handleOrderUpdate(orderId: number, current: string | null) {
    const next = orderStatusDraft[orderId] ?? current ?? "Menunggu Pembayaran";
    setSavingOrderId(orderId);
    const res = await updateOrderStatusAdminAction(orderId, next);
    setSavingOrderId(null);
    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  }

  async function submitForm(
    e: React.FormEvent<HTMLFormElement>,
    action: (fd: FormData) => Promise<{ ok: boolean; message: string }>,
    onSuccess: () => void
  ) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setBusy(true);
    const res = await action(formData);
    setBusy(false);
    if (res.ok) {
      toast.success(res.message);
      onSuccess();
    } else {
      toast.error(res.message);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);

    const res =
      target.type === "sampah"
        ? await deleteSampahAdminAction(target.id)
        : target.type === "product"
          ? await deleteProductAdminAction(target.id)
          : target.type === "user"
            ? await deleteUserAdminAction(target.id)
            : await deleteVoucherAdminAction(target.id);

    if (res.ok) toast.success(res.message);
    else toast.error(res.message);
  }

  return (
    <div className="min-h-[calc(100vh-80px)] lg:grid lg:grid-cols-[260px_1fr]">
      {/* Desktop Sidebar */}
      <aside
        aria-label="Navigasi admin"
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
          Pengelola Sistem
        </p>

        <nav className="space-y-1">
          <Link
            href="/admin"
            aria-current="page"
            className="flex min-h-11 items-center gap-2.5 rounded-lg bg-primary/10 px-3 text-sm font-semibold text-primary"
          >
            <ShieldCheck className="size-4" aria-hidden="true" />
            <span>Panel Admin</span>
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
          <p className="mb-2 px-2 text-xs text-muted-foreground">
            Masuk sebagai <strong>{currentAdminName}</strong>
          </p>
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

      {/* Main Content */}
      <div className="flex flex-col">
        {/* Mobile Top Bar */}
        <div className="flex items-center justify-between border-b border-border bg-card px-4 py-3 lg:hidden">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-bold text-foreground"
          >
            <BrandMark className="size-5 text-primary" />
            <span>TIMBERISE Admin</span>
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
                    <span>TIMBERISE Admin</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-2 rounded-lg bg-primary/10 px-3 text-sm font-semibold text-primary"
                  >
                    <ShieldCheck className="size-4" aria-hidden="true" />
                    <span>Panel Admin</span>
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
          className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
            <div>
              <p className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
                Administrasi Sistem
              </p>
              <h1 className="mt-1 font-display text-2xl font-extrabold text-foreground sm:text-3xl">
                Dashboard Pengelola UPJ
              </h1>
            </div>
            <div className="hidden lg:block">
              <ThemeToggle />
            </div>
          </div>

          {/* 3 Primary KPI Cards */}
          <section
            aria-label="Ringkasan pendapatan dan omzet marketplace"
            className="grid gap-4 md:grid-cols-3"
          >
            <div className="rounded-xl border border-eco/40 bg-eco-soft/75 p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-eco uppercase">
                  Pendapatan Biaya Admin (Selesai)
                </p>
                <Wallet className="size-4 text-eco" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                {formatRupiah(completedAdminRevenue)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Komisi 11% dari {completedOrders.length} pesanan berstatus
                Selesai / Diambil
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-muted-foreground uppercase">
                  Estimasi Biaya Admin (Semua Pesanan)
                </p>
                <Coins className="size-4 text-cedar" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                {formatRupiah(estimatedAllAdminFee)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Proyeksi 11% dari seluruh {orders.length} transaksi masuk
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-muted-foreground uppercase">
                  Total Omzet Marketplace
                </p>
                <TrendingUp className="size-4 text-primary" aria-hidden="true" />
              </div>
              <p className="mt-2 font-mono text-2xl font-extrabold text-foreground">
                {formatRupiah(totalMarketplaceOmzet)}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Akumulasi nilai checkout seluruh produk upcycling
              </p>
            </div>
          </section>

          {/* 5 Management Tabs */}
          <Tabs defaultValue="sampah" className="space-y-6">
            <TabsList className="flex h-auto w-full flex-wrap justify-start gap-1 bg-secondary/60 p-1">
              <TabsTrigger value="sampah" className="min-h-10 px-3.5">
                Data Limbah ({sampahList.length})
              </TabsTrigger>
              <TabsTrigger value="pesanan" className="min-h-10 px-3.5">
                Semua Pesanan ({orders.length})
              </TabsTrigger>
              <TabsTrigger value="produk" className="min-h-10 px-3.5">
                Produk ({products.length})
              </TabsTrigger>
              <TabsTrigger value="users" className="min-h-10 px-3.5">
                Akun Sistem ({usersList.length})
              </TabsTrigger>
              <TabsTrigger value="voucher" className="min-h-10 px-3.5">
                Voucher Admin ({adminVouchers.length})
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: DATA LIMBAH */}
            <TabsContent value="sampah" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-foreground">
                  Data Volume Limbah Kayu
                </h2>
                <Button
                  type="button"
                  onClick={() => setAddSampahOpen(true)}
                  className="min-h-11 gap-2 bg-primary text-primary-foreground"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Tambah Data Limbah</span>
                </Button>
              </div>

              {sampahList.length === 0 ? (
                <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
                  <p className="font-semibold text-foreground">
                    Belum ada catatan limbah
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Data dari formulir setor atau input manual admin akan tampil
                    di sini.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="px-4 py-3">Lokasi</th>
                        <th className="px-4 py-3">Volume (Kg)</th>
                        <th className="px-4 py-3">Tanggal</th>
                        <th className="px-4 py-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {sampahList.map((row) => (
                        <tr key={row.id}>
                          <td className="px-4 py-3 font-medium">
                            {row.kecamatan}
                          </td>
                          <td className="px-4 py-3 font-bold">
                            {formatNumberId(row.jumlahTonase, 1)} Kg
                          </td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {row.tanggalUpdate}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingSampah(row)}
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
                                    type: "sampah",
                                    id: row.id,
                                    label: `Data ${row.kecamatan} (${row.jumlahTonase} Kg)`,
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

            {/* TAB 2: SEMUA PESANAN */}
            <TabsContent value="pesanan" className="space-y-4">
              <h2 className="text-lg font-bold text-foreground">
                Manajemen Semua Pesanan
              </h2>

              {orders.length === 0 ? (
                <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
                  <p className="font-semibold text-foreground">
                    Belum ada pesanan tercatat
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Pembeli &amp; Penjual</th>
                        <th className="px-4 py-3">Produk &amp; Total</th>
                        <th className="px-4 py-3">Fee Admin 11%</th>
                        <th className="px-4 py-3">Status &amp; Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.map((order) => {
                        const fee = calculateAdminFee(order.totalHarga);
                        const value =
                          orderStatusDraft[order.id] ??
                          order.statusPesanan ??
                          "Menunggu Pembayaran";
                        return (
                          <tr key={order.id}>
                            <td className="px-4 py-3 font-bold whitespace-nowrap">
                              #TMB-{order.id}
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-semibold text-foreground">
                                {order.username}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                Penjual: {getSellerMeta(order.penjual).display}
                              </p>
                            </td>
                            <td className="px-4 py-3">
                              <p className="font-bold text-foreground">
                                {formatRupiah(order.totalHarga)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {order.namaProduk ?? "Produk dihapus"}
                              </p>
                            </td>
                            <td className="px-4 py-3 font-bold whitespace-nowrap text-eco">
                              {formatRupiah(fee)}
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
                                    handleOrderUpdate(
                                      order.id,
                                      order.statusPesanan
                                    )
                                  }
                                  className="min-h-10 bg-eco px-3 text-xs font-semibold text-eco-foreground"
                                >
                                  {savingOrderId === order.id
                                    ? "..."
                                    : "Update"}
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

            {/* TAB 3: PRODUK OVERVIEW */}
            <TabsContent value="produk" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-foreground">
                  Seluruh Produk Marketplace
                </h2>
                <Button
                  type="button"
                  onClick={() => setAddProductOpen(true)}
                  className="min-h-11 gap-2 bg-primary text-primary-foreground"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Tambah Produk Admin</span>
                </Button>
              </div>

              {products.length === 0 ? (
                <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
                  <p className="font-semibold text-foreground">
                    Belum ada produk di marketplace
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                      <tr>
                        <th className="px-4 py-3">Foto</th>
                        <th className="px-4 py-3">Produk</th>
                        <th className="px-4 py-3">Penjual</th>
                        <th className="px-4 py-3">Harga Jual</th>
                        <th className="px-4 py-3">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {products.map((product) => {
                        const meta = getSellerMeta(product.penjual);
                        return (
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
                            <td className="px-4 py-3">
                              <p className="font-bold text-foreground">
                                {product.namaProduk}
                              </p>
                              {product.hargaVendor > 0 && (
                                <p className="text-xs text-muted-foreground">
                                  Vendor {formatRupiah(product.hargaVendor)} +
                                  Admin {formatRupiah(product.biayaAdmin)}
                                </p>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <span
                                className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${
                                  meta.type === "admin"
                                    ? "bg-primary/10 text-primary"
                                    : "bg-eco-soft text-eco"
                                }`}
                              >
                                {meta.badge}
                              </span>
                            </td>
                            <td className="px-4 py-3 font-bold">
                              {formatRupiah(product.harga)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => openEditProduct(product)}
                                  className="min-h-10 gap-1.5 px-3 text-xs font-semibold"
                                >
                                  <Pencil
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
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
                                  <Trash2
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                  <span>Hapus</span>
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

            {/* TAB 4: AKUN SISTEM */}
            <TabsContent value="users" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-foreground">
                  Manajemen Akun Sistem
                </h2>
                <Button
                  type="button"
                  onClick={() => setAddUserOpen(true)}
                  className="min-h-11 gap-2 bg-primary text-primary-foreground"
                >
                  <Plus className="size-4" aria-hidden="true" />
                  <span>Buat Akun</span>
                </Button>
              </div>

              <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-border bg-secondary/40 text-xs font-bold text-muted-foreground uppercase">
                    <tr>
                      <th className="px-4 py-3">Username / Toko</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {usersList.map((u) => (
                      <tr key={u.id}>
                        <td className="px-4 py-3 font-bold text-foreground">
                          {u.username}
                          {u.id === currentAdminId && (
                            <span className="ml-2 text-xs font-normal text-eco">
                              (Anda)
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-block rounded-md bg-secondary px-2.5 py-0.5 text-xs font-semibold uppercase">
                            {u.role}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setEditingUser(u)}
                              className="min-h-10 gap-1.5 px-3 text-xs font-semibold"
                            >
                              <Pencil className="size-3.5" aria-hidden="true" />
                              <span>Edit / Reset Password</span>
                            </Button>
                            {u.id !== currentAdminId && (
                              <Button
                                type="button"
                                variant="destructive"
                                onClick={() =>
                                  setDeleteTarget({
                                    type: "user",
                                    id: u.id,
                                    label: `Akun ${u.username}`,
                                  })
                                }
                                className="min-h-10 gap-1.5 px-3 text-xs font-semibold"
                              >
                                <Trash2
                                  className="size-3.5"
                                  aria-hidden="true"
                                />
                                <span>Hapus</span>
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>

            {/* TAB 5: VOUCHER ADMIN */}
            <TabsContent value="voucher" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-foreground">
                  Kode Voucher Global (Admin)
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

              {adminVouchers.length === 0 ? (
                <div className="rounded-xl border border-border bg-card px-6 py-12 text-center">
                  <p className="font-semibold text-foreground">
                    Belum ada voucher admin
                  </p>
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
                      {adminVouchers.map((v) => (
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

      {/* Add Sampah Dialog */}
      <Dialog open={addSampahOpen} onOpenChange={setAddSampahOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Tambah Data Limbah Kayu</DialogTitle>
            <DialogDescription>
              Catat volume limbah kayu manual per lokasi pantauan UPJ.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) =>
              submitForm(e, createSampahAdminAction, () =>
                setAddSampahOpen(false)
              )
            }
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="adm-add-lokasi">Lokasi Sumber Kayu</Label>
              <select
                id="adm-add-lokasi"
                name="kecamatan"
                defaultValue={UPJ_DROP_POINTS[0]}
                className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                {UPJ_DROP_POINTS.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-add-tonase">Volume (Kg)</Label>
              <Input
                id="adm-add-tonase"
                name="jumlah_tonase"
                type="number"
                step="0.1"
                min="0.1"
                placeholder="Contoh: 4.5"
                required
                className="min-h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-add-tgl">Tanggal Pencatatan</Label>
              <Input
                id="adm-add-tgl"
                name="tanggal_update"
                type="date"
                defaultValue={new Date().toISOString().slice(0, 10)}
                required
                className="min-h-11"
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddSampahOpen(false)}
                className="min-h-11"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={busy}
                className="min-h-11 bg-eco text-eco-foreground"
              >
                {busy ? "Menyimpan..." : "Simpan Data"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Sampah Dialog */}
      <Dialog
        open={Boolean(editingSampah)}
        onOpenChange={(open) => {
          if (!open) setEditingSampah(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Data Limbah Kayu</DialogTitle>
          </DialogHeader>
          {editingSampah && (
            <form
              onSubmit={(e) =>
                submitForm(e, updateSampahAdminAction, () =>
                  setEditingSampah(null)
                )
              }
              className="space-y-4"
            >
              <input type="hidden" name="id" value={editingSampah.id} />
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-lokasi">Lokasi Sumber Kayu</Label>
                <Input
                  id="adm-edit-lokasi"
                  name="kecamatan"
                  defaultValue={editingSampah.kecamatan}
                  required
                  className="min-h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-tonase">Volume (Kg)</Label>
                <Input
                  id="adm-edit-tonase"
                  name="jumlah_tonase"
                  type="number"
                  step="0.1"
                  min="0.1"
                  defaultValue={editingSampah.jumlahTonase}
                  required
                  className="min-h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-tgl">Tanggal Pencatatan</Label>
                <Input
                  id="adm-edit-tgl"
                  name="tanggal_update"
                  type="date"
                  defaultValue={editingSampah.tanggalUpdate}
                  required
                  className="min-h-11"
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingSampah(null)}
                  className="min-h-11"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={busy}
                  className="min-h-11 bg-eco text-eco-foreground"
                >
                  {busy ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Product Dialog */}
      <Dialog open={addProductOpen} onOpenChange={setAddProductOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Tambah Produk Resmi Admin</DialogTitle>
            <DialogDescription>
              Harga jual otomatis menambahkan biaya admin 11% dari harga dasar.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) =>
              submitForm(e, createProductAdminAction, () => {
                setAddProductOpen(false);
                setAddVendorPrice("30000");
              })
            }
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="adm-prod-nama">Nama Produk</Label>
              <Input
                id="adm-prod-nama"
                name="nama_produk"
                required
                className="min-h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-prod-vendor">Harga Dasar (Rp)</Label>
              <Input
                id="adm-prod-vendor"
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
                  <span>Kalkulasi Fee Admin 11%</span>
                </div>
                <div className="mt-1 flex justify-between text-muted-foreground">
                  <span>Fee Admin (11%)</span>
                  <span>+{formatRupiah(addSim.biayaAdmin)}</span>
                </div>
                <div className="mt-1 flex justify-between font-bold text-eco">
                  <span>Harga Jual Marketplace</span>
                  <span>{formatRupiah(addSim.hargaJual)}</span>
                </div>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-prod-gambar">Foto Produk</Label>
              <Input
                id="adm-prod-gambar"
                name="gambar"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                required
                className="min-h-11 py-2"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-prod-desc">Deskripsi</Label>
              <Textarea
                id="adm-prod-desc"
                name="deskripsi"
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
                disabled={busy}
                className="min-h-11 bg-eco text-eco-foreground"
              >
                {busy ? "Menyimpan..." : "Simpan Produk"}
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
            <DialogTitle>Edit Produk</DialogTitle>
          </DialogHeader>
          {editingProduct && (
            <form
              onSubmit={(e) =>
                submitForm(e, updateProductAdminAction, () =>
                  setEditingProduct(null)
                )
              }
              className="space-y-4"
            >
              <input type="hidden" name="id" value={editingProduct.id} />
              <input
                type="hidden"
                name="existing_gambar"
                value={editingProduct.gambar}
              />
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-prod-nama">Nama Produk</Label>
                <Input
                  id="adm-edit-prod-nama"
                  name="nama_produk"
                  defaultValue={editingProduct.namaProduk}
                  required
                  className="min-h-11"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-prod-vendor">Harga Dasar (Rp)</Label>
                <Input
                  id="adm-edit-prod-vendor"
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
                    <span>Fee Admin (11%)</span>
                    <span>+{formatRupiah(editSim.biayaAdmin)}</span>
                  </div>
                  <div className="mt-1 flex justify-between font-bold text-eco">
                    <span>Harga Jual Marketplace</span>
                    <span>{formatRupiah(editSim.hargaJual)}</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-prod-gambar">
                  Ganti Foto Produk (opsional)
                </Label>
                <Input
                  id="adm-edit-prod-gambar"
                  name="gambar"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  className="min-h-11 py-2"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-prod-desc">Deskripsi</Label>
                <Textarea
                  id="adm-edit-prod-desc"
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
                  disabled={busy}
                  className="min-h-11 bg-eco text-eco-foreground"
                >
                  {busy ? "Memperbarui..." : "Simpan Perubahan"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Add User Dialog */}
      <Dialog open={addUserOpen} onOpenChange={setAddUserOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Buat Akun Sistem</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) =>
              submitForm(e, createUserAdminAction, () => setAddUserOpen(false))
            }
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="adm-user-name">Username / Nama Toko</Label>
              <Input
                id="adm-user-name"
                name="username"
                required
                className="min-h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-user-pw">Password</Label>
              <Input
                id="adm-user-pw"
                name="password"
                type="password"
                minLength={4}
                required
                className="min-h-11"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-user-role">Peran Akun</Label>
              <select
                id="adm-user-role"
                name="role"
                defaultValue="user"
                className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
              >
                <option value="user">Mahasiswa (user)</option>
                <option value="mitra">Mitra Penjual (mitra)</option>
                <option value="admin">Pengelola (admin)</option>
              </select>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddUserOpen(false)}
                className="min-h-11"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={busy}
                className="min-h-11 bg-eco text-eco-foreground"
              >
                {busy ? "Menyimpan..." : "Buat Akun"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit User / Reset Password Dialog */}
      <Dialog
        open={Boolean(editingUser)}
        onOpenChange={(open) => {
          if (!open) setEditingUser(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Edit Akun: {editingUser?.username}
            </DialogTitle>
            <DialogDescription>
              Ubah peran atau isi password baru untuk mereset kata sandi akun.
            </DialogDescription>
          </DialogHeader>
          {editingUser && (
            <form
              onSubmit={(e) =>
                submitForm(e, updateUserAdminAction, () =>
                  setEditingUser(null)
                )
              }
              className="space-y-4"
            >
              <input type="hidden" name="id" value={editingUser.id} />
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-user-role">Peran Akun</Label>
                <select
                  id="adm-edit-user-role"
                  name="role"
                  defaultValue={editingUser.role}
                  className="flex min-h-11 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="user">Mahasiswa (user)</option>
                  <option value="mitra">Mitra Penjual (mitra)</option>
                  <option value="admin">Pengelola (admin)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adm-edit-user-pw">
                  Password Baru (kosongkan jika tidak diubah)
                </Label>
                <Input
                  id="adm-edit-user-pw"
                  name="password"
                  type="password"
                  placeholder="Minimal 4 karakter"
                  className="min-h-11"
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingUser(null)}
                  className="min-h-11"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  disabled={busy}
                  className="min-h-11 bg-eco text-eco-foreground"
                >
                  {busy ? "Memperbarui..." : "Simpan Perubahan"}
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
            <DialogTitle>Buat Voucher Global Admin</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) =>
              submitForm(e, createVoucherAdminAction, () =>
                setAddVoucherOpen(false)
              )
            }
            className="space-y-4"
          >
            <div className="space-y-1.5">
              <Label htmlFor="adm-voucher-kode">Kode Voucher</Label>
              <Input
                id="adm-voucher-kode"
                name="kode"
                placeholder="Contoh: DISKONUPJ"
                required
                className="min-h-11 uppercase"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-voucher-potongan">Potongan Harga (Rp)</Label>
              <Input
                id="adm-voucher-potongan"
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
                disabled={busy}
                className="min-h-11 bg-eco text-eco-foreground"
              >
                {busy ? "Menyimpan..." : "Simpan Voucher"}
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
