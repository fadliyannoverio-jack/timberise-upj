"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "sonner";
import {
  Calculator,
  Coins,
  Eye,
  Globe,
  LogOut,
  Menu,
  Package,
  Pencil,
  Plus,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Ticket,
  Trash2,
  TrendingUp,
  UserCheck,
  Users,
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
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { AnimatedNumber } from "@/components/motion-primitives";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  OrderStatusBadge,
  PanelTabTransition,
  VoucherTicketCard,
  WORKSPACE_EASE,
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
import { StudioDatePicker } from "@/components/ui/studio-date-picker";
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
  walletAvailableBalance?: number;
}

type AdminTabKey = "sampah" | "pesanan" | "produk" | "users" | "voucher";

export function AdminWorkspace({
  currentAdminId,
  currentAdminName,
  sampahList,
  orders,
  products,
  usersList,
  adminVouchers,
  walletAvailableBalance = 0,
}: AdminWorkspaceProps) {
  const [activeTab, setActiveTab] = React.useState<AdminTabKey>("sampah");
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  // Interactive Search & Filters
  const [sampahSearch, setSampahSearch] = React.useState("");
  const [orderSearch, setOrderSearch] = React.useState("");
  const [orderStatusFilter, setOrderStatusFilter] = React.useState("all");
  const [productSearch, setProductSearch] = React.useState("");
  const [productViewMode, setProductViewMode] = React.useState<"grid" | "table">("grid");
  const [previewProduct, setPreviewProduct] =
    React.useState<ProdukKerajinan | null>(null);
  const [userSearch, setUserSearch] = React.useState("");
  const [userRoleFilter, setUserRoleFilter] = React.useState("all");

  // KPIs
  const completedOrders = orders.filter(
    (o) => o.statusPesanan === "Selesai / Diambil"
  );
  const estimatedAllAdminFee = orders.reduce(
    (sum, o) => sum + calculateAdminFee(o.totalHarga),
    0
  );
  const totalMarketplaceOmzet = orders.reduce(
    (sum, o) => sum + o.totalHarga,
    0
  );
  const totalWasteKg = sampahList.reduce((sum, s) => sum + s.jumlahTonase, 0);
  const maxSampahKg = Math.max(
    1,
    ...sampahList.map((item) => item.jumlahTonase)
  );
  const completionPct =
    orders.length > 0 ? Math.round((completedOrders.length / orders.length) * 100) : 0;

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
  const [addPhotoPreview, setAddPhotoPreview] = React.useState<string | null>(null);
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

  React.useEffect(() => {
    return () => {
      if (addPhotoPreview) URL.revokeObjectURL(addPhotoPreview);
    };
  }, [addPhotoPreview]);

  const addSim = calculateSellingPrice(Number(addVendorPrice) || 0);
  const editSim = calculateSellingPrice(Number(editVendorPrice) || 0);

  // Filtered datasets
  const filteredSampah = sampahList.filter((row) => {
    const q = sampahSearch.trim().toLowerCase();
    return (
      !q ||
      row.kecamatan.toLowerCase().includes(q) ||
      row.tanggalUpdate.toLowerCase().includes(q)
    );
  });

  const filteredOrders = orders.filter((order) => {
    const status = order.statusPesanan ?? "Menunggu Pembayaran";
    const matchesStatus =
      orderStatusFilter === "all" || status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !q ||
      `#tmb-${order.id}`.includes(q) ||
      order.username.toLowerCase().includes(q) ||
      order.penjual.toLowerCase().includes(q) ||
      (order.namaProduk ?? "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    return (
      !q ||
      p.namaProduk.toLowerCase().includes(q) ||
      p.penjual.toLowerCase().includes(q) ||
      p.deskripsi.toLowerCase().includes(q)
    );
  });

  const filteredUsers = usersList.filter((u) => {
    const matchesRole = userRoleFilter === "all" || u.role === userRoleFilter;
    const q = userSearch.trim().toLowerCase();
    const matchesSearch = !q || u.username.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const navItems: WorkspaceTabItem<AdminTabKey>[] = [
    { key: "sampah", label: "Data Limbah", count: sampahList.length, icon: Recycle },
    { key: "pesanan", label: "Semua Pesanan", count: orders.length, icon: ShoppingBag },
    { key: "produk", label: "Produk", count: products.length, icon: Package },
    { key: "users", label: "Akun Sistem", count: usersList.length, icon: Users },
    { key: "voucher", label: "Voucher Admin", count: adminVouchers.length, icon: Ticket },
  ];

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
    if (res.ok) {
      setOrderStatusDraft((prev) => {
        const nextDraft = { ...prev };
        delete nextDraft[orderId];
        return nextDraft;
      });
      toast.success(res.message);
    } else {
      toast.error(res.message);
    }
  }

  async function submitForm(
    e: React.FormEvent<HTMLFormElement>,
    action: (fd: FormData) => Promise<{ ok: boolean; message: string }>,
    onSuccess: () => void
  ) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const photo = formData.get("gambar");
    if (photo instanceof File && photo.size > 5 * 1024 * 1024) {
      toast.error("Ukuran gambar maksimal 5 MB.");
      return;
    }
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
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_1fr]">
      <aside
        aria-label="Navigasi admin"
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
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-eco-soft text-eco">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Pengelola Studio UPJ
              </p>
              <p className="truncate font-display text-sm font-bold text-foreground">
                {currentAdminName}
              </p>
            </div>
          </div>
        </div>

        <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Modul Pengelola
        </p>

        <WorkspaceSidebarNav
          items={navItems}
          activeKey={activeTab}
          onSelect={setActiveTab}
          layoutIdPrefix="admin-side"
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

      {/* Main Content */}
      <div className="flex min-w-0 flex-col">
        {/* Mobile Top Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between border-b border-border bg-card/90 px-4 py-3 backdrop-blur-md lg:hidden">
          <Link
            href="/"
            className="flex items-center gap-2 text-foreground"
          >
            <BrandMark className="size-6 shrink-0" />
            <BrandWordmark className="text-base" />
            <span className="text-xs font-semibold text-muted-foreground">Admin</span>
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
                    <BrandWordmark className="text-base" />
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
                    layoutIdPrefix="admin-sheet"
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
          <div className="flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-eco-soft px-3 py-1 font-mono text-[11px] font-semibold text-eco">
                PUSAT KENDALI STUDIO UPJ
              </span>
              <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                Dashboard Pengelola UPJ
              </h1>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                Pantau log Drop-Point Utama UPJ, status transaksi, katalog resmi, akun, dan voucher.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddSampahOpen(true)}
                className="min-h-11 gap-2 rounded-full px-4 text-xs font-semibold sm:text-sm"
              >
                <Recycle className="size-4" aria-hidden="true" />
                <span>Catat Limbah</span>
              </Button>
              <Button
                type="button"
                onClick={() => setAddProductOpen(true)}
                className="btn-terracotta min-h-11 gap-2 rounded-full px-4 text-xs font-semibold shadow-sm sm:text-sm"
              >
                <Plus className="size-4" aria-hidden="true" />
                <span>Tambah Produk</span>
              </Button>
              <div className="hidden lg:block">
                <ThemeToggle />
              </div>
            </div>
          </div>

          {/* 4 Interactive KPI Cards */}
          <section
            aria-label="Ringkasan pendapatan, omzet, dan volume limbah"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <WorkspaceKpiCard
              label="Saldo E-Wallet Admin"
              value={
                <>
                  Rp <AnimatedNumber value={walletAvailableBalance} />
                </>
              }
              hint={`${completedOrders.length} dari ${orders.length} transaksi Selesai`}
              icon={Wallet}
              tone="eco"
              progressPct={completionPct}
              href="/dompet"
              actionLabel="Tarik ke DANA / GoPay"
            />

            <WorkspaceKpiCard
              label="Proyeksi Komisi Semua Order"
              value={
                <>
                  Rp <AnimatedNumber value={estimatedAllAdminFee} />
                </>
              }
              hint={`Akumulasi potensi 11% dari ${orders.length} pesanan`}
              icon={Coins}
              tone="neutral"
              onClick={() => setActiveTab("pesanan")}
              actionLabel="Lihat Pesanan"
            />

            <WorkspaceKpiCard
              label="Total Omzet Marketplace"
              value={
                <>
                  Rp <AnimatedNumber value={totalMarketplaceOmzet} />
                </>
              }
              hint="Total nilai transaksi seluruh karya kayu"
              icon={TrendingUp}
              tone="neutral"
              onClick={() => setActiveTab("produk")}
              actionLabel="Kelola Produk"
            />

            <WorkspaceKpiCard
              label="Volume Limbah Terpantau"
              value={
                <>
                  <AnimatedNumber value={totalWasteKg} decimals={1} /> Kg
                </>
              }
              hint={`Dari ${sampahList.length} entri Drop-Point Utama UPJ`}
              icon={Recycle}
              tone="terracotta"
              onClick={() => setActiveTab("sampah")}
              actionLabel="Buka Log Limbah"
            />
          </section>

          {/* Animated Tab Rail */}
          <WorkspaceTabRail
            items={navItems}
            activeKey={activeTab}
            onSelect={setActiveTab}
            layoutIdPrefix="admin-main"
          />

          <PanelTabTransition tabKey={activeTab}>
            {activeTab === "sampah" ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <WorkspaceSearchFilterBar
                      searchValue={sampahSearch}
                      onSearchChange={setSampahSearch}
                      searchPlaceholder="Cari lokasi Drop-Point atau tanggal pencatatan..."
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={() => setAddSampahOpen(true)}
                    className="btn-terracotta min-h-11 gap-2 rounded-full px-5 text-sm font-semibold"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Tambah Data Limbah</span>
                  </Button>
                </div>

                {filteredSampah.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
                    <p className="font-semibold text-foreground">
                      {sampahList.length === 0
                        ? "Belum ada catatan limbah"
                        : "Catatan limbah tidak ditemukan"}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Data dari formulir setor atau input manual admin akan tampil di sini.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 md:hidden">
                      {filteredSampah.map((row) => (
                        <article
                          key={row.id}
                          className="rounded-2xl border border-border bg-card p-4 shadow-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-foreground">
                                {row.kecamatan}
                              </p>
                              <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                                {row.tanggalUpdate}
                              </p>
                            </div>
                            <span className="font-mono text-base font-bold text-foreground">
                              {formatNumberId(row.jumlahTonase, 1)} Kg
                            </span>
                          </div>
                          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border/60">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{
                                width: `${Math.round((row.jumlahTonase / maxSampahKg) * 100)}%`,
                              }}
                              transition={{ duration: 0.45, ease: WORKSPACE_EASE }}
                              className="h-full rounded-full bg-eco"
                            />
                          </div>
                          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-3">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setEditingSampah(row)}
                              className="min-h-11 gap-1.5 rounded-xl text-xs font-semibold"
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
                              className="min-h-11 gap-1.5 rounded-xl text-xs font-semibold"
                            >
                              <Trash2 className="size-3.5" aria-hidden="true" />
                              <span>Hapus</span>
                            </Button>
                          </div>
                        </article>
                      ))}
                    </div>

                    <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card shadow-xs md:block">
                      <table className="w-full text-left text-sm">
                        <thead className="border-b border-border bg-secondary/40 text-xs font-bold uppercase text-muted-foreground">
                          <tr>
                            <th className="px-4 py-3.5">Lokasi</th>
                            <th className="px-4 py-3.5">Volume &amp; Proporsi</th>
                            <th className="px-4 py-3.5">Tanggal</th>
                            <th className="px-4 py-3.5">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredSampah.map((row) => (
                            <tr
                              key={row.id}
                              className="transition-colors hover:bg-secondary/25"
                            >
                              <td className="px-4 py-3.5 font-semibold text-foreground">
                                {row.kecamatan}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex items-center gap-3">
                                  <span className="min-w-[74px] font-mono font-bold text-foreground">
                                    {formatNumberId(row.jumlahTonase, 1)} Kg
                                  </span>
                                  <div className="h-2 w-28 overflow-hidden rounded-full bg-border/60">
                                    <motion.div
                                      initial={{ width: 0 }}
                                      animate={{
                                        width: `${Math.round(
                                          (row.jumlahTonase / maxSampahKg) * 100
                                        )}%`,
                                      }}
                                      transition={{
                                        duration: 0.45,
                                        ease: WORKSPACE_EASE,
                                      }}
                                      className="h-full rounded-full bg-eco"
                                    />
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3.5 font-mono text-xs text-muted-foreground">
                                {row.tanggalUpdate}
                              </td>
                              <td className="px-4 py-3.5">
                                <div className="flex flex-wrap gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setEditingSampah(row)}
                                    className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
                                        type: "sampah",
                                        id: row.id,
                                        label: `Data ${row.kecamatan} (${row.jumlahTonase} Kg)`,
                                      })
                                    }
                                    className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </>
                )}
              </div>
            ) : activeTab === "pesanan" ? (
              <div className="space-y-4">
                <WorkspaceSearchFilterBar
                  searchValue={orderSearch}
                  onSearchChange={setOrderSearch}
                  searchPlaceholder="Cari ID #TMB, pembeli, penjual, atau produk..."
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
                    <p className="font-semibold text-foreground">
                      {orders.length === 0
                        ? "Belum ada pesanan tercatat"
                        : "Pesanan tidak ditemukan"}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3 md:hidden">
                      {filteredOrders.map((order) => {
                        const fee = calculateAdminFee(order.totalHarga);
                        const savedStatus =
                          order.statusPesanan ?? "Menunggu Pembayaran";
                        const draftValue =
                          orderStatusDraft[order.id] ?? savedStatus;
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
                                  {order.username} &middot;{" "}
                                  {getSellerMeta(order.penjual).display}
                                </p>
                              </div>
                              <div className="text-right">
                                <p className="font-mono text-sm font-bold text-foreground">
                                  {formatRupiah(order.totalHarga)}
                                </p>
                                <p className="font-mono text-xs font-semibold text-eco">
                                  Fee {formatRupiah(fee)}
                                </p>
                              </div>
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
                                  handleOrderUpdate(order.id, order.statusPesanan)
                                }
                                className={cn(
                                  "min-h-11 rounded-xl px-4 text-xs font-semibold",
                                  isDirty
                                    ? "btn-terracotta"
                                    : "bg-eco text-eco-foreground",
                                )}
                              >
                                {savingOrderId === order.id
                                  ? "..."
                                  : isDirty
                                    ? "Simpan*"
                                    : "Update"}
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
                            <th className="px-4 py-3.5">Pembeli &amp; Penjual</th>
                            <th className="px-4 py-3.5">Produk &amp; Total</th>
                            <th className="px-4 py-3.5">Fee Admin 11%</th>
                            <th className="px-4 py-3.5">Status</th>
                            <th className="px-4 py-3.5">Perbarui Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {filteredOrders.map((order) => {
                            const fee = calculateAdminFee(order.totalHarga);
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
                                <td className="px-4 py-3.5">
                                  <p className="font-semibold text-foreground">
                                    {order.username}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    Penjual: {getSellerMeta(order.penjual).display}
                                  </p>
                                </td>
                                <td className="px-4 py-3.5">
                                  <p className="font-mono font-bold text-foreground">
                                    {formatRupiah(order.totalHarga)}
                                  </p>
                                  <p className="text-xs text-muted-foreground">
                                    {order.namaProduk ?? "Produk dihapus"}
                                  </p>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-mono font-bold text-eco">
                                  {formatRupiah(fee)}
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
                                        handleOrderUpdate(
                                          order.id,
                                          order.statusPesanan
                                        )
                                      }
                                      className={cn(
                                        "min-h-10 rounded-xl px-3.5 text-xs font-semibold",
                                        isDirty
                                          ? "btn-terracotta"
                                          : "bg-eco text-eco-foreground",
                                      )}
                                    >
                                      {savingOrderId === order.id
                                        ? "..."
                                        : isDirty
                                          ? "Simpan*"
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
                  </>
                )}
              </div>
            ) : activeTab === "produk" ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <WorkspaceSearchFilterBar
                      searchValue={productSearch}
                      onSearchChange={setProductSearch}
                      searchPlaceholder="Cari nama produk, penjual, atau deskripsi..."
                      viewMode={productViewMode}
                      onViewModeChange={setProductViewMode}
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={() => setAddProductOpen(true)}
                    className="btn-terracotta min-h-11 gap-2 rounded-full px-5 text-sm font-semibold"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Tambah Produk Admin</span>
                  </Button>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
                    <p className="font-semibold text-foreground">
                      {products.length === 0
                        ? "Belum ada produk di marketplace"
                        : "Produk tidak ditemukan"}
                    </p>
                  </div>
                ) : productViewMode === "grid" ? (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {filteredProducts.map((product) => {
                      const meta = getSellerMeta(product.penjual);
                      return (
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
                              aria-label={`Inspeksi foto ${product.namaProduk}`}
                              className="relative block aspect-[4/3] w-full overflow-hidden bg-muted"
                            >
                              <img
                                src={product.gambar}
                                alt={product.namaProduk}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <span
                                className={cn(
                                  "absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-xs",
                                  meta.type === "admin"
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-card/90 text-eco backdrop-blur-sm",
                                )}
                              >
                                {meta.badge}
                              </span>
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
                              onClick={() => openEditProduct(product)}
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
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-border bg-secondary/40 text-xs font-bold uppercase text-muted-foreground">
                        <tr>
                          <th className="px-4 py-3.5">Foto</th>
                          <th className="px-4 py-3.5">Produk</th>
                          <th className="px-4 py-3.5">Penjual</th>
                          <th className="px-4 py-3.5">Harga Jual</th>
                          <th className="px-4 py-3.5">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {filteredProducts.map((product) => {
                          const meta = getSellerMeta(product.penjual);
                          return (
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
                                  className={`inline-block rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                                    meta.type === "admin"
                                      ? "bg-primary/10 text-primary"
                                      : "bg-eco-soft text-eco"
                                  }`}
                                >
                                  {meta.badge}
                                </span>
                              </td>
                              <td className="px-4 py-3 font-mono font-bold text-eco">
                                {formatRupiah(product.harga)}
                              </td>
                              <td className="px-4 py-3">
                                <div className="flex flex-wrap gap-2">
                                  <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => openEditProduct(product)}
                                    className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
                                    className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
              </div>
            ) : activeTab === "users" ? (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex-1">
                    <WorkspaceSearchFilterBar
                      searchValue={userSearch}
                      onSearchChange={setUserSearch}
                      searchPlaceholder="Cari username atau nama toko..."
                      activeFilter={userRoleFilter}
                      onFilterChange={setUserRoleFilter}
                      filters={[
                        { key: "all", label: "Semua", count: usersList.length },
                        {
                          key: "user",
                          label: "Mahasiswa",
                          count: usersList.filter((u) => u.role === "user").length,
                        },
                        {
                          key: "mitra",
                          label: "Mitra",
                          count: usersList.filter((u) => u.role === "mitra").length,
                        },
                        {
                          key: "admin",
                          label: "Admin",
                          count: usersList.filter((u) => u.role === "admin").length,
                        },
                      ]}
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={() => setAddUserOpen(true)}
                    className="btn-terracotta min-h-11 gap-2 rounded-full px-5 text-sm font-semibold"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Buat Akun</span>
                  </Button>
                </div>

                {/* Mobile User Card Stack */}
                <div className="space-y-3 md:hidden">
                  {filteredUsers.map((u) => (
                    <article
                      key={u.id}
                      className="space-y-3 rounded-2xl border border-border bg-card p-4 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="flex size-9 items-center justify-center rounded-xl bg-secondary text-foreground">
                            <UserCheck className="size-4" aria-hidden="true" />
                          </span>
                          <div>
                            <p className="font-bold text-foreground">
                              {u.username}
                              {u.id === currentAdminId ? (
                                <span className="ml-1.5 text-xs font-semibold text-eco">
                                  (Anda)
                                </span>
                              ) : null}
                            </p>
                          </div>
                        </div>
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase",
                            u.role === "admin"
                              ? "bg-primary/12 text-primary"
                              : u.role === "mitra"
                                ? "bg-eco-soft text-eco"
                                : "bg-secondary text-muted-foreground",
                          )}
                        >
                          {u.role}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 border-t border-border pt-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setEditingUser(u)}
                          className="min-h-11 flex-1 gap-1.5 rounded-xl text-xs font-semibold"
                        >
                          <Pencil className="size-3.5" aria-hidden="true" />
                          <span>Edit / Reset PW</span>
                        </Button>
                        {u.id !== currentAdminId ? (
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
                            className="min-h-11 gap-1.5 rounded-xl px-4 text-xs font-semibold"
                          >
                            <Trash2 className="size-3.5" aria-hidden="true" />
                            <span>Hapus</span>
                          </Button>
                        ) : null}
                      </div>
                    </article>
                  ))}
                </div>

                <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card shadow-xs md:block">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-border bg-secondary/40 text-xs font-bold uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3.5">Username / Toko</th>
                        <th className="px-4 py-3.5">Role</th>
                        <th className="px-4 py-3.5">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {filteredUsers.map((u) => (
                        <tr
                          key={u.id}
                          className="transition-colors hover:bg-secondary/25"
                        >
                          <td className="px-4 py-3.5 font-bold text-foreground">
                            {u.username}
                            {u.id === currentAdminId && (
                              <span className="ml-2 text-xs font-normal text-eco">
                                (Anda)
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={cn(
                                "inline-block rounded-full px-2.5 py-0.5 text-xs font-bold uppercase",
                                u.role === "admin"
                                  ? "bg-primary/12 text-primary"
                                  : u.role === "mitra"
                                    ? "bg-eco-soft text-eco"
                                    : "bg-secondary text-muted-foreground",
                              )}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="flex flex-wrap gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => setEditingUser(u)}
                                className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
                                  className="min-h-10 gap-1.5 rounded-xl px-3 text-xs font-semibold"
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
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card/70 px-5 py-4">
                  <div>
                    <h2 className="text-base font-bold text-foreground">
                      Kode Voucher Global Admin ({adminVouchers.length})
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Berlaku lintas produk di Marketplace TIMBERISE. Klik Salin Kode untuk membagikan promo.
                    </p>
                  </div>
                  <Button
                    type="button"
                    onClick={() => setAddVoucherOpen(true)}
                    className="btn-terracotta min-h-11 gap-2 rounded-full px-5 text-xs font-semibold sm:text-sm"
                  >
                    <Plus className="size-4" aria-hidden="true" />
                    <span>Buat Voucher</span>
                  </Button>
                </div>

                {adminVouchers.length === 0 ? (
                  <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
                    <p className="font-semibold text-foreground">
                      Belum ada voucher admin
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {adminVouchers.map((v) => (
                      <VoucherTicketCard
                        key={v.id}
                        kode={v.kode}
                        formattedPotongan={formatRupiah(v.potongan)}
                        scopeLabel="Voucher Global UPJ"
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
                  Penjual: {getSellerMeta(previewProduct.penjual).display}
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
                    openEditProduct(target);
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
              <StudioSelect
                id="adm-add-lokasi"
                name="kecamatan"
                defaultValue={UPJ_DROP_POINTS[0]}
                options={UPJ_DROP_POINTS.map((loc) => ({
                  value: loc,
                  label: loc,
                }))}
              />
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
                className="min-h-11 rounded-xl font-mono"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adm-add-tgl">Tanggal Pencatatan</Label>
              <StudioDatePicker
                id="adm-add-tgl"
                name="tanggal_update"
                required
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
                <StudioDatePicker
                  key={editingSampah.id}
                  id="adm-edit-tgl"
                  name="tanggal_update"
                  defaultValue={editingSampah.tanggalUpdate}
                  required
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
                if (addPhotoPreview) {
                  URL.revokeObjectURL(addPhotoPreview);
                  setAddPhotoPreview(null);
                }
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
              <CurrencyInput
                id="adm-prod-vendor"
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
                <CurrencyInput
                  id="adm-edit-prod-vendor"
                  name="harga_vendor"
                  value={editVendorPrice}
                  onValueChange={setEditVendorPrice}
                  placeholder="00.000"
                  exampleText="Contoh nominal: 30.000"
                  required
                />
                <div className="rounded-xl border border-border bg-secondary/50 p-3 text-xs">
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
              <StudioSelect
                id="adm-user-role"
                name="role"
                defaultValue="user"
                options={[
                  { value: "user", label: "Mahasiswa (user)" },
                  { value: "mitra", label: "Mitra Penjual (mitra)" },
                  { value: "admin", label: "Pengelola (admin)" },
                ]}
              />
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
                <StudioSelect
                  id="adm-edit-user-role"
                  name="role"
                  defaultValue={editingUser.role}
                  options={[
                    { value: "user", label: "Mahasiswa (user)" },
                    { value: "mitra", label: "Mitra Penjual (mitra)" },
                    { value: "admin", label: "Pengelola (admin)" },
                  ]}
                />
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
              <CurrencyInput
                id="adm-voucher-potongan"
                name="potongan"
                placeholder="00.000"
                exampleText="Contoh nominal: 5.000 atau 15.000"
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
