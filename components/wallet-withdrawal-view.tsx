"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  Building2,
  CheckCircle2,
  Clock,
  ReceiptText,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wallet,
} from "lucide-react";
import { withdrawWalletAction } from "@/app/actions/wallet";
import {
  MIN_WITHDRAWAL_RP,
  PAYOUT_CHANNELS,
  formatRupiah,
  type PayoutChannelId,
} from "@/lib/constants";
import type { WalletSummary } from "@/lib/wallet";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { AnimatedNumber } from "@/components/motion-primitives";
import { ThemeToggle } from "@/components/theme-toggle";
import { WORKSPACE_SPRING, WorkspaceKpiCard } from "@/components/workspace-ui";
import { Button } from "@/components/ui/button";
import { CurrencyInput } from "@/components/ui/currency-input";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export function WalletWithdrawalView({ summary }: { summary: WalletSummary }) {
  const isAdmin = summary.role === "admin";
  const backHref = isAdmin ? "/admin" : "/mitra";
  const backLabel = isAdmin ? "Kembali ke Panel Admin" : "Kembali ke Dashboard Toko";

  const [selectedChannelId, setSelectedChannelId] =
    React.useState<PayoutChannelId>("DANA");
  const [accountNumber, setAccountNumber] = React.useState("");
  const [accountHolder, setAccountHolder] = React.useState(
    isAdmin ? "Studio Pengelola UPJ" : summary.username
  );
  const [amountInput, setAmountInput] = React.useState(() =>
    summary.availableBalance >= MIN_WITHDRAWAL_RP
      ? String(Math.min(50000, summary.availableBalance))
      : ""
  );
  const [notes, setNotes] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [lastReceipt, setLastReceipt] = React.useState<{
    referenceCode: string;
    channel: string;
    accountNumber: string;
    amount: number;
  } | null>(null);

  const selectedChannel =
    PAYOUT_CHANNELS.find((c) => c.id === selectedChannelId) ?? PAYOUT_CHANNELS[0];
  const numericAmount = Number.parseInt(amountInput.replace(/\D/g, ""), 10) || 0;
  const settledProgressPct =
    summary.totalSettled + summary.pendingBalance > 0
      ? Math.round(
          (summary.totalSettled / (summary.totalSettled + summary.pendingBalance)) *
            100
        )
      : 0;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData();
    formData.set("channel", selectedChannel.id);
    formData.set("account_number", accountNumber);
    formData.set("account_holder", accountHolder);
    formData.set("amount", String(numericAmount));
    formData.set("notes", notes);

    setSubmitting(true);
    const res = await withdrawWalletAction(formData);
    setSubmitting(false);

    if (res.ok) {
      toast.success(res.message);
      setLastReceipt({
        referenceCode: res.referenceCode ?? "WD-TMB-OK",
        channel: selectedChannel.name,
        accountNumber,
        amount: numericAmount,
      });
      setAmountInput("");
      setNotes("");
    } else {
      toast.error(res.message);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Top Wallet Header */}
      <header className="dock-glass sticky top-0 z-30 border-b border-border/80">
        <div className="studio-shell flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-3">
            <Link
              href={backHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:bg-secondary sm:text-sm"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">{backLabel}</span>
              <span className="sm:hidden">Kembali</span>
            </Link>
            <div className="hidden items-center gap-2 border-l border-border pl-3 md:flex">
              <BrandMark className="size-6 shrink-0" />
              <BrandWordmark className="text-base" />
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-eco-soft px-3 py-1 font-mono text-xs font-bold text-eco">
              <ShieldCheck className="size-3.5" aria-hidden="true" />
              {isAdmin ? "DOMPET ADMIN" : `DOMPET ${summary.username.toUpperCase()}`}
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main
        id="main-content"
        tabIndex={-1}
        className="studio-shell space-y-6 py-6 sm:py-8"
      >
        {/* Title Banner */}
        <div className="flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-mono text-[11px] font-semibold text-primary">
              <Wallet className="size-3.5" aria-hidden="true" />
              PENCAIRAN SALDO &amp; E-WALLET
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
              Dompet &amp; Penarikan Dana
            </h1>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              Cairkan saldo terkumpul dari pesanan selesai ke DANA, GoPay, OVO, ShopeePay, LinkAja, atau rekening bank.
            </p>
          </div>
        </div>

        {/* 3 Balance KPI Cards */}
        <section
          aria-label="Ringkasan saldo e-wallet dan status pencairan"
          className="grid gap-4 md:grid-cols-3"
        >
          <WorkspaceKpiCard
            label="Saldo Siap Ditarik"
            value={
              <>
                Rp <AnimatedNumber value={summary.availableBalance} />
              </>
            }
            hint={`Dari ${summary.completedOrderCount} pesanan selesai dikurangi pencairan`}
            icon={Wallet}
            tone="eco"
            progressPct={settledProgressPct}
          />

          <WorkspaceKpiCard
            label="Dana Masih Tertahan"
            value={
              <>
                Rp <AnimatedNumber value={summary.pendingBalance} />
              </>
            }
            hint={`${summary.pendingOrderCount} pesanan menunggu status Selesai / Diambil`}
            icon={Clock}
            tone={summary.pendingBalance > 0 ? "terracotta" : "neutral"}
          />

          <WorkspaceKpiCard
            label="Total Sudah Dicairkan"
            value={
              <>
                Rp <AnimatedNumber value={summary.totalWithdrawn} />
              </>
            }
            hint={`Akumulasi dari ${summary.withdrawals.length} transaksi penarikan`}
            icon={Banknote}
            tone="neutral"
          />
        </section>

        {/* Main 12-Col Split: Withdrawal Wizard Left (7) + Card Preview & History Right (5) */}
        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          {/* Withdrawal Form */}
          <section className="space-y-5 rounded-[24px] border border-border bg-card p-5 shadow-xs sm:p-7 lg:col-span-7">
            <AnimatePresence>
              {lastReceipt ? (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={WORKSPACE_SPRING}
                  role="status"
                  className="rounded-2xl border border-eco/40 bg-eco-soft p-4"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      className="mt-0.5 size-5 shrink-0 text-eco"
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-bold text-foreground">
                        Pencairan Berhasil Diproses ({lastReceipt.referenceCode})
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Dana sebesar{" "}
                        <strong className="font-mono text-foreground">
                          {formatRupiah(lastReceipt.amount)}
                        </strong>{" "}
                        telah dikirim ke {lastReceipt.channel} ({lastReceipt.accountNumber}).
                      </p>
                    </div>
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>

            {summary.availableBalance < MIN_WITHDRAWAL_RP ? (
              <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-0.5">
                  <p className="text-sm font-bold text-foreground">
                    Saldo siap tarik belum memenuhi minimum ({formatRupiah(MIN_WITHDRAWAL_RP)})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {summary.pendingBalance > 0
                      ? `Masih ada ${formatRupiah(summary.pendingBalance)} pada ${summary.pendingOrderCount} pesanan aktif. Ubah status pesanan menjadi "Selesai / Diambil" agar saldo masuk ke dompet.`
                      : "Saldo akan otomatis terakumulasi setelah ada pesanan berstatus Selesai / Diambil."}
                  </p>
                </div>
                <Link
                  href={backHref}
                  className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground hover:bg-secondary"
                >
                  <span>Kelola Pesanan</span>
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Step 1: Channel Selector Grid */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Label className="text-sm font-bold text-foreground">
                    1. Pilih Tujuan E-Wallet atau Rekening Bank
                  </Label>
                  <span className="font-mono text-[11px] font-semibold text-eco">
                    Gratis biaya transfer
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PAYOUT_CHANNELS.map((channel) => {
                    const selected = channel.id === selectedChannel.id;
                    return (
                      <button
                        key={channel.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setSelectedChannelId(channel.id)}
                        className={cn(
                          "relative flex min-h-[76px] flex-col justify-between rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                          selected
                            ? "border-primary bg-primary/[0.06] shadow-xs"
                            : "border-border bg-background/70 hover:border-primary/45 hover:bg-secondary/40",
                        )}
                      >
                        {selected ? (
                          <motion.span
                            layoutId="wallet-channel-pill"
                            transition={WORKSPACE_SPRING}
                            className="pointer-events-none absolute inset-0 rounded-2xl border-2 border-primary"
                          />
                        ) : null}

                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={cn(
                              "inline-flex h-7 min-w-8 items-center justify-center rounded-lg px-2 font-mono text-[11px] font-extrabold",
                              channel.accentBg,
                            )}
                          >
                            {channel.shortCode}
                          </span>
                          {channel.kind === "ewallet" ? (
                            <Smartphone
                              className="size-3.5 text-muted-foreground"
                              aria-hidden="true"
                            />
                          ) : (
                            <Building2
                              className="size-3.5 text-muted-foreground"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <p className="relative z-10 mt-2 text-xs font-bold text-foreground">
                          {channel.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Account Number & Holder */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="wallet-account-number">
                    {selectedChannel.accountLabel}
                  </Label>
                  <Input
                    id="wallet-account-number"
                    name="account_number"
                    type="tel"
                    inputMode="numeric"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder={selectedChannel.placeholder}
                    required
                    className="min-h-11 rounded-xl font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="wallet-account-holder">
                    Nama Pemilik Akun Tujuan
                  </Label>
                  <Input
                    id="wallet-account-holder"
                    name="account_holder"
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    placeholder="Sesuai nama di akun e-wallet/bank"
                    required
                    className="min-h-11 rounded-xl"
                  />
                </div>
              </div>

              {/* Step 3: Withdrawal Amount + Presets */}
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Label htmlFor="wallet-amount">Nominal Penarikan (Rp)</Label>
                  <span className="font-mono text-xs text-muted-foreground">
                    Maksimal: {formatRupiah(summary.availableBalance)}
                  </span>
                </div>

                <CurrencyInput
                  id="wallet-amount"
                  name="amount"
                  value={amountInput}
                  onValueChange={setAmountInput}
                  placeholder="00.000"
                  exampleText={`Minimal penarikan ${formatRupiah(MIN_WITHDRAWAL_RP)}. Contoh: 50.000`}
                  required
                />

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {[10000, 25000, 50000, 100000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      disabled={summary.availableBalance < preset}
                      onClick={() => setAmountInput(String(preset))}
                      className="inline-flex min-h-9 items-center rounded-full border border-border bg-secondary/50 px-3 font-mono text-xs font-semibold text-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      {formatRupiah(preset)}
                    </button>
                  ))}
                  {summary.availableBalance >= MIN_WITHDRAWAL_RP ? (
                    <button
                      type="button"
                      onClick={() =>
                        setAmountInput(String(summary.availableBalance))
                      }
                      className="inline-flex min-h-9 items-center rounded-full border border-primary/40 bg-primary/10 px-3.5 font-mono text-xs font-bold text-primary transition-colors hover:bg-primary/20"
                    >
                      Tarik Semua ({formatRupiah(summary.availableBalance)})
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="wallet-notes">Catatan (Opsional)</Label>
                <Input
                  id="wallet-notes"
                  name="notes"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Pencairan hasil karya bulan ini"
                  className="min-h-11 rounded-xl"
                />
              </div>

              {/* Summary Strip */}
              <div className="rounded-2xl border border-border bg-secondary/45 p-4 text-xs">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Tujuan Transfer</span>
                  <span className="font-bold text-foreground">
                    {selectedChannel.name}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-muted-foreground">
                  <span>Biaya Layanan Transfer</span>
                  <span className="font-mono font-bold text-eco">Rp 0 (Gratis)</span>
                </div>
                <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-sm font-extrabold text-foreground">
                  <span>Total Dana Diterima</span>
                  <span className="font-mono text-eco">
                    {formatRupiah(numericAmount)}
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                disabled={
                  submitting ||
                  summary.availableBalance < MIN_WITHDRAWAL_RP ||
                  numericAmount < MIN_WITHDRAWAL_RP ||
                  numericAmount > summary.availableBalance
                }
                className="btn-terracotta min-h-12 w-full gap-2 rounded-full text-sm font-bold shadow-sm"
              >
                <Sparkles className="size-4" aria-hidden="true" />
                <span>
                  {submitting
                    ? "Memproses Pencairan..."
                    : `Tarik Dana ke ${selectedChannel.name}`}
                </span>
              </Button>
            </form>
          </section>

          {/* Right: Live Ticket Card Preview + Source Breakdown + Withdrawal History */}
          <aside className="space-y-5 lg:col-span-5">
            {/* Live Preview Card */}
            <div className="overflow-hidden rounded-[24px] border border-border bg-gradient-to-br from-[#231D18] via-[#1B1713] to-[#13100D] p-6 text-[#F4EFE6] shadow-md">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-mono text-[11px] font-bold text-[#F4EFE6]">
                  <BadgeCheck className="size-3.5 text-[#4FD19E]" aria-hidden="true" />
                  PRATINJAU PENCAIRAN
                </span>
                <span
                  className={cn(
                    "rounded-lg px-2.5 py-1 font-mono text-xs font-extrabold",
                    selectedChannel.accentBg,
                  )}
                >
                  {selectedChannel.name}
                </span>
              </div>

              <div className="mt-6 space-y-1">
                <p className="text-xs text-[#C6B8A6]">Nominal Diterima</p>
                <p className="font-mono text-3xl font-extrabold tracking-tight text-white">
                  {formatRupiah(numericAmount)}
                </p>
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/12 pt-4 text-xs">
                <div>
                  <p className="text-[#B8A998]">Nomor Tujuan</p>
                  <p className="mt-0.5 truncate font-mono font-bold text-white">
                    {accountNumber || selectedChannel.placeholder}
                  </p>
                </div>
                <div>
                  <p className="text-[#B8A998]">Atas Nama</p>
                  <p className="mt-0.5 truncate font-bold text-white">
                    {accountHolder || "-"}
                  </p>
                </div>
              </div>
            </div>

            {/* Source Breakdown */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <h2 className="text-sm font-bold text-foreground">
                Rincian Sumber Saldo Terkumpul
              </h2>
              <dl className="mt-3 divide-y divide-border text-xs">
                {isAdmin ? (
                  <>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-muted-foreground">
                        Komisi Platform (11% order selesai)
                      </dt>
                      <dd className="font-mono font-bold text-foreground">
                        {formatRupiah(summary.settledCommission)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-muted-foreground">
                        Penjualan Produk Resmi Admin
                      </dt>
                      <dd className="font-mono font-bold text-foreground">
                        {formatRupiah(summary.settledDirectSales)}
                      </dd>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-muted-foreground">
                      Hasil Penjualan Bersih Vendor (89%)
                    </dt>
                    <dd className="font-mono font-bold text-foreground">
                      {formatRupiah(summary.settledDirectSales)}
                    </dd>
                  </div>
                )}
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-muted-foreground">
                    Sudah Dicairkan Sebelumnya
                  </dt>
                  <dd className="font-mono font-bold text-destructive">
                    -{formatRupiah(summary.totalWithdrawn)}
                  </dd>
                </div>
                <div className="flex items-center justify-between pt-3 text-sm font-extrabold">
                  <dt className="text-foreground">Saldo Siap Tarik</dt>
                  <dd className="font-mono text-eco">
                    {formatRupiah(summary.availableBalance)}
                  </dd>
                </div>
              </dl>
            </div>

            {/* Withdrawal History */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ReceiptText className="size-4 text-primary" aria-hidden="true" />
                  <h2 className="text-sm font-bold text-foreground">
                    Riwayat Penarikan Dana ({summary.withdrawals.length})
                  </h2>
                </div>
              </div>

              {summary.withdrawals.length === 0 ? (
                <p className="mt-4 rounded-xl border border-dashed border-border bg-secondary/25 px-4 py-6 text-center text-xs text-muted-foreground">
                  Belum ada riwayat penarikan dana untuk akun ini.
                </p>
              ) : (
                <ul className="mt-4 space-y-2.5">
                  {summary.withdrawals.map((item) => {
                    const ch = PAYOUT_CHANNELS.find((c) => c.id === item.channel);
                    const formattedDate = new Date(item.createdAt).toLocaleString(
                      "id-ID",
                      {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }
                    );
                    return (
                      <li
                        key={item.id}
                        className="rounded-xl border border-border bg-background/70 p-3.5 text-xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={cn(
                                  "rounded-md px-2 py-0.5 font-mono text-[10px] font-extrabold",
                                  ch?.accentBg ?? "bg-secondary text-foreground",
                                )}
                              >
                                {item.channel}
                              </span>
                              <span className="font-mono font-bold text-muted-foreground">
                                {item.referenceCode}
                              </span>
                            </div>
                            <p className="truncate font-semibold text-foreground">
                              {item.accountHolder} &middot;{" "}
                              <span className="font-mono">{item.accountNumber}</span>
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              {formattedDate}
                            </p>
                          </div>

                          <div className="shrink-0 text-right">
                            <p className="font-mono text-sm font-extrabold text-eco">
                              {formatRupiah(item.amount)}
                            </p>
                            <span className="mt-1 inline-block rounded-full bg-eco-soft px-2 py-0.5 text-[10px] font-bold text-eco">
                              {item.status}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
