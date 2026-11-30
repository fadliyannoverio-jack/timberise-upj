import * as React from "react";
import { cn } from "@/lib/utils";

export function BrandMark({
  className = "size-7",
  forceLightColors = false,
}: {
  className?: string;
  forceLightColors?: boolean;
}) {
  const oliveDarkFill = forceLightColors
    ? "fill-[#3B4B23]"
    : "fill-[#3B4B23] dark:fill-[#88A74C]";
  const oliveDarkStroke = forceLightColors
    ? "stroke-[#3B4B23]"
    : "stroke-[#3B4B23] dark:stroke-[#88A74C]";
  const leafLightFill = forceLightColors
    ? "fill-[#5A7032]"
    : "fill-[#5A7032] dark:fill-[#A1BF60]";
  const woodFill = forceLightColors
    ? "fill-[#9C5F2C]"
    : "fill-[#9C5F2C] dark:fill-[#C58145]";

  return (
    <svg
      viewBox="0 0 120 112"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Left semicircular recycle arrow pointing upward */}
      <path
        d="M42 87 C18 81, 14 50, 31 31"
        strokeWidth="9"
        strokeLinecap="round"
        className={oliveDarkStroke}
      />
      <polygon points="21,30 39,22 38,41" className={oliveDarkFill} />

      {/* Right semicircular recycle arrow pointing downward */}
      <path
        d="M80 29 C99 42, 102 72, 79 86"
        strokeWidth="9"
        strokeLinecap="round"
        className={oliveDarkStroke}
      />
      <polygon points="78,70 83,90 97,76" className={oliveDarkFill} />

      {/* Left moss-green leaf & vertical olive stem */}
      <path
        d="M54 27 C42 15, 25 14, 19 20 C27 29, 41 33, 45 36 L45 84 C45 92, 50 96, 56 97 L56 32 C56 29, 55 28, 54 27 Z"
        className={leafLightFill}
      />
      <path
        d="M46 31 C49 30, 53 31, 56 34 L56 97 C49 96, 46 91, 46 83 Z"
        className={oliveDarkFill}
      />

      {/* Right cedar wood trunk slice with slanted top under right leaf */}
      <path
        d="M60 44 C64 41, 71 37, 77 35 L77 88 C77 95, 69 98, 60 97 Z"
        className={woodFill}
      />
      {/* Organic woodgrain wave highlights */}
      <path
        d="M64 42 C66 54, 62 67, 65 81 C66 87, 64 92, 64 96"
        stroke="#E4C6A3"
        strokeWidth="2.1"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M70 38 C73 51, 67 65, 71 80 C73 87, 70 92, 70 96"
        stroke="#E4C6A3"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.78"
      />
      <path
        d="M75 36 C77 48, 73 61, 76 74"
        stroke="#E4C6A3"
        strokeWidth="1.6"
        strokeLinecap="round"
        opacity="0.65"
      />

      {/* Right arching deep-olive canopy leaf */}
      <path
        d="M59 42 C58 29, 68 18, 93 14 C89 27, 79 34, 63 39 C61 40, 60 41, 59 42 Z"
        className={oliveDarkFill}
      />
    </svg>
  );
}

export function BrandWordmark({
  className,
  forceLightColors = false,
}: {
  className?: string;
  forceLightColors?: boolean;
}) {
  const oliveText = forceLightColors
    ? "text-[#2E3C19]"
    : "text-[#3B4B23] dark:text-[#D9E5C1]";
  const woodStem = forceLightColors
    ? "bg-[#8D5222]"
    : "bg-[#9C5F2C] dark:bg-[#CA8447]";
  const leafDot = forceLightColors
    ? "fill-[#4C6228]"
    : "fill-[#5A7032] dark:fill-[#9BBC5A]";

  return (
    <span
      className={cn(
        "inline-flex items-baseline font-display font-black tracking-[0.04em] select-none",
        oliveText,
        className,
      )}
    >
      <span>TIMBER</span>
      <span className="relative mx-[0.03em] inline-flex flex-col items-center">
        <svg
          viewBox="0 0 18 14"
          className="mb-[0.04em] h-[0.42em] w-[0.52em]"
          aria-hidden="true"
        >
          <path
            d="M3 12 C2 5, 8 1, 16 2 C15 9, 10 13, 3 12 Z"
            className={leafDot}
          />
        </svg>
        <span
          aria-hidden="true"
          className={cn("inline-block h-[0.68em] w-[0.24em] rounded-[1.5px]", woodStem)}
        />
        <span className="sr-only">I</span>
      </span>
      <span>SE</span>
    </span>
  );
}
