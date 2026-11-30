"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import {
  AlertCircle,
  CheckCircle2,
  Leaf,
  MapPin,
  PackageOpen,
  Scale,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { submitSetorAction, type SetorActionResult } from "@/app/actions/setor";
import {
  CO2_FACTOR_KG_PER_KG_WOOD,
  KG_PER_CRAFT_ESTIMATE,
  MAIN_DROP_POINT,
  POINTS_PER_KG_WOOD,
  WEIGHT_PRESETS_KG,
  WOOD_SORTING_GUIDE,
  getEcoLevel,
} from "@/lib/constants";
import { AnimatedNumber } from "@/components/motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";

interface SetorWorkbenchProps {
  username: string | null;
  currentPoints: number;
  currentKg: number;
}

export function SetorWorkbench({
  username,
  currentPoints,
  currentKg,
}: SetorWorkbenchProps) {
  const [beratInput, setBeratInput] = React.useState<string>("2.5");
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null);
  const [fileName, setFileName] = React.useState<string>("");
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [state, setState] = React.useState<SetorActionResult>({});
  const [pending, setPending] = React.useState(false);

  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    setPending(true);
    const res = await submitSetorAction(state, formData);
    setPending(false);
    setState(res);

    if (res.success) {
      toast.success(
        `Setoran ${res.beratKg} Kg di ${res.lokasi} berhasil dicatat (+${res.poinDidapat?.toLocaleString("id-ID")} poin).`
      );
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl(null);
      }
      setFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } else if (res.error) {
      toast.error(res.error);
    }
  }

  const numericBerat = Math.max(0, Number.parseFloat(beratInput) || 0);
  const estimatedPoints = Math.round(numericBerat * POINTS_PER_KG_WOOD);
  const estimatedCo2 = numericBerat * CO2_FACTOR_KG_PER_KG_WOOD;
  const estimatedCrafts = Math.floor(numericBerat / KG_PER_CRAFT_ESTIMATE);

  const levelNow = getEcoLevel(currentPoints);
  const projectedPoints = currentPoints + estimatedPoints;
  const levelProjected = getEcoLevel(projectedPoints);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    if (!file) {
      setPreviewUrl(null);
      setFileName("");
      return;
    }
    setPreviewUrl(URL.createObjectURL(file));
    setFileName(file.name);
  }

  function clearFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Submission Form */}
      <section className="rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8 lg:col-span-7">
        <p className="font-mono text-xs font-bold tracking-wider text-cedar uppercase">
          {MAIN_DROP_POINT}
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Formulir Setor Limbah Kayu
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Catat sisa potongan kayu yang Anda antarkan ke{" "}
          <strong>{MAIN_DROP_POINT}</strong> agar masuk ke grafik pantauan
          kampus dan menambah poin kontribusi.
        </p>

        <AnimatePresence mode="wait">
          {state.error && (
            <motion.div
              key="setor-err"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3.5 text-sm text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{state.error}</span>
            </motion.div>
          )}

          {state.success && (
            <motion.div
              key="setor-ok"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              role="status"
              className="mt-4 rounded-xl border border-eco/40 bg-eco-soft p-4"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 size-5 shrink-0 text-eco"
                  aria-hidden="true"
                />
                <div className="space-y-1 text-sm">
                  <p className="font-bold text-foreground">
                    Setoran tercatat: {state.beratKg} Kg di {state.lokasi}
                  </p>
                  <p className="text-muted-foreground">
                    Poin diperoleh:{" "}
                    <strong className="font-mono text-eco">
                      +{state.poinDidapat?.toLocaleString("id-ID")} poin
                    </strong>{" "}
                    &middot; CO₂e dicegah:{" "}
                    <strong className="font-mono">
                      {state.co2Prevented} Kg
                    </strong>
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <Link
                      href="/"
                      className="text-xs font-semibold text-primary underline underline-offset-4"
                    >
                      Lihat Grafik Dashboard
                    </Link>
                    {username && (
                      <Link
                        href="/pesanan-saya"
                        className="text-xs font-semibold text-eco underline underline-offset-4"
                      >
                        Cek Progres Poin Saya
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="space-y-1.5">
            <Label htmlFor="kecamatan">Lokasi Drop-Point</Label>
            <input type="hidden" name="kecamatan" value={MAIN_DROP_POINT} />
            <div
              id="kecamatan"
              className="flex min-h-11 items-center gap-2.5 rounded-lg border border-border bg-secondary/50 px-3.5 text-sm font-semibold text-foreground"
            >
              <MapPin className="size-4 text-cedar" aria-hidden="true" />
              <span>{MAIN_DROP_POINT}</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="jumlah_tonase">Estimasi Berat Kayu (Kg)</Label>
            <div
              className="flex flex-wrap gap-2"
              role="group"
              aria-label="Pilih preset berat cepat"
            >
              {WEIGHT_PRESETS_KG.map((preset) => {
                const active = Number(beratInput) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setBeratInput(String(preset))}
                    aria-pressed={active}
                    className={`relative min-h-11 rounded-lg border px-3.5 font-mono text-sm font-semibold transition-colors ${
                      active
                        ? "border-primary text-primary-foreground"
                        : "border-border bg-secondary/50 text-foreground hover:bg-secondary"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="weight-preset-pill"
                        transition={{
                          type: "spring",
                          stiffness: 420,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-md bg-primary"
                      />
                    )}
                    <span className="relative z-10">{preset} Kg</span>
                  </button>
                );
              })}
            </div>
            <Input
              id="jumlah_tonase"
              name="jumlah_tonase"
              type="number"
              step="0.1"
              min="0.1"
              value={beratInput}
              onChange={(e) => setBeratInput(e.target.value)}
              placeholder="Contoh: 2.5"
              required
              className="min-h-11 font-mono"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="foto_limbah">Foto Bukti Limbah Kayu</Label>
            <div className="rounded-xl border border-dashed border-input bg-muted/35 p-4">
              <input
                ref={fileInputRef}
                id="foto_limbah"
                name="foto_limbah"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                required
                className="sr-only"
              />

              {previewUrl ? (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <img
                    src={previewUrl}
                    alt="Pratinjau foto limbah kayu"
                    width={112}
                    height={84}
                    className="h-21 w-28 rounded-lg border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Foto siap diunggah ke penyimpanan TIMBERISE
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-11"
                    >
                      Ganti
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={clearFile}
                      aria-label="Hapus foto yang dipilih"
                      className="min-h-11 min-w-11 text-destructive"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              ) : (
                <label
                  htmlFor="foto_limbah"
                  className="flex min-h-28 flex-col items-center justify-center gap-2 text-center"
                >
                  <div className="flex size-10 items-center justify-center rounded-full bg-cedar-soft text-cedar">
                    <Upload className="size-5" aria-hidden="true" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">
                    Pilih foto bukti potongan kayu
                  </span>
                  <span className="text-xs text-muted-foreground">
                    Format JPG, PNG, WEBP, atau GIF (maks. 5 MB)
                  </span>
                </label>
              )}
            </div>
          </div>

          <Button
            type="submit"
            disabled={pending}
            className="min-h-12 w-full rounded-lg bg-cedar text-sm font-bold text-cedar-foreground hover:opacity-90"
          >
            {pending ? "Mengunggah & Mencatat..." : "Kirim Laporan Limbah"}
          </Button>
        </form>
      </section>

      {/* Right: Real-Time Calculator + Gamification + Sorting Guide */}
      <aside className="space-y-6 lg:col-span-5">
        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="flex items-center gap-2 text-cedar">
            <Scale className="size-4" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-foreground">
              Kalkulator Dampak Real-Time
            </h2>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Simulasi kontribusi otomatis untuk berat{" "}
            <strong className="font-mono">
              {numericBerat.toLocaleString("id-ID")} Kg
            </strong>
            .
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <div className="rounded-lg border border-border bg-secondary/45 p-3.5">
              <p className="text-xs font-medium text-muted-foreground">
                Poin Kontribusi (1 Kg = 1.000)
              </p>
              <p className="mt-1 text-xl font-bold text-cedar">
                <AnimatedNumber value={estimatedPoints} suffix=" Poin" />
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/45 p-3.5">
              <p className="text-xs font-medium text-muted-foreground">
                Emisi CO₂e Dicegah (1,65x)
              </p>
              <p className="mt-1 text-xl font-bold text-eco">
                <AnimatedNumber
                  value={estimatedCo2}
                  decimals={2}
                  suffix=" Kg CO₂e"
                />
              </p>
            </div>
            <div className="rounded-lg border border-border bg-secondary/45 p-3.5">
              <p className="text-xs font-medium text-muted-foreground">
                Estimasi Produk Upcycling (~0,4 Kg/unit)
              </p>
              <p className="mt-1 text-xl font-bold text-foreground">
                <AnimatedNumber value={estimatedCrafts} suffix=" Kerajinan" />
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-cedar" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-foreground">
                Level Kontributor
              </h2>
            </div>
            <span className="rounded-md bg-eco-soft px-2.5 py-1 text-xs font-bold text-eco">
              {levelNow.name}
            </span>
          </div>

          <p className="mt-2 text-xs text-muted-foreground">
            {username ? (
              <>
                Saldo akun <strong>{username}</strong>:{" "}
                <strong className="font-mono">
                  {currentPoints.toLocaleString("id-ID")} poin
                </strong>{" "}
                (
                {currentKg.toLocaleString("id-ID", {
                  maximumFractionDigits: 1,
                })}{" "}
                Kg tercatat).
              </>
            ) : (
              <>
                Masuk ke akun Anda agar saldo poin tersimpan di profil. Setoran
                tamu dicatat sebagai <strong>anonim</strong>.
              </>
            )}
          </p>

          <div className="mt-4 space-y-2">
            <div className="flex justify-between text-xs font-semibold">
              <span>Progres menuju {levelNow.nextName}</span>
              <span className="font-mono">{levelNow.progressPct}%</span>
            </div>
            <Progress
              value={levelNow.progressPct}
              aria-label="Progres level gamifikasi penyetor"
            />
            {numericBerat > 0 && (
              <p className="font-mono text-xs text-eco">
                Setelah setor ini: {projectedPoints.toLocaleString("id-ID")}{" "}
                poin ({levelProjected.name})
              </p>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <PackageOpen className="size-4 text-primary" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-foreground">
              Panduan Pilah Jenis Kayu
            </h2>
          </div>

          <div className="mt-4 space-y-4 text-xs leading-relaxed">
            <div>
              <p className="flex items-center gap-1.5 font-bold text-eco">
                <Leaf className="size-3.5" aria-hidden="true" />
                Diterima di {MAIN_DROP_POINT}
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted-foreground">
                {WOOD_SORTING_GUIDE.accepted.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-bold text-destructive">Ditolak / Tidak Layak</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-muted-foreground">
                {WOOD_SORTING_GUIDE.rejected.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
