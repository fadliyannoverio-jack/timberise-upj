"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Calculator,
  Clock,
  Eye,
  Globe,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Store,
  Ticket,
  Trash2,
  TrendingUp,
  Wallet,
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
  calculateAdminFee,
  calculateSellingPrice,
  formatRupiah,
} from "@/lib/constants";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { AnimatedNumber } from "@/components/motion-primitives";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  OrderStatusBadge,
  PanelTabTransition,
  VoucherTicketCard,
  WORKSPACE_SPRING,
  WorkspaceKpiCard,
  WorkspaceSearchFilterBar,
  WorkspaceSidebarNav,
  WorkspaceTabRail,
  type WorkspaceTabItem,
} from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StudioSelect } from "@/components/ui/studio-select";
import { Textarea } from "@/components/ui/textarea";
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
import { cn } from "@/lib/utils";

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
  walletAvailableBalance?: number;
}

type MitraTabKey = "pesanan" | "produk" | "voucher";

export function MitraWorkspace({
  username,
  orders,
  products,
  vouchers,
  walletAvailableBalance = 0,
}: MitraWorkspaceProps) {
  const [activeTab, setActiveTab] = React.useState<MitraTabKey>("pesanan");
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Filters & view state
  const [orderSearch, setOrderSearch] = React.useState("");
  const [orderStatusFilter, setOrderStatusFilter] = React.useState("all");
  const [productSearch, setProductSearch] = React.useState("");
  const [productViewMode, setProductViewMode] = React.useState<"grid" | "table">("grid");
  const [previewProduct, setPreviewProduct] = React.useState<ProdukKerajinan | null>(null);

  // Add Product modal
  const [addProductOpen, setAddProductOpen] = React.useState(false);
  const [addVendorPrice, setAddVendorPrice] = React.useState("30000");
  const [addPhotoPreview, setAddPhotoPreview] = React.useState<string | null>(null);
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

  React.useEffect(() => {
    return () => {
      if (addPhotoPreview) URL.revokeObjectURL(addPhotoPreview);
    };
  }, [addPhotoPreview]);

  const addSim = calculateSellingPrice(Number(addVendorPrice) || 0);
  const editSim = calculateSellingPrice(Number(editVendorPrice) || 0);

  // KPI metrics
  const completedOrders = orders.filter(
    (o) => o.statusPesanan === "Selesai / Diambil"
  );
  const pendingOrdersCount = orders.filter(
    (o) => (o.statusPesanan ?? "Menunggu Pembayaran") !== "Selesai / Diambil"
  ).length;
  const totalOmzet = orders.reduce((sum, o) => sum + o.totalHarga, 0);
  const estimatedNetVendor = orders.reduce(
    (sum, o) => sum + Math.max(0, o.totalHarga - calculateAdminFee(o.totalHarga)),
    0
  );
  const completionPct =
    orders.length > 0 ? Math.round((completedOrders.length / orders.length) * 100) : 0;

  // Filtered lists
  const filteredOrders = orders.filter((order) => {
    const status = order.statusPesanan ?? "Menunggu Pembayaran";
    const matchesStatus =
      orderStatusFilter === "all" || status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `#tmb-${order.id}`.includes(q) ||
      order.username.toLowerCase().includes(q) ||
      (order.namaProduk ?? "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    return (
      !q ||
      p.namaProduk.toLowerCase().includes(q) ||
      p.deskripsi.toLowerCase().includes(q)
    );
  });

  const navItems: WorkspaceTabItem<MitraTabKey>[] = [
    { key: "pesanan", label: "Pesanan Masuk", count: orders.length, icon: ShoppingBag },
    { key: "produk", label: "Produk Saya", count: products.length, icon: Package },
    { key: "voucher", label: "Voucher Toko", count: vouchers.length, icon: Ticket },
  ];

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
    if (res.ok) {
      setOrderStatusDraft((prev) => {
        const next = { ...prev };
        delete next[orderId];
        return next;
      });
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function handleProductSubmit(
    e: React.FormEvent<HTMLFormElement>,
    action: (fd: FormData) => Promise<{ ok: boolean; message: string }>,
    onDone: () => void
  ) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const photo = formData.get("gambar");
    if (photo instanceof File && photo.size > 5 * 1024 * 1024) {
      toast.error("Ukuran gambar maksimal 5 MB.");
      return;
    }
    setSubmittingProduct(true);
    const res = await action(formData);
    setSubmittingProduct(false);
    if (res.ok) {
      toast.success(res.message);
      onDone();
    } else {
      toast.error(res.message);
    }
  }

  function handleCreateProduct(e: React.FormEvent<HTMLFormElement>) {
    return handleProductSubmit(e, createProductMitraAction, () => {
      setAddProductOpen(false);
      setAddVendorPrice("30000");
      if (addPhotoPreview) {
        URL.revokeObjectURL(addPhotoPreview);
        setAddPhotoPreview(null);
      }
    });
  }

  function handleUpdateProduct(e: React.FormEvent<HTMLFormElement>) {
    return handleProductSubmit(e, updateProductMitraAction, () => {
      setEditingProduct(null);
    });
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
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_1fr]">
      <aside
        aria-label="Navigasi mitra"
        className="hidden flex-col border-r border-border bg-sidebar p-5 lg:sticky lg:top-0 lg:flex lg:h-screen"
      >
        <Link
          href="/"
          className="mb-5 flex items-center gap-2.5 text-foreground"
        >
          <BrandMark className="size-7 shrink-0" />
          <BrandWordmark className="text-lg tracking-tight" />
        </Link>

        <div className="mb-5 rounded-2xl border border-border bg-card/80 p-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary">
              <Store className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Ruang Kerja Mitra
              </p>
              <p className="truncate font-display text-sm font-bold text-foreground">
                Toko {username}
              </p>
            </div>
          </div>
        </div>

        <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Menu Toko
        </p>

        <WorkspaceSidebarNav
          items={navItems}
          activeKey={activeTab}
          onSelect={setActiveTab}
          layoutIdPrefix="mitra-side"
        />

        <div className="mt-4 space-y-1 border-t border-border pt-4">
          <Link
            href="/dompet"
            className="flex min-h-11 items-center justify-between gap-2 rounded-xl px-3 text-sm font-semibold text-eco transition-colors hover:bg-eco-soft"
          >
            <span className="flex items-center gap-2.5">
              <Wallet className="size-4" aria-hidden="true" />
              <span>Dompet &amp; Pencairan</span>
            </span>
            <span className="font-mono text-[11px] font-bold">
              {formatRupiah(walletAvailableBalance)}
            </span>
          </Link>
          <Link
            href="/"
            className="flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
          >
            <Globe className="size-4" aria-hidden="true" />
            <span>Lihat Situs Publik</span>
          </Link>
        </div>

        <div className="mt-auto border-t border-border pt-4">
          <form action={logoutAction}>
            <Button
              type="submit"
              variant="ghost"
              className="min-h-11 w-full justify-start gap-2.5 rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="size-4" aria-hidden="true" />
              <span>Keluar</span>
            </Button>
          </form>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex min-w-0 flex-col">
        {/* Mobile Top Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link
            href="/"
            className="flex items-center gap-2 text-foreground"
          >
            <BrandMark className="size-6 shrink-0" />
            <BrandWordmark className="text-base" />
            <span className="text-xs font-semibold text-muted-foreground">Mitra</span>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger
                render={
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 gap-2 rounded-xl px-3 font-semibold"
                  />
                }
              >
                <Menu className="size-4" aria-hidden="true" />
                <span>Menu</span>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px]">
                <SheetHeader className="border-b border-border pb-4 text-left">
                  <SheetTitle className="flex items-center gap-2">
                    <BrandMark className="size-6 shrink-0" />
                    <span>Toko {username}</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col gap-3 p-4">
                  <WorkspaceSidebarNav
                    items={navItems}
                    activeKey={activeTab}
                    onSelect={(key) => {
                      setActiveTab(key);
                      setMobileMenuOpen(false);
                    }}
                    layoutIdPrefix="mitra-sheet"
                  />
                  <Link
                    href="/dompet"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-2 flex min-h-11 items-center justify-between gap-2 rounded-xl bg-eco-soft/75 px-3 text-sm font-semibold text-eco"
                  >
                    <span className="flex items-center gap-2">
                      <Wallet className="size-4" aria-hidden="true" />
                      <span>Dompet &amp; Pencairan</span>
                    </span>
                    <span className="font-mono text-xs font-bold">
                      {formatRupiah(walletAvailableBalance)}
                    </span>
                  </Link>
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-medium text-foreground hover:bg-secondary"
                  >
                    <Globe className="size-4" aria-hidden="true" />
                    <span>Lihat Situs Publik</span>
                  </Link>
                  <div className="mt-auto border-t border-border pt-4">
                    <form action={logoutAction}>
                      <Button
                        type="submit"
                        variant="ghost"
                        className="min-h-11 w-full justify-start gap-2 rounded-xl text-destructive"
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
          className="w-full flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-10 sm:py-8"
        >
          {/* Workspace Header + Quick Actions */}
          <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-mono text-[11px] font-semibold text-primary">
                MITRA PENGRAJIN AKTIF
              </span>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Toko {username}
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Pantau pesanan pelanggan, kelola etalase karya kayu upcycling, dan atur kode promo toko.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setActiveTab("voucher");
                  setAddVoucherOpen(true);
                }}
                className="min-h-11 gap-2 rounded-full px-4 text-xs font-semibold sm:text-sm"
              >
                <Ticket className="size-4" aria-hidden="true" />
                <span>Buat Voucher</span>
              </Button>
              <Button
                type="button"
                onClick={() => setAddProductOpen(true)}
                className="btn-terracotta min-h-11 gap-2 rounded-full px-4 text-xs font-semibold shadow-sm sm:text-sm"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Jual Produk</span>
              </Button>
              <div className="hidden lg:block">
                <ThemeToggle />
              </div>
            </div>
          </div>

          {/* Interactive Store KPI Grid */}
          <section
            aria-label="Ringkasan performa toko mitra"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <WorkspaceKpiCard
              label="Total Omzet Toko"
              value={
                <>
                  Rp <AnimatedNumber value={totalOmzet} />
                </>
              }
              hint={`${completedOrders.length} dari ${orders.length} pesanan selesai`}
              icon={TrendingUp}
              tone="eco"
              progressPct={completionPct}
            />

            <WorkspaceKpiCard
              label="Saldo E-Wallet Toko"
              value={
                <>
                  Rp <AnimatedNumber value={walletAvailableBalance} />
                </>
              }
              hint={`Siap dicairkan (estimasi total: ${formatRupiah(estimatedNetVendor)})`}
              icon={Wallet}
              tone="eco"
              href="/dompet"
              actionLabel="Tarik ke DANA / GoPay"
            />

            <WorkspaceKpiCard
              label="Antrean Pesanan Aktif"
              value={<AnimatedNumber value={pendingOrdersCount} />}
              hint={
                pendingOrdersCount > 0
                  ? "Menunggu konfirmasi pembayaran atau pengemasan"
                  : "Semua pesanan toko sudah selesai diproses"
              }
              icon={Clock}
              tone={pendingOrdersCount > 0 ? "terracotta" : "neutral"}
              onClick={() => {
                setActiveTab("pesanan");
                if (pendingOrdersCount > 0) {
                  setOrderStatusFilter("Menunggu Pembayaran");
                }
              }}
              actionLabel="Kelola Antrean"
            />

            <WorkspaceKpiCard
              label="Etalase & Promo Aktif"
              value={
                <>
                  <AnimatedNumber value={products.length} /> Karya
                </>
              }
              hint={`${vouchers.length} kode voucher aktif di toko`}
              icon={Package}
              tone="neutral"
              onClick={() => setActiveTab("produk")}
              actionLabel="Buka Katalog Produk"
            />
          </section>

          {/* Animated Sliding Pill Tab Bar */}
          <WorkspaceTabRail
            items={navItems}
            activeKey={activeTab}
            onSelect={setActiveTab}
            layoutIdPrefix="mitra-main"
          />

          <PanelTabTransition tabKey={activeTab}>
            {activeTab === "pesanan" ? (
              <div className="space-y-4">
                <WorkspaceSearchFilterBar
                  searchValue={orderSearch}
                  onSearchChange={setOrderSearch}
                  searchPlaceholder="Cari ID #TMB, nama pembeli, atau produk..."
                  activeFilter={orderStatusFilter}
                  onFilterChange={setOrderStatusFilter}
                  filters={[
                    { key: "all", label: "Semua", count: orders.length },
                    ...ORDER_STATUSES.map((st) => ({
                      key: st,
                      label: st,
                      count: orders.filter(
                        (o) => (o.statusPesanan ?? "Menunggu Pembayaran") === st
                      ).length,
                    })),
                  ]}
                />

                {filteredOrders.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
                    <h2 className="text-base font-bold text-foreground">
                      {orders.length === 0
                        ? "Belum ada pesanan masuk"
                        : "Tidak ada pesanan yang cocok"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {orders.length === 0
                        ? "Pesanan pembeli untuk produk toko Anda akan muncul di sini."
                        : "Ubah kata kunci pencarian atau pilih filter status lain."}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 md:hidden">
                      {filteredOrders.map((order) => {
                        const savedStatus =
                          order.statusPesanan ?? "Menunggu Pembayaran";
                        const draftValue = orderStatusDraft[order.id] ?? savedStatus;
                        const isDirty = draftValue !== savedStatus;
                        return (
                          <article
                            key={order.id}
                            className={cn(
                              "space-y-3 rounded-2xl border bg-card p-4 shadow-xs transition-colors",
                              isDirty ? "border-primary/60" : "border-border",
                            )}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="font-mono text-xs font-bold text-foreground">
                                    #TMB-{order.id}
                                  </p>
                                  <OrderStatusBadge status={savedStatus} />
                                </div>
                                <p className="mt-1.5 font-semibold text-foreground">
                                  {order.namaProduk ?? "Produk dihapus"}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  Pembeli: {order.username}
                                </p>
                              </div>
                              <span className="font-mono text-sm font-bold text-eco">
                                {formatRupiah(order.totalHarga)}
                              </span>
                            </div>
                            <div className="flex flex-col gap-2 border-t border-border pt-3 min-[420px]:flex-row">
                              <StudioSelect
                                aria-label={`Status pesanan mobile #TMB-${order.id}`}
                                value={draftValue}
                                onValueChange={(nextVal) =>
                                  setOrderStatusDraft((prev) => ({
                                    ...prev,
                                    [order.id]: nextVal,
                                  }))
                                }
                                options={ORDER_STATUSES.map((st) => ({
                                  value: st,
                                  label: st,
                                }))}
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                disabled={savingOrderId === order.id}
                                onClick={() =>
                                  handleOrderSave(order.id, order.statusPesanan)
                                }
                                className={cn(
                                  "min-h-11 rounded-xl px-4 text-xs font-semibold",
                                  isDirty
                                    ? "btn-terracotta"
                                    : "bg-eco text-eco-foreground hover:opacity-90",
                                )}
                              >
                                {savingOrderId === order.id
                                  ? "Menyimpan..."
                                  : isDirty
                                    ? "Simpan Perubahan"
                                    : "Simpan"}
                              </Button>
                            </div>
                          </article>
                        );
                      })}
                    </div>

                    <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card shadow-xs md:block">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-border bg-secondary/40 text-xs font-bold uppercase text-muted-foreground">
                          <tr>
                            <th className="px-4 py-3.5">ID</th>
                            <th className="px-4 py-3.5">Pembeli</th>
                            <th className="px-4 py-3.5">Produk</th>
                            <th className="px-4 py-3.5">Total</th>
                            <th className="px-4 py-3.5">Status Saat Ini</th>
                            <th className="px-4 py-3.5">Perbarui Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredOrders.map((order) => {
                            const savedStatus =
                              order.statusPesanan ?? "Menunggu Pembayaran";
                            const draftValue =
                              orderStatusDraft[order.id] ?? savedStatus;
                            const isDirty = draftValue !== savedStatus;
                            return (
                              <tr
                                key={order.id}
                                className={cn(
                                  "transition-colors hover:bg-secondary/25",
                                  isDirty && "bg-primary/[0.04]",
                                )}
                              >
                                <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-foreground">
                                  #TMB-{order.id}
                                </td>
                                <td className="px-4 py-3.5 font-medium text-foreground">
                                  {order.username}
                                </td>
                                <td className="px-4 py-3.5 text-foreground">
                                  {order.namaProduk ?? "Produk dihapus"}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-eco">
                                  {formatRupiah(order.totalHarga)}
                                </td>
                                <td className="px-4 py-3.5">
                                  <OrderStatusBadge status={savedStatus} />
                                </td>
                                <td className="px-4 py-3.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <StudioSelect
                                      aria-label={`Status pesanan #TMB-${order.id}`}
                                      value={draftValue}
                                      onValueChange={(nextVal) =>
                                        setOrderStatusDraft((prev) => ({
                                          ...prev,
                                          [order.id]: nextVal,
                                        }))
                                      }
                                      options={ORDER_STATUSES.map((st) => ({
                                        value: st,
                                        label: st,
                                      }))}
                                      className="min-w-[215px]"
                                      triggerClassName="min-h-10 text-xs"
                                    />
                                    <Button
                                      type="button"
                                      disabled={savingOrderId === order.id}
                                      onClick={() =>
                                        handleOrderSave(
                                          order.id,
                                          order.statusPesanan
                                        )
                                      }
                                      className={cn(
                                        "min-h-10 rounded-xl px-3.5 text-xs font-semibold",
                                        isDirty
                                          ? "btn-terracotta"
                                          : "bg-eco text-eco-foreground hover:opacity-90",
                                      )}
                                    >
                                      {savingOrderId === order.id
                                        ? "Menyimpan..."
                                        : isDirty
                                          ? "Simpan*"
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
                  </>
                )}
              </div>
            ) : activeTab === "produk" ? (
              <div className="space-y-4">
                <WorkspaceSearchFilterBar
                  searchValue={productSearch}
                  onSearchChange={setProductSearch}
                  searchPlaceholder="Cari nama atau deskripsi produk toko..."
                  viewMode={productViewMode}
                  onViewModeChange={setProductViewMode}
                />

                {filteredProducts.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
                    <h2 className="text-base font-bold text-foreground">
                      {products.length === 0
                        ? "Katalog toko masih kosong"
                        : "Produk tidak ditemukan"}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {products.length === 0
                        ? "Tambahkan produk upcycling pertama Anda agar tampil di marketplace."
                        : "Coba kata kunci lain untuk melihat katalog Anda."}
                    </p>
                    {products.length === 0 ? (
                      <Button
                        type="button"
                        onClick={() => setAddProductOpen(true)}
                        className="btn-terracotta mt-4 min-h-11 rounded-full px-5"
                      >
                        Tambah Produk Pertama
                      </Button>
                    ) : null}
                  </div>
                ) : productViewMode === "grid" ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredProducts.map((product) => (
                      <motion.article
                        key={product.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        whileHover={{ y: -3 }}
                        transition={WORKSPACE_SPRING}
                        className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card shadow-xs"
                      >
                        <div>
                          <button
                            type="button"
                            onClick={() => setPreviewProduct(product)}
                            aria-label={`Pratinjau foto ${product.namaProduk}`}
                            className="relative block aspect-[4/3] w-full overflow-hidden bg-muted"
                          >
                            <img
                              src={product.gambar}
                              alt={product.namaProduk}
                              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1 rounded-full bg-background/85 px-2.5 py-1 text-[11px] font-semibold text-foreground opacity-0 backdrop-blur-sm transition-opacity group-hover:opacity-100">
                              <Eye className="size-3.5" aria-hidden="true" />
                              Inspeksi
                            </span>
                          </button>

                          <div className="space-y-2 p-4">
                            <h3 className="line-clamp-1 font-display text-base font-bold text-foreground">
                              {product.namaProduk}
                            </h3>
                            <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {product.deskripsi}
                            </p>
                            <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
                              <span className="font-mono text-base font-extrabold text-eco">
                                {formatRupiah(product.harga)}
                              </span>
                              {product.hargaVendor > 0 ? (
                                <span className="rounded-md bg-secondary px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                                  Vendor {formatRupiah(product.hargaVendor)}
                                </span>
                              ) : null}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 border-t border-border p-3">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => openEditModal(product)}
                            className="min-h-10 gap-1.5 rounded-xl text-xs font-semibold"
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
                            className="min-h-10 gap-1.5 rounded-xl text-xs font-semibold"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </Button>
                        </div>
                      </motion.article>
                    ))}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-secondary/40 text-xs font-bold uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3.5">Foto</th>
                          <th className="px-4 py-3.5">Nama Produk</th>
                          <th className="px-4 py-3.5">Harga Vendor</th>
                          <th className="px-4 py-3.5">Admin 11%</th>
                          <th className="px-4 py-3.5">Harga Jual</th>
                          <th className="px-4 py-3.5">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredProducts.map((product) => (
                          <tr
                            key={product.id}
                            className="transition-colors hover:bg-secondary/25"
                          >
                            <td className="px-4 py-3">
                              <button
                                type="button"
                                onClick={() => setPreviewProduct(product)}
                                aria-label={`Lihat pratinjau ${product.namaProduk}`}
                                className="block overflow-hidden rounded-lg border border-border"
                              >
                                <img
                                  src={product.gambar}
                                  alt={product.namaProduk}
                                  width={56}
                                  height={56}
                                  className="size-14 object-cover transition-transform hover:scale-105"
                                />
                              </button>
                            </td>
                            <td className="px-4 py-3 font-bold text-foreground">
                              {product.namaProduk}
                            </td>
                            <td className="px-4 py-3 font-mono text-muted-foreground">
                              {product.hargaVendor > 0
                                ? formatRupiah(product.hargaVendor)
                                : "-"}
                            </td>
                            <td className="px-4 py-3 font-mono text-muted-foreground">
                              {product.biayaAdmin > 0
                                ? formatRupiah(product.biayaAdmin)
                                : "-"}
                            </td>
                            <td className="px-4 py-3 font-mono font-bold text-eco">
                              {formatRupiah(product.harga)}
                            </td>
                            <td className="px-4 py-3">
                              <div className="flex flex-wrap gap-2">
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => openEditModal(product)}
                                  className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
                                  className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/70 px-5 py-4">
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Kode Promo Toko ({vouchers.length})
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Klik tombol Salin Kode pada tiket untuk langsung membagikan voucher kepada pembeli.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => setAddVoucherOpen(true)}
                    className="btn-terracotta min-h-11 gap-2 rounded-full px-4 text-xs font-semibold sm:text-sm"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Buat Voucher</span>
                  </Button>
                </div>

                {vouchers.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
                    <h3 className="text-base font-bold text-foreground">
                      Belum ada kode voucher
                    </h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Buat kode potongan harga khusus untuk produk toko Anda.
                    </p>
                    <Button
                      type="button"
                      onClick={() => setAddVoucherOpen(true)}
                      className="btn-terracotta mt-4 min-h-11 rounded-full px-5"
                    >
                      Buat Voucher Pertama
                    </Button>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {vouchers.map((v) => (
                      <VoucherTicketCard
                        key={v.id}
                        kode={v.kode}
                        formattedPotongan={formatRupiah(v.potongan)}
                        scopeLabel={`Promo Toko ${username}`}
                        onDelete={() =>
                          setDeleteTarget({
                            type: "voucher",
                            id: v.id,
                            label: `Voucher ${v.kode}`,
                          })
                        }
                      />
                    ))}
                  </div>
                )}
              </div>
            )}
          </PanelTabTransition>
        </main>
      </div>

      {/* Product Lightbox Inspect Dialog */}
      <Dialog
        open={Boolean(previewProduct)}
        onOpenChange={(open) => {
          if (!open) setPreviewProduct(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          {previewProduct ? (
            <>
              <DialogHeader>
                <DialogTitle>{previewProduct.namaProduk}</DialogTitle>
                <DialogDescription>
                  Pratinjau cepat produk dari toko {username}
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-hidden rounded-xl border border-border bg-muted">
                <img
                  src={previewProduct.gambar}
                  alt={previewProduct.namaProduk}
                  className="max-h-[300px] w-full object-cover"
                />
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">{previewProduct.deskripsi}</p>
                <div className="flex items-center justify-between rounded-xl border border-border bg-secondary/40 px-4 py-2.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    Harga Jual Marketplace
                  </span>
                  <span className="font-mono text-base font-extrabold text-eco">
                    {formatRupiah(previewProduct.harga)}
                  </span>
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setPreviewProduct(null)}
                  className="min-h-11"
                >
                  Tutup
                </Button>
                <Button
                  type="button"
                  onClick={() => {
                    const target = previewProduct;
                    setPreviewProduct(null);
                    openEditModal(target);
                  }}
                  className="min-h-11 bg-primary text-primary-foreground"
                >
                  Edit Produk Ini
                </Button>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Add Product Dialog with 11% Admin Fee Simulator & Live Image Preview */}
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
              <CurrencyInput
                id="mitra-add-vendor"
                name="harga_vendor"
                value={addVendorPrice}
                onValueChange={setAddVendorPrice}
                placeholder="00.000"
                exampleText="Contoh nominal: 30.000"
                required
              />
              <div className="rounded-xl border border-border bg-secondary/50 p-3 text-xs">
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
                onChange={(e) => {
                  if (addPhotoPreview) URL.revokeObjectURL(addPhotoPreview);
                  const file = e.target.files?.[0];
                  setAddPhotoPreview(file ? URL.createObjectURL(file) : null);
                }}
                className="min-h-11 py-2"
              />
              {addPhotoPreview ? (
                <div className="mt-2 overflow-hidden rounded-xl border border-border">
                  <img
                    src={addPhotoPreview}
                    alt="Pratinjau foto produk baru"
                    className="max-h-36 w-full object-cover"
                  />
                </div>
              ) : null}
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
                <CurrencyInput
                  id="mitra-edit-vendor"
                  name="harga_vendor"
                  value={editVendorPrice}
                  onValueChange={setEditVendorPrice}
                  placeholder="00.000"
                  exampleText="Contoh nominal: 30.000"
                  required
                />
                <div className="rounded-xl border border-border bg-secondary/50 p-3 text-xs">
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
              <CurrencyInput
                id="mitra-voucher-potongan"
                name="potongan"
                placeholder="00.000"
                exampleText="Contoh nominal: 5.000 atau 10.000"
                required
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
