"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Recycle, RotateCcw, Sparkles } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { AnimatedNumber, TactileButton } from "@/components/motion-primitives";
import {
  CO2_FACTOR_KG_PER_KG_WOOD,
  MAIN_DROP_POINT,
  POINTS_PER_KG_WOOD,
} from "@/lib/constants";
import { cn } from "@/lib/utils";

export interface WoodScrapPreset {
  id: string;
  label: string;
  materialNote: string;
  weightKg: number;
  points: number;
  pieceCount: number;
  tint: string;
  grain: string;
}

interface FlyingScrap {
  uid: number;
  shape: "block" | "chip" | "shaving" | "plank";
  startX: number;
  startY: number;
  peakX: number;
  peakY: number;
  endX: number;
  endY: number;
  rotateStart: number;
  rotateEnd: number;
  delay: number;
  tint: string;
  grain: string;
}

export const WOOD_PRESETS: WoodScrapPreset[] = [
  {
    id: "pinus",
    label: "Serpihan Pinus",
    materialNote: "Potongan halus bengkel maket",
    weightKg: 0.5,
    points: Math.round(0.5 * POINTS_PER_KG_WOOD),
    pieceCount: 3,
    tint: "#DF9C52",
    grain: "#9E5C1E",
  },
  {
    id: "mahoni",
    label: "Balok Mahoni",
    materialNote: "Sisa bubut & sambungan solid",
    weightKg: 1.0,
    points: Math.round(1.0 * POINTS_PER_KG_WOOD),
    pieceCount: 4,
    tint: "#B65B2F",
    grain: "#6F2D12",
  },
  {
    id: "tripleks",
    label: "Tripleks Studio",
    materialNote: "Lempeng potong laser & CNC",
    weightKg: 2.5,
    points: Math.round(2.5 * POINTS_PER_KG_WOOD),
    pieceCount: 5,
    tint: "#CFA268",
    grain: "#8A5E2E",
  },
  {
    id: "bundel",
    label: "Bundel Workshop",
    materialNote: "Campuran potongan kayu padat",
    weightKg: 5.0,
    points: Math.round(5.0 * POINTS_PER_KG_WOOD),
    pieceCount: 6,
    tint: "#9C5525",
    grain: "#5A2B0E",
  },
];

const SCRAP_SHAPES: FlyingScrap["shape"][] = ["plank", "block", "chip", "shaving"];

// Deterministic flight arcs originating from the lower tray toward the PUSH flap.
const FLIGHT_OFFSETS = [
  { startX: -120, startY: 165, peakX: -72, peakY: -36, endX: -18, endY: 16, r0: -38, r1: 215 },
  { startX: -48, startY: 175, peakX: -24, peakY: -54, endX: 4, endY: 18, r0: 24, r1: -195 },
  { startX: 42, startY: 170, peakX: 16, peakY: -46, endX: -6, endY: 15, r0: -18, r1: 245 },
  { startX: 118, startY: 162, peakX: 66, peakY: -32, endX: 20, endY: 18, r0: 42, r1: -230 },
  { startX: -84, startY: 182, peakX: -40, peakY: -62, endX: -10, endY: 14, r0: -52, r1: 185 },
  { startX: 82, startY: 180, peakX: 38, peakY: -48, endX: 14, endY: 16, r0: 30, r1: -205 },
];

const STAGGERED_PLANKS = [
  { height: 92, shade: "#B96722" },
  { height: 95, shade: "#C47027" },
  { height: 98, shade: "#CD782C" },
  { height: 93, shade: "#BF6D25" },
  { height: 97, shade: "#CA752A" },
  { height: 100, shade: "#D48032" },
  { height: 96, shade: "#C77328" },
  { height: 99, shade: "#D27D30" },
  { height: 94, shade: "#BD6A23" },
  { height: 97, shade: "#C97529" },
  { height: 99, shade: "#D17C2E" },
  { height: 95, shade: "#C16E25" },
  { height: 91, shade: "#B66420" },
];

function ScrapSvg({ shape, tint, grain }: Pick<FlyingScrap, "shape" | "tint" | "grain">) {
  if (shape === "block") {
    return (
      <svg viewBox="0 0 36 28" className="h-7 w-9 drop-shadow-sm" aria-hidden="true">
        <polygon points="4,8 22,2 33,8 15,14" fill={tint} stroke={grain} strokeWidth="1.2" />
        <polygon points="4,8 15,14 15,25 4,19" fill={grain} opacity="0.88" />
        <polygon points="15,14 33,8 33,19 15,25" fill={tint} stroke={grain} strokeWidth="1.2" />
        <line x1="19" y1="16" x2="29" y2="12" stroke={grain} strokeWidth="1" opacity="0.7" />
      </svg>
    );
  }
  if (shape === "chip") {
    return (
      <svg viewBox="0 0 32 24" className="h-6 w-8 drop-shadow-sm" aria-hidden="true">
        <polygon points="3,16 14,3 29,9 21,21" fill={tint} stroke={grain} strokeWidth="1.2" />
        <path d="M9 13 Q16 9 23 14" stroke={grain} strokeWidth="1.2" fill="none" opacity="0.75" />
      </svg>
    );
  }
  if (shape === "shaving") {
    return (
      <svg viewBox="0 0 30 22" className="h-5 w-7 drop-shadow-sm" aria-hidden="true">
        <path
          d="M4 15 C7 5, 19 3, 25 9 C22 14, 13 13, 10 18 C7 20, 3 18, 4 15 Z"
          fill={tint}
          stroke={grain}
          strokeWidth="1.2"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 42 20" className="h-5 w-10 drop-shadow-sm" aria-hidden="true">
      <rect x="2" y="4" width="38" height="12" rx="2" fill={tint} stroke={grain} strokeWidth="1.2" />
      <line x1="6" y1="8" x2="34" y2="8" stroke={grain} strokeWidth="1" opacity="0.65" />
      <line x1="9" y1="12" x2="29" y2="12" stroke={grain} strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

export interface DropTriggerEvent {
  key: number;
  weightKg: number;
  label?: string;
  pieceCount?: number;
  tint?: string;
  grain?: string;
}

interface WoodenDropPointStageProps {
  compact?: boolean;
  externalSignal?: DropTriggerEvent | null;
  onTriggerClick?: () => void;
  ariaLabel?: string;
  hintText?: string;
}

export function WoodenDropPointStage({
  compact = false,
  externalSignal = null,
  onTriggerClick,
  ariaLabel = "Klik untuk simulasi masukkan serpihan kayu ke tong Drop-Point TIMBERISE",
  hintText,
}: WoodenDropPointStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const uidRef = useRef(0);
  const flapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cleanupTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const lastHandledKeyRef = useRef<number | null>(null);

  const [scraps, setScraps] = useState<FlyingScrap[]>([]);
  const [flapOpen, setFlapOpen] = useState(false);
  const [binPulseKey, setBinPulseKey] = useState(0);
  const [feedback, setFeedback] = useState<{
    key: number;
    weightKg: number;
    points: number;
  } | null>(null);

  const launchDrop = useCallback(
    (event: DropTriggerEvent) => {
      const pieceCount = event.pieceCount ?? Math.min(6, Math.max(3, Math.round(event.weightKg) + 2));
      const tint = event.tint ?? "#CFA268";
      const grain = event.grain ?? "#8A5E2E";
      const scaleFactor = compact ? 0.72 : 1;

      const spawned: FlyingScrap[] = Array.from({ length: pieceCount }, (_, idx) => {
        uidRef.current += 1;
        const path = FLIGHT_OFFSETS[(uidRef.current + idx) % FLIGHT_OFFSETS.length];
        return {
          uid: uidRef.current,
          shape: SCRAP_SHAPES[(uidRef.current + idx) % SCRAP_SHAPES.length],
          startX: Math.round(path.startX * scaleFactor),
          startY: Math.round(path.startY * scaleFactor),
          peakX: Math.round(path.peakX * scaleFactor),
          peakY: Math.round(path.peakY * scaleFactor),
          endX: Math.round(path.endX * scaleFactor),
          endY: Math.round(path.endY * scaleFactor),
          rotateStart: path.r0,
          rotateEnd: path.r1,
          delay: prefersReducedMotion ? 0 : idx * 0.06,
          tint,
          grain,
        };
      });

      setScraps((prev) => [...prev.slice(-10), ...spawned]);
      setFeedback({
        key: event.key,
        weightKg: event.weightKg,
        points: Math.round(event.weightKg * POINTS_PER_KG_WOOD),
      });

      const openDelayMs = prefersReducedMotion ? 20 : 270;
      const openTimer = setTimeout(() => {
        setFlapOpen(true);
        setBinPulseKey((k) => k + 1);
        if (flapTimerRef.current) clearTimeout(flapTimerRef.current);
        flapTimerRef.current = setTimeout(() => {
          setFlapOpen(false);
        }, 420);
      }, openDelayMs);
      cleanupTimersRef.current.push(openTimer);

      const clearTimer = setTimeout(() => {
        const spawnedIds = new Set(spawned.map((item) => item.uid));
        setScraps((prev) => prev.filter((item) => !spawnedIds.has(item.uid)));
      }, 1150);
      cleanupTimersRef.current.push(clearTimer);
    },
    [compact, prefersReducedMotion],
  );

  useEffect(() => {
    if (!externalSignal || externalSignal.key === lastHandledKeyRef.current) return;
    lastHandledKeyRef.current = externalSignal.key;
    // Defer state synchronization slightly so React effect commits cleanly outside synchronous render pass.
    const scheduleTimer = setTimeout(() => {
      launchDrop(externalSignal);
    }, 0);
    return () => clearTimeout(scheduleTimer);
  }, [externalSignal, launchDrop]);

  useEffect(() => {
    const timers = cleanupTimersRef.current;
    return () => {
      if (flapTimerRef.current) clearTimeout(flapTimerRef.current);
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, []);

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-between overflow-hidden rounded-[22px] border border-border bg-gradient-to-b from-[#EDE5D7] via-[#E3D8C6] to-[#D4C7B2] dark:from-[#211C17] dark:via-[#1C1814] dark:to-[#16130F]",
        compact ? "px-4 pb-4 pt-4" : "px-4 pb-6 pt-8",
      )}
    >
      {/* Top location badge + live weight pill */}
      <div className="relative z-20 flex w-full flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-border/80 bg-background/90 px-3 py-1 text-xs font-semibold text-foreground backdrop-blur-sm">
          <MapPin className="h-3.5 w-3.5 text-primary" />
          {MAIN_DROP_POINT}
        </span>

        <div aria-live="polite" className="min-h-[28px]">
          <AnimatePresence mode="wait">
            {feedback ? (
              <motion.span
                key={feedback.key}
                initial={{ opacity: 0, y: 8, scale: 0.92 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.95 }}
                transition={{ duration: 0.22 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 font-mono text-xs font-bold text-secondary-foreground shadow-sm"
              >
                <Sparkles className="h-3.5 w-3.5" />
                +{feedback.weightKg.toFixed(1).replace(".", ",")} Kg masuk (+
                {feedback.points.toLocaleString("id-ID")} Poin)
              </motion.span>
            ) : null}
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Wooden Drop-Point Bin */}
      <div
        className={cn(
          "relative flex w-full flex-col items-center select-none",
          compact ? "mt-3 max-w-[270px]" : "mt-6 max-w-[410px]",
        )}
      >
        {/* Flying wood scraps layer targeting the PUSH hatch */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-x-0 z-30 flex justify-center",
            compact ? "top-[16px]" : "top-[26px]",
          )}
        >
          <AnimatePresence>
            {scraps.map((scrap) => (
              <motion.div
                key={scrap.uid}
                initial={{
                  x: prefersReducedMotion ? scrap.endX * 2 : scrap.startX,
                  y: prefersReducedMotion ? scrap.endY + 26 : scrap.startY,
                  rotate: prefersReducedMotion ? 0 : scrap.rotateStart,
                  scale: prefersReducedMotion ? 0.9 : 1.06,
                  opacity: 0,
                }}
                animate={{
                  x: prefersReducedMotion ? scrap.endX : [scrap.startX, scrap.peakX, scrap.endX],
                  y: prefersReducedMotion ? scrap.endY : [scrap.startY, scrap.peakY, scrap.endY],
                  rotate: prefersReducedMotion
                    ? 0
                    : [scrap.rotateStart, (scrap.rotateStart + scrap.rotateEnd) / 2, scrap.rotateEnd],
                  scale: prefersReducedMotion ? [0.95, 0.7] : [1.05, 0.92, 0.42],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: prefersReducedMotion ? 0.32 : 0.72,
                  delay: scrap.delay,
                  ease: [0.22, 1, 0.36, 1],
                  times: prefersReducedMotion ? [0, 0.4, 0.7, 1] : [0, 0.14, 0.78, 1],
                }}
                className="absolute will-change-transform"
              >
                <ScrapSvg shape={scrap.shape} tint={scrap.tint} grain={scrap.grain} />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <motion.button
          type="button"
          onClick={onTriggerClick}
          aria-label={ariaLabel}
          animate={
            !prefersReducedMotion && binPulseKey > 0
              ? { scale: [1, 1.015, 0.992, 1], y: [0, -2, 1, 0] }
              : undefined
          }
          transition={{ duration: 0.32, ease: "easeOut" }}
          className="group relative flex w-full cursor-pointer items-end justify-center pt-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
        >
          <div
            className={cn(
              "relative flex w-full items-end",
              compact ? "max-w-[236px]" : "max-w-[340px]",
            )}
          >
            {/* Front Slatted Wooden Body */}
            <div className="relative z-10 w-[83%]">
              <div
                className={cn(
                  "relative flex items-end overflow-hidden rounded-t-[2px] border border-[#8E4816]/70 shadow-[0_18px_32px_-16px_rgba(32,18,8,0.45)]",
                  compact ? "h-[168px]" : "h-[230px] sm:h-[252px]",
                )}
              >
                <div className="flex h-full w-full items-end bg-transparent">
                  {STAGGERED_PLANKS.map((plank, index) => (
                    <div
                      key={index}
                      style={{
                        height: `${plank.height}%`,
                        background: `linear-gradient(180deg, ${plank.shade} 0%, #B86522 55%, #9B4E17 100%)`,
                      }}
                      className="relative flex-1 border-r border-[#894514]/55 last:border-r-0"
                    >
                      <div
                        aria-hidden="true"
                        className="h-full w-full opacity-25"
                        style={{
                          backgroundImage:
                            "repeating-linear-gradient(180deg, transparent 0px, transparent 16px, rgba(84,38,10,0.35) 16px, rgba(84,38,10,0.35) 17px)",
                        }}
                      />
                    </div>
                  ))}
                </div>

                {/* Recessed Stone-Grey PUSH Hatch & Dark Receiving Cavity */}
                <div
                  className={cn(
                    "absolute inset-x-[9%] top-[14%] z-20 overflow-hidden rounded-[3px] border border-[#6E401A] bg-[#241B14] shadow-inner",
                    compact ? "h-[28px]" : "h-[38px]",
                  )}
                >
                  <motion.div
                    aria-hidden="true"
                    animate={{ opacity: flapOpen ? 1 : 0.35 }}
                    transition={{ duration: 0.2 }}
                    className="absolute inset-0 bg-gradient-to-b from-[#130D08] to-[#2B1F16]"
                  />

                  <motion.div
                    animate={
                      flapOpen
                        ? prefersReducedMotion
                          ? { opacity: 0.65 }
                          : { y: compact ? -7 : -10, scaleY: 0.42, opacity: 0.85 }
                        : { y: 0, scaleY: 1, opacity: 1 }
                    }
                    transition={{
                      type: "spring",
                      stiffness: 360,
                      damping: 22,
                    }}
                    style={{ transformOrigin: "top center" }}
                    className="relative z-10 flex h-full w-full items-center justify-center border-b-2 border-[#8B8983] bg-gradient-to-b from-[#CECCC5] via-[#B8B6AF] to-[#9F9D97] shadow-md"
                  >
                    <span
                      className={cn(
                        "rounded-[2px] border border-[#7E7B74]/60 bg-[#D7D5CE] font-mono font-extrabold tracking-[0.2em] text-[#2F2C27] shadow-sm",
                        compact ? "px-2 py-0 text-[9px]" : "px-2.5 py-0.5 text-[11px]",
                      )}
                    >
                      PUSH
                    </span>
                  </motion.div>
                </div>

                {/* Front TIMBERISE Emblem & Wordmark */}
                <div className="pointer-events-none absolute inset-x-0 bottom-[13%] z-20 flex flex-col items-center justify-center px-2 text-center">
                  <BrandMark
                    forceLightColors
                    className={cn(
                      "drop-shadow-[0_1px_0_rgba(255,214,170,0.22)]",
                      compact ? "h-10 w-11" : "h-14 w-16 sm:h-16 sm:w-20",
                    )}
                  />
                  <BrandWordmark
                    forceLightColors
                    className={cn(
                      "mt-0.5 tracking-[0.06em]",
                      compact ? "text-xs" : "text-base sm:text-lg",
                    )}
                  />
                  {!compact ? (
                    <span className="font-mono text-[8px] font-bold tracking-[0.24em] text-[#2E3F16]">
                      FROM WASTE TO BLESSING
                    </span>
                  ) : null}
                </div>
              </div>

              <div className="h-2.5 w-full rounded-b-[2px] border-x border-b border-[#8C8982] bg-[#C8C5BE]" />
            </div>

            {/* Sloped Wood Wall Side Perspective */}
            <div
              aria-hidden="true"
              className={cn(
                "relative -ml-[1px] w-[17%] origin-bottom-left",
                compact ? "h-[142px]" : "h-[196px] sm:h-[214px]",
              )}
              style={{
                clipPath: "polygon(0 0, 100% 24%, 100% 100%, 0 100%)",
                background: "linear-gradient(155deg, #D98B3E 0%, #BE6D26 60%, #9E521A 100%)",
              }}
            >
              <div
                className="h-full w-full opacity-35"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, transparent 0px, transparent 8px, rgba(94,42,10,0.45) 8px, rgba(94,42,10,0.45) 9px)",
                }}
              />
            </div>
          </div>
        </motion.button>

        <div
          aria-hidden="true"
          className="mt-1 h-2.5 w-[82%] rounded-full bg-[#3A2818]/20 blur-[3px] dark:bg-black/45"
        />
        <p className="mt-2.5 text-center text-xs font-medium text-muted-foreground">
          {hintText ?? (
            <>
              Klik tong kayu untuk simulasi masukkan serpihan ke slot{" "}
              <span className="font-mono font-bold text-foreground">PUSH</span>.
            </>
          )}
        </p>
      </div>
    </div>
  );
}

export function DropPointBinShowcase() {
  const stageRef = useRef<HTMLDivElement>(null);
  const inView = useInView(stageRef, { once: true, amount: 0.35 });
  const keyCounterRef = useRef(0);
  const hasAutoDemoedRef = useRef(false);

  const [selectedPresetId, setSelectedPresetId] = useState<string>("tripleks");
  const [dropSignal, setDropSignal] = useState<DropTriggerEvent | null>(null);
  const [totalDroppedKg, setTotalDroppedKg] = useState(0);
  const [totalDropsCount, setTotalDropsCount] = useState(0);

  const activePreset = WOOD_PRESETS.find((item) => item.id === selectedPresetId) ?? WOOD_PRESETS[0];

  const triggerDrop = useCallback((preset: WoodScrapPreset) => {
    keyCounterRef.current += 1;
    setSelectedPresetId(preset.id);
    setTotalDroppedKg((prev) => Number((prev + preset.weightKg).toFixed(2)));
    setTotalDropsCount((prev) => prev + 1);
    setDropSignal({
      key: keyCounterRef.current,
      weightKg: preset.weightKg,
      label: preset.label,
      pieceCount: preset.pieceCount,
      tint: preset.tint,
      grain: preset.grain,
    });
  }, []);

  // Trigger a single introductory wood-drop once when scrolled into view.
  useEffect(() => {
    if (!inView || hasAutoDemoedRef.current) return;
    hasAutoDemoedRef.current = true;
    const introTimer = setTimeout(() => {
      triggerDrop(WOOD_PRESETS[2]);
    }, 320);
    return () => clearTimeout(introTimer);
  }, [inView, triggerDrop]);

  const handleReset = () => {
    setTotalDroppedKg(0);
    setTotalDropsCount(0);
    setDropSignal(null);
  };

  const estimatedPoints = Math.round(totalDroppedKg * POINTS_PER_KG_WOOD);
  const estimatedCo2Kg = Number((totalDroppedKg * CO2_FACTOR_KG_PER_KG_WOOD).toFixed(2));

  return (
    <section
      aria-labelledby="drop-point-interactive-title"
      className="border-b border-border bg-card/40 py-12 sm:py-16"
    >
      <div className="studio-shell">
        <div
          ref={stageRef}
          className="grid gap-8 rounded-[28px] border border-border bg-card p-5 shadow-sm sm:p-8 lg:grid-cols-12 lg:items-center lg:gap-10 lg:p-10"
        >
          {/* Left: Wooden Drop-Point Bin Stage */}
          <div className="lg:col-span-6">
            <WoodenDropPointStage
              externalSignal={dropSignal}
              onTriggerClick={() => triggerDrop(activePreset)}
              ariaLabel={`Masukkan ${activePreset.label} (${activePreset.weightKg} Kg) ke dalam tong Drop-Point TIMBERISE`}
              hintText="Klik tong kayu atau pilih jenis serpihan di samping untuk memasukkan ke slot PUSH."
            />
          </div>

          {/* Right: Interactive Preset Selector & Live Impact */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-6">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 font-mono text-xs font-semibold text-primary">
                <Recycle className="h-3.5 w-3.5" />
                SIMULASI DROP-POINT INTERAKTIF
              </span>
              <h2
                id="drop-point-interactive-title"
                className="font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Coba masukkan serpihan kayu ke tong Drop-Point kampus.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Pilih jenis sisa kayu studio di bawah ini atau klik langsung tong kayu di samping
                untuk melihat setiap kilogram limbah masuk lewat pintu{" "}
                <strong className="font-mono text-foreground">PUSH</strong> dan berubah menjadi poin.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {WOOD_PRESETS.map((preset) => {
                const isSelected = preset.id === activePreset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => triggerDrop(preset)}
                    className={cn(
                      "flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-background/70 text-foreground hover:border-primary/50 hover:bg-muted/60",
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-7 w-7 shrink-0 rounded-lg border border-black/15 shadow-inner"
                        style={{
                          background: `linear-gradient(135deg, ${preset.tint}, ${preset.grain})`,
                        }}
                      />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {preset.label}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          {preset.materialNote}
                        </div>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-border bg-card px-2.5 py-1 font-mono text-xs font-bold text-primary">
                      +{preset.weightKg.toFixed(1).replace(".", ",")} Kg
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-3 gap-3 rounded-2xl border border-border bg-background/75 p-4">
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Masuk Tong
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-foreground sm:text-xl">
                  <AnimatedNumber value={totalDroppedKg} decimals={1} /> Kg
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  Estimasi Poin
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-primary sm:text-xl">
                  +<AnimatedNumber value={estimatedPoints} decimals={0} />
                </div>
              </div>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                  CO₂e Dicegah
                </div>
                <div className="mt-1 font-mono text-lg font-bold text-eco sm:text-xl">
                  <AnimatedNumber value={estimatedCo2Kg} decimals={2} /> Kg
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <TactileButton
                onClick={() => triggerDrop(activePreset)}
                className="btn-terracotta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold shadow-sm"
              >
                <Sparkles className="h-4 w-4" />
                Masukkan {activePreset.label}
              </TactileButton>

              <Link
                href="/setor"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                Catat Setoran Asli
                <ArrowRight className="h-4 w-4" />
              </Link>

              {totalDropsCount > 0 ? (
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Reset penghitung simulasi Drop-Point"
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset ({totalDropsCount}x)
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
