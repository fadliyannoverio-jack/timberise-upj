"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { ScrollProgressBar } from "@/components/motion-primitives";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logoutAction } from "@/app/actions/auth";
import type { UserRole } from "@/drizzle/schema";

interface NavbarClientProps {
  user: {
    username: string;
    role: UserRole;
  } | null;
  cartCount: number;
}

const NAV_LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/marketplace", label: "Marketplace" },
  { href: "/setor", label: "Setor Sampah" },
] as const;

export function NavbarClient({ user, cartCount }: NavbarClientProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isWorkspaceRoute =
    pathname.startsWith("/admin") || pathname.startsWith("/mitra");

  if (isWorkspaceRoute) {
    return null;
  }

  const roleAction =
    user?.role === "admin"
      ? { href: "/admin", label: "Panel Admin", icon: ShieldCheck }
      : user?.role === "mitra"
        ? { href: "/mitra", label: "Toko Mitra", icon: Store }
        : user
          ? { href: "/pesanan-saya", label: "Pesanan Saya", icon: Package }
          : null;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-sm">
      <nav
        aria-label="Navigasi utama"
        className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6"
      >
        <Link
          href="/"
          className="inline-flex min-h-11 items-center gap-2.5 font-display text-lg font-extrabold tracking-tight text-foreground"
        >
          <BrandMark className="size-6 text-cedar" />
          <span>TIMBERISE</span>
        </Link>

        <ul className="hidden items-center gap-1 rounded-xl border border-border bg-card p-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <li key={item.href} className="relative">
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative z-10 inline-flex min-h-9 items-center rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="navbar-active-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-lg bg-primary"
                    />
                  )}
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/checkout"
            aria-label={`Keranjang dan checkout (${cartCount} item)`}
            className="relative inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            <ShoppingBag className="size-4 text-primary" aria-hidden="true" />
            <span className="hidden lg:inline">Keranjang</span>
            {cartCount > 0 && (
              <span className="inline-flex min-w-5 items-center justify-center rounded-full bg-cedar px-1.5 py-0.5 font-mono text-xs font-bold text-cedar-foreground">
                {cartCount}
              </span>
            )}
          </Link>

          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-2 pl-1">
              <span className="text-xs font-medium text-muted-foreground">
                Akun{" "}
                <strong className="font-semibold text-foreground">
                  {user.username}
                </strong>
              </span>
              {roleAction && (
                <Link
                  href={roleAction.href}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                >
                  <roleAction.icon className="size-4" aria-hidden="true" />
                  <span>{roleAction.label}</span>
                </Link>
              )}
              <form action={logoutAction}>
                <Button
                  type="submit"
                  variant="default"
                  className="min-h-11 rounded-lg bg-primary px-4 text-primary-foreground hover:bg-primary/90"
                >
                  <LogOut className="size-4" aria-hidden="true" />
                  <span>Keluar</span>
                </Button>
              </form>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center rounded-lg bg-cedar px-4 text-sm font-semibold text-cedar-foreground transition-opacity hover:opacity-90"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/checkout"
            aria-label={`Keranjang (${cartCount} item)`}
            className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-card text-foreground"
          >
            <ShoppingBag className="size-[18px]" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-cedar px-1.5 py-0.5 font-mono text-[11px] font-bold text-cedar-foreground">
                {cartCount}
              </span>
            )}
          </Link>

          <ThemeToggle />

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 gap-2 rounded-lg border-border bg-card px-3 font-semibold"
                />
              }
            >
              <Menu className="size-[18px]" aria-hidden="true" />
              <span>Menu</span>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[340px]">
              <SheetHeader className="border-b border-border pb-4 text-left">
                <SheetTitle className="flex items-center gap-2 font-display text-base font-bold">
                  <BrandMark className="size-5 text-cedar" />
                  <span>TIMBERISE UPJ</span>
                </SheetTitle>
              </SheetHeader>
              <div className="flex flex-1 flex-col gap-2 p-4">
                {NAV_LINKS.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex min-h-11 items-center rounded-lg px-3.5 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "text-foreground hover:bg-secondary"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}

                <Link
                  href="/checkout"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex min-h-11 items-center justify-between rounded-lg px-3.5 text-sm font-semibold text-foreground hover:bg-secondary"
                >
                  <span>Keranjang &amp; Checkout</span>
                  {cartCount > 0 && (
                    <span className="rounded-full bg-cedar px-2 py-0.5 font-mono text-xs font-bold text-cedar-foreground">
                      {cartCount}
                    </span>
                  )}
                </Link>

                <div className="mt-4 border-t border-border pt-4">
                  {user ? (
                    <div className="flex flex-col gap-2">
                      <p className="px-1 text-xs text-muted-foreground">
                        Masuk sebagai{" "}
                        <strong className="text-foreground">
                          {user.username}
                        </strong>{" "}
                        ({user.role})
                      </p>
                      {roleAction && (
                        <Link
                          href={roleAction.href}
                          onClick={() => setMobileOpen(false)}
                          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-3.5 text-sm font-semibold text-foreground hover:bg-secondary"
                        >
                          <roleAction.icon
                            className="size-4"
                            aria-hidden="true"
                          />
                          <span>{roleAction.label}</span>
                        </Link>
                      )}
                      <form action={logoutAction}>
                        <Button
                          type="submit"
                          className="min-h-11 w-full justify-center bg-primary text-primary-foreground"
                        >
                          <LogOut className="size-4" aria-hidden="true" />
                          <span>Keluar</span>
                        </Button>
                      </form>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <Link
                        href="/login"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground"
                      >
                        Masuk
                      </Link>
                      <Link
                        href="/register"
                        onClick={() => setMobileOpen(false)}
                        className="inline-flex min-h-11 items-center justify-center rounded-lg bg-cedar px-4 text-sm font-semibold text-cedar-foreground"
                      >
                        Daftar Akun
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </nav>
      <ScrollProgressBar />
    </header>
  );
}
