"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";

export function FooterClient() {
  const pathname = usePathname();
  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/mitra") ||
    pathname.startsWith("/dompet")
  ) {
    return null;
  }

  return (
    <footer className="border-t border-border bg-card pb-24 md:pb-0">
      <div className="studio-shell flex flex-col gap-6 py-10 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-md space-y-2.5">
          <div className="flex items-center gap-2.5">
            <BrandMark className="size-7 shrink-0" />
            <BrandWordmark className="text-base tracking-tight" />
            <span className="text-xs font-semibold text-muted-foreground">
              UPJ
            </span>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Sistem pencatatan limbah potongan kayu bengkel Universitas
            Pembangunan Jaya dan katalog kerajinan upcycling mitra lokal.
          </p>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
          <nav
            aria-label="Navigasi footer"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
            >
              Beranda
            </Link>
            <Link
              href="/marketplace"
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
            >
              Katalog
            </Link>
            <Link
              href="/setor"
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
            >
              Setor Kayu
            </Link>
            <Link
              href="/pesanan-saya"
              className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
            >
              Pesanan
            </Link>
          </nav>

          <Link
            href="/setor"
            className="btn-terracotta inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold transition-all"
          >
            Laporkan Sisa Kayu
          </Link>
        </div>
      </div>
    </footer>
  );
}
