import * as React from "react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <BrandMark className="size-5 shrink-0 text-cedar" />
          <span>
            <strong className="font-display font-bold text-foreground">
              TIMBERISE
            </strong>
            , Studio Daur Ulang Kayu &amp; Marketplace Upcycling UPJ (2026)
          </span>
        </div>

        <nav
          aria-label="Navigasi footer"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            Dashboard
          </Link>
          <Link
            href="/marketplace"
            className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            Marketplace
          </Link>
          <Link
            href="/setor"
            className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            Setor Sampah
          </Link>
          <Link
            href="/pesanan-saya"
            className="inline-flex min-h-11 items-center text-muted-foreground transition-colors hover:text-foreground"
          >
            Pesanan Saya
          </Link>
        </nav>
      </div>
    </footer>
  );
}
