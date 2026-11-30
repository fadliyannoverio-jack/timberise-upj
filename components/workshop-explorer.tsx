"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion, type Variants } from "motion/react";
import {
  BookOpen,
  Camera,
  CheckCircle2,
  ChevronRight,
  Hammer,
  Layers,
  Scale,
  ShieldAlert,
  ShoppingBag,
  Sparkles,
  Tag,
} from "lucide-react";
import {
  ACADEMIC_CITATIONS,
  MAIN_DROP_POINT,
  WOOD_WASTE_IMPACTS,
} from "@/lib/constants";

const CRAFT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const SPRING_SNAPPY = { type: "spring" as const, stiffness: 420, damping: 30 };

const PANEL_SLIDE_VARIANTS: Variants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? 32 : -32,
    y: 6,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.32,
      ease: CRAFT_EASE,
      when: "beforeChildren",
      staggerChildren: 0.055,
    },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction >= 0 ? -28 : 28,
    y: -4,
    scale: 0.985,
    transition: {
      duration: 0.2,
      ease: CRAFT_EASE,
    },
  }),
};

const CHILD_REVEAL_VARIANTS: Variants = {
  enter: {
    opacity: 0,
    y: 12,
  },
  center: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: CRAFT_EASE,
    },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.14 },
  },
};

const WORKSHOP_STAGES = [
  {
    code: "01",
    label: "Pemilahan Bengkel",
    heading: "Pisahkan kayu solid dari limbah residu dan kimia",
    summary:
      "Potongan jati belanda, pinus, mahoni, maupun multipleks bersih dipisahkan di meja kerja sebelum tercampur paku berkarat, cat minyak basah, atau sampah basah.",
    evidence:
      "Kajian Sung (2015) mencatat metode upcycling menghemat energi pemrosesan hingga 80% dibanding memproses bahan mentah baru.",
    outcome:
      "Berbeda dengan pembuangan ke TPA atau pembakaran terbuka yang melepaskan asap PM₂.₅ pemicu ISPA.",
  },
  {
    code: "02",
    label: "Penimbangan & Foto",
    heading: "Catat berat material dan foto bukti di Drop-Point Utama UPJ",
    summary:
      "Mahasiswa menimbang perkiraan berat dalam kilogram lalu mengunggah foto potongan kayu lewat formulir setor. Setiap 1 Kg tercatat menyumbang 1.000 poin kontribusi.",
    evidence:
      "Pencatatan terpusat mencegah tumpukan lembap di sudut studio yang berisiko menjadi sarang rayap dan spora jamur.",
    outcome:
      "Data volume langsung memperbarui grafik pantauan Drop-Point Utama UPJ secara transparan.",
  },
  {
    code: "03",
    label: "Pengolahan Mitra",
    heading: "Mitra pengrajin mengambil stok layak pakai sesuai dimensi",
    summary:
      "Pengelola UPJ menyalurkan stok kayu ke mitra bengkel lokal seperti Tokokayu untuk dipotong ulang, dihaluskan, dan dirakit menjadi aksesori meja atau furnitur ringkas.",
    evidence:
      "Penyaluran terjadwal menjaga kadar air kayu tetap stabil sehingga tidak cepat lapuk menunggu pengolahan.",
    outcome:
      "Nilai material yang sebelumnya berakhir sebagai residu kini berlanjut menjadi aset ekonomi kampus.",
  },
  {
    code: "04",
    label: "Katalog Sirkular",
    heading: "Hasil karya tersedia di Marketplace dengan voucher mahasiswa",
    summary:
      "Produk siap guna dipublikasikan lengkap dengan transparansi penjual (Karya Mitra atau Kurasi UPJ) serta dukungan voucher potongan harga saat checkout.",
    evidence:
      "Setiap kilogram kayu yang dialihkan ke jalur upcycling mencegah pelepasan sekitar 1,65 Kg CO₂e emisi.",
    outcome:
      "Pembeli ikut membiayai perputaran material bersih antara bengkel kampus dan bengkel mitra.",
  },
] as const;

function StageDiorama({ code }: { code: string }) {
  if (code === "01") {
    return (
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3"
      >
        <div className="flex items-center gap-2.5">
          <motion.div
            initial={{ x: -16, rotate: -10, opacity: 0 }}
            animate={{ x: 0, rotate: -3, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.08 }}
            className="h-7 w-11 rounded-md border border-[#8E5322] bg-gradient-to-br from-[#DFA15A] to-[#B96A27] shadow-xs"
          />
          <motion.div
            initial={{ x: -10, rotate: 8, opacity: 0 }}
            animate={{ x: 0, rotate: 2, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.14 }}
            className="h-6 w-9 rounded-md border border-[#723815] bg-gradient-to-br from-[#C47A3C] to-[#984D1D] shadow-xs"
          />
        </div>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.25, delay: 0.2 }}
          className="inline-flex items-center gap-1.5 rounded-full bg-eco-soft px-3 py-1 font-mono text-xs font-bold text-eco"
        >
          <CheckCircle2 className="size-3.5" />
          Kayu Bersih Terpilih
        </motion.div>
      </div>
    );
  }

  if (code === "02") {
    return (
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3"
      >
        <div className="flex items-center gap-3">
          <motion.div
            initial={{ scale: 0.82, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 360, damping: 22, delay: 0.08 }}
            className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-[var(--terracotta)] shadow-xs"
          >
            <Scale className="size-4" />
          </motion.div>
          <div>
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, delay: 0.14 }}
              className="font-mono text-sm font-extrabold text-foreground"
            >
              2,5 Kg Tercatat
            </motion.div>
            <div className="text-[11px] text-muted-foreground">+2.500 poin kontribusi</div>
          </div>
        </div>
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.24, delay: 0.2 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-mono text-xs font-semibold text-foreground"
        >
          <Camera className="size-3.5 text-primary" />
          Bukti Foto Siap
        </motion.div>
      </div>
    );
  }

  if (code === "03") {
    return (
      <div
        aria-hidden="true"
        className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3"
      >
        <div className="flex items-center gap-2.5">
          <motion.div
            initial={{ x: -12, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.08 }}
            className="h-7 w-7 rounded-lg border border-[#8E5322] bg-[#D99145]"
          />
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.14 }}
            className="font-mono text-xs font-bold text-muted-foreground"
          >
            +
          </motion.div>
          <motion.div
            initial={{ x: 12, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ type: "spring", stiffness: 320, damping: 22, delay: 0.16 }}
            className="flex h-7 w-12 items-center justify-center rounded-lg border border-border bg-card shadow-xs"
          >
            <Hammer className="size-3.5 text-primary" />
          </motion.div>
        </div>
        <motion.div
          initial={{ x: 8, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.24, delay: 0.2 }}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-mono text-xs font-bold text-primary"
        >
          <Sparkles className="size-3.5" />
          Dirakit Bengkel Mitra
        </motion.div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-between gap-3 rounded-2xl border border-border/80 bg-secondary/45 px-4 py-3"
    >
      <div className="flex items-center gap-3">
        <motion.div
          initial={{ y: 8, scale: 0.85, opacity: 0 }}
          animate={{ y: 0, scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 22, delay: 0.08 }}
          className="flex size-9 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-xs"
        >
          <ShoppingBag className="size-4" />
        </motion.div>
        <div>
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, delay: 0.14 }}
            className="text-xs font-bold text-foreground"
          >
            Siap Kurasi Marketplace
          </motion.div>
          <div className="text-[11px] text-muted-foreground">Voucher mahasiswa aktif</div>
        </div>
      </div>
      <motion.div
        initial={{ scale: 0.85, rotate: -4, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 360, damping: 20, delay: 0.2 }}
        className="inline-flex items-center gap-1.5 rounded-full bg-eco-soft px-3 py-1 font-mono text-xs font-bold text-eco"
      >
        <Tag className="size-3.5" />
        -1,65 Kg CO₂e / Kg
      </motion.div>
    </div>
  );
}

export function WorkshopExplorer() {
  const [viewMode, setViewMode] = React.useState<"siklus" | "risiko">("siklus");
  const [{ index: stageIndex, direction: stageDirection }, setStageState] = React.useState({
    index: 0,
    direction: 1,
  });
  const [{ code: impactCode, direction: impactDirection }, setImpactState] = React.useState<{
    code: string;
    direction: number;
  }>({
    code: WOOD_WASTE_IMPACTS[0].code,
    direction: 1,
  });

  const activeStage = WORKSHOP_STAGES[stageIndex] ?? WORKSHOP_STAGES[0];
  const activeImpact =
    WOOD_WASTE_IMPACTS.find((item) => item.code === impactCode) ??
    WOOD_WASTE_IMPACTS[0];

  const handleSelectStage = (nextIndex: number) => {
    setStageState((prev) => ({
      index: nextIndex,
      direction: nextIndex >= prev.index ? 1 : -1,
    }));
  };

  const handleSelectImpact = (nextCode: string) => {
    setImpactState((prev) => ({
      code: nextCode,
      direction: Number(nextCode) >= Number(prev.code) ? 1 : -1,
    }));
  };

  return (
    <div className="space-y-8">
      <div className="grid gap-5 border-b border-border pb-6 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <h2 className="font-display text-[clamp(1.5rem,2.5vw,2.35rem)] font-extrabold tracking-tight text-foreground">
            Bagaimana sisa potongan kayu diproses dan apa risikonya jika
            dibiarkan menumpuk
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Beralih antara alur operasional di {MAIN_DROP_POINT} dan daftar
            enam dampak ekologis dari tumpukan residu kayu bengkel.
          </p>
        </div>

        <div className="lg:col-span-5 lg:flex lg:justify-end">
          <div
            role="tablist"
            aria-label="Mode eksplorasi studio kayu"
            className="grid w-full grid-cols-2 rounded-xl border border-border bg-secondary/70 p-1 sm:inline-flex sm:w-auto"
          >
            {(
              [
                { key: "siklus", label: "Alur Pengolahan", icon: Layers },
                { key: "risiko", label: "Enam Risiko Limbah", icon: ShieldAlert },
              ] as const
            ).map((mode) => {
              const active = viewMode === mode.key;
              return (
                <button
                  key={mode.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(mode.key)}
                  className={`relative inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors ${
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="workshop-mode-tab"
                      transition={SPRING_SNAPPY}
                      className="absolute inset-0 rounded-lg bg-primary"
                    />
                  )}
                  <mode.icon className="relative z-10 size-4 shrink-0" aria-hidden="true" />
                  <span className="relative z-10 truncate">{mode.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {viewMode === "siklus" ? (
          <motion.div
            key="panel-siklus"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: CRAFT_EASE }}
            className="grid gap-6 lg:grid-cols-12"
          >
            {/* 4-Stage Rail with gliding active highlight */}
            <div
              role="tablist"
              aria-label="Tahap alur kayu UPJ"
              className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1"
            >
              {WORKSHOP_STAGES.map((stage, idx) => {
                const selected = stageIndex === idx;
                return (
                  <motion.button
                    key={stage.code}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    whileHover={{ x: selected ? 0 : 4 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    onClick={() => handleSelectStage(idx)}
                    className={`relative flex min-h-16 items-center justify-between gap-3 overflow-hidden rounded-2xl border p-4 text-left transition-colors ${
                      selected
                        ? "border-primary bg-card shadow-sm"
                        : "border-border bg-card/55 hover:bg-card"
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="stage-rail-bg"
                        transition={SPRING_SNAPPY}
                        className="pointer-events-none absolute inset-0 bg-primary/[0.04]"
                      />
                    )}
                    {selected && (
                      <motion.span
                        layoutId="stage-rail-accent"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-y-3 left-0 w-1 rounded-r-full bg-[var(--terracotta)]"
                      />
                    )}
                    <div className="relative z-10 flex items-baseline gap-3.5 pl-1.5">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          selected
                            ? "text-[var(--terracotta)]"
                            : "text-muted-foreground"
                        }`}
                      >
                        {stage.code}
                      </span>
                      <div>
                        <p className="font-display text-base font-bold text-foreground">
                          {stage.label}
                        </p>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {stage.heading}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`relative z-10 size-4 shrink-0 transition-transform ${
                        selected
                          ? "translate-x-1 text-[var(--terracotta)]"
                          : "text-muted-foreground"
                      }`}
                      aria-hidden="true"
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Active Stage Spec Sheet with Directional Slide & Stagger */}
            <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-7">
              {/* Top Animated Progress Strip */}
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-border/60"
              >
                <motion.div
                  animate={{ width: `${((stageIndex + 1) / WORKSHOP_STAGES.length) * 100}%` }}
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                  className="h-full bg-[var(--terracotta)]"
                />
              </div>

              <AnimatePresence mode="wait" custom={stageDirection}>
                <motion.div
                  key={activeStage.code}
                  custom={stageDirection}
                  variants={PANEL_SLIDE_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="flex h-full flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    <motion.div
                      variants={CHILD_REVEAL_VARIANTS}
                      className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5"
                    >
                      <span className="font-mono text-xs font-semibold text-[var(--terracotta)]">
                        Tahap {activeStage.code} dari 04
                      </span>
                      <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                        {activeStage.label}
                      </span>
                    </motion.div>

                    <motion.div variants={CHILD_REVEAL_VARIANTS}>
                      <StageDiorama code={activeStage.code} />
                    </motion.div>

                    <motion.h3
                      variants={CHILD_REVEAL_VARIANTS}
                      className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                    >
                      {activeStage.heading}
                    </motion.h3>

                    <motion.p
                      variants={CHILD_REVEAL_VARIANTS}
                      className="text-sm leading-relaxed text-muted-foreground sm:text-base"
                    >
                      {activeStage.summary}
                    </motion.p>
                  </div>

                  <motion.div
                    variants={CHILD_REVEAL_VARIANTS}
                    className="grid gap-3 pt-1 sm:grid-cols-2"
                  >
                    <div className="rounded-xl border border-eco/25 bg-eco-soft p-4">
                      <p className="text-xs font-bold text-eco">
                        Landasan Kajian
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-foreground">
                        {activeStage.evidence}
                      </p>
                    </div>
                    <div className="rounded-xl border border-border bg-secondary/50 p-4">
                      <p className="text-xs font-bold text-foreground">
                        Perubahan Nyata
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                        {activeStage.outcome}
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="panel-risiko"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: CRAFT_EASE }}
            className="grid gap-6 lg:grid-cols-12"
          >
            <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-card p-6 sm:p-8 lg:col-span-6">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-1 bg-border/60"
              >
                <motion.div
                  animate={{
                    width: `${(Number(activeImpact.code) / WOOD_WASTE_IMPACTS.length) * 100}%`,
                  }}
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                  className="h-full bg-[var(--terracotta)]"
                />
              </div>

              <AnimatePresence mode="wait" custom={impactDirection}>
                <motion.div
                  key={activeImpact.code}
                  custom={impactDirection}
                  variants={PANEL_SLIDE_VARIANTS}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="flex flex-1 flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <motion.div
                      variants={CHILD_REVEAL_VARIANTS}
                      className="flex items-center justify-between border-b border-border pb-3"
                    >
                      <span className="font-mono text-xs font-semibold text-[var(--terracotta)]">
                        Dampak {activeImpact.code} / 06
                      </span>
                      <span className="rounded-md bg-secondary px-2.5 py-1 text-xs font-semibold text-foreground">
                        {activeImpact.tag}
                      </span>
                    </motion.div>

                    <motion.h3
                      variants={CHILD_REVEAL_VARIANTS}
                      className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                    >
                      {activeImpact.title}
                    </motion.h3>

                    <motion.p
                      variants={CHILD_REVEAL_VARIANTS}
                      className="text-sm leading-relaxed text-muted-foreground sm:text-base"
                    >
                      {activeImpact.summary}
                    </motion.p>
                  </div>

                  <motion.div variants={CHILD_REVEAL_VARIANTS} className="space-y-4">
                    <div className="rounded-xl border border-eco/25 bg-eco-soft p-4">
                      <p className="text-xs font-bold text-eco">
                        Penanganan di {MAIN_DROP_POINT}
                      </p>
                      <p className="mt-1 text-sm font-medium text-foreground">
                        {activeImpact.actionNote}
                      </p>
                    </div>

                    <div className="flex items-start gap-2.5 border-t border-border pt-4 text-xs text-muted-foreground">
                      <BookOpen
                        className="mt-0.5 size-4 shrink-0 text-foreground"
                        aria-hidden="true"
                      />
                      <span>
                        Rujukan:{" "}
                        <strong className="text-foreground">
                          {
                            ACADEMIC_CITATIONS[
                              Number(activeImpact.code) % ACADEMIC_CITATIONS.length
                            ].source
                          }
                        </strong>
                        :{" "}
                        &ldquo;
                        {
                          ACADEMIC_CITATIONS[
                            Number(activeImpact.code) % ACADEMIC_CITATIONS.length
                          ].quote
                        }
                        &rdquo;
                      </span>
                    </div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div
              role="tablist"
              aria-label="Pilih enam risiko limbah kayu"
              className="divide-y divide-border rounded-2xl border border-border bg-card px-3 py-2 lg:col-span-6"
            >
              {WOOD_WASTE_IMPACTS.map((impact) => {
                const isActive = impact.code === impactCode;
                return (
                  <motion.button
                    key={impact.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    whileHover={{ x: isActive ? 0 : 4 }}
                    whileTap={{ scale: 0.99 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    onClick={() => handleSelectImpact(impact.code)}
                    className="relative flex min-h-14 w-full items-center justify-between gap-4 rounded-xl px-3 py-3 text-left transition-colors hover:bg-secondary/50"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="impact-rail-accent"
                        transition={SPRING_SNAPPY}
                        className="absolute inset-y-2.5 left-0 w-1 rounded-full bg-[var(--terracotta)]"
                      />
                    )}
                    <div className="flex items-baseline gap-3.5 pl-2">
                      <span
                        className={`font-mono text-xs font-semibold ${
                          isActive
                            ? "text-[var(--terracotta)]"
                            : "text-muted-foreground"
                        }`}
                      >
                        {impact.code}
                      </span>
                      <span
                        className={`text-sm font-bold sm:text-base ${
                          isActive ? "text-foreground" : "text-foreground/80"
                        }`}
                      >
                        {impact.title}
                      </span>
                    </div>
                    <span className="hidden shrink-0 text-xs font-medium text-muted-foreground sm:inline">
                      {impact.tag}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">
          Punya sisa potongan kering dari praktikum studio hari ini?
        </p>
        <Link
          href="/setor"
          className="btn-terracotta inline-flex min-h-11 w-full items-center justify-center rounded-xl px-5 text-sm font-bold transition-all sm:w-auto"
        >
          Catat Setoran ke Drop-Point
        </Link>
      </div>
    </div>
  );
}
