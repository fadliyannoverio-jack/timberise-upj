"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import {
  Compass,
  LogIn,
  LogOut,
  Menu,
  Package,
  Recycle,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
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

const DESKTOP_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/marketplace", label: "Katalog" },
  { href: "/setor", label: "Setor Kayu" },
] as const;

export function NavbarClient({ user, cartCount }: NavbarClientProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const isWorkspaceRoute =
    pathname.startsWith("/admin") ||
    pathname.startsWith("/mitra") ||
    pathname.startsWith("/dompet");

  if (isWorkspaceRoute) {
    return null;
  }

  const roleAction =
    user?.role === "admin"
      ? { href: "/admin", label: "Admin", fullLabel: "Panel Admin", icon: ShieldCheck }
      : user?.role === "mitra"
        ? { href: "/mitra", label: "Mitra", fullLabel: "Toko Mitra", icon: Store }
        : user
          ? { href: "/pesanan-saya", label: "Pesanan", fullLabel: "Pesanan Saya", icon: Package }
          : null;

  const mobileAccountTab = roleAction
    ? { href: roleAction.href, label: roleAction.label, icon: roleAction.icon }
    : { href: "/login", label: "Masuk", icon: LogIn };

  const mobileDockItems = [
    { href: "/", label: "Beranda", icon: Compass },
    { href: "/marketplace", label: "Katalog", icon: ShoppingBag },
    { href: "/setor", label: "Setor", icon: Recycle },
    mobileAccountTab,
  ];

  return (
    <>
      {/* Desktop Balanced 3-Zone Floating Dock */}
      <div className="studio-shell sticky top-3 z-40 hidden md:block">
        <header className="dock-glass w-full overflow-hidden rounded-2xl border border-border/90">
          <nav
            aria-label="Navigasi utama"
            className="grid grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-2.5"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-2 text-foreground"
            >
              <BrandMark className="size-7 shrink-0" />
              <BrandWordmark className="text-lg tracking-tight" />
              <span className="hidden border-l border-border pl-2.5 text-xs font-medium text-muted-foreground xl:inline">
                Studio Kayu UPJ
              </span>
            </Link>

            <ul className="flex items-center gap-1 justify-self-center rounded-xl border border-border/75 bg-secondary/45 p-1">
              {DESKTOP_LINKS.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href} className="relative">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`relative z-10 inline-flex min-h-9 items-center rounded-lg px-4 text-sm font-semibold transition-colors ${
                        active
                          ? "text-foreground"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="dock-active-indicator"
                          transition={{
                            type: "spring",
                            stiffness: 420,
                            damping: 32,
                          }}
                          className="absolute inset-0 -z-10 rounded-lg border border-border/80 bg-card shadow-xs"
                        />
                      )}
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center gap-2 justify-self-end">
              <Link
                href="/checkout"
                aria-label={`Keranjang dan checkout (${cartCount} item)`}
                className="relative inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
              >
                <ShoppingBag className="size-4 text-[var(--terracotta)]" aria-hidden="true" />
                <span className="hidden lg:inline">Keranjang</span>
                {cartCount > 0 && (
                  <span className="inline-flex min-w-5 items-center justify-center rounded-md bg-[var(--terracotta)] px-1.5 py-0.5 font-mono text-xs font-semibold text-[var(--terracotta-foreground)]">
                    {cartCount}
                  </span>
                )}
              </Link>

              <ThemeToggle />

              {user ? (
                <div className="flex items-center gap-2 pl-1">
                  {roleAction && (
                    <Link
                      href={roleAction.href}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                    >
                      <roleAction.icon className="size-4" aria-hidden="true" />
                      <span>{roleAction.fullLabel}</span>
                    </Link>
                  )}
                  <form action={logoutAction}>
                    <Button
                      type="submit"
                      variant="ghost"
                      aria-label={`Keluar dari akun ${user.username}`}
                      className="min-h-11 rounded-xl border border-border bg-card px-3 text-sm font-semibold text-foreground hover:bg-secondary"
                    >
                      <LogOut className="size-4" aria-hidden="true" />
                      <span className="hidden xl:inline">Keluar</span>
                    </Button>
                  </form>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/login"
                    className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
                  >
                    Masuk
                  </Link>
                  <Link
                    href="/register"
                    className="btn-terracotta inline-flex min-h-11 items-center rounded-xl px-4 text-sm font-bold transition-all"
                  >
                    Daftar
                  </Link>
                </div>
              )}
            </div>
          </nav>
          <ScrollProgressBar />
        </header>
      </div>

      {/* Mobile Slim Top Header */}
      <header className="dock-glass sticky top-0 z-40 border-b border-border/80 md:hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-1.5">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 text-foreground"
          >
            <BrandMark className="size-6 shrink-0" />
            <BrandWordmark className="text-base tracking-tight" />
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href="/checkout"
              aria-label={`Keranjang (${cartCount} item)`}
              className="relative inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl border border-border bg-card text-foreground"
            >
              <ShoppingBag className="size-[18px]" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 inline-flex min-w-5 items-center justify-center rounded-full bg-[var(--terracotta)] px-1 font-mono text-[11px] font-semibold text-[var(--terracotta-foreground)]">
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
                    className="min-h-11 gap-1.5 rounded-xl border-border bg-card px-3 font-semibold"
                  />
                }
              >
                <Menu className="size-4" aria-hidden="true" />
                <span>Menu</span>
              </SheetTrigger>
              <SheetContent side="right" className="w-[290px] sm:w-[320px]">
                <SheetHeader className="border-b border-border pb-4 text-left">
                  <SheetTitle className="flex items-center gap-2 font-display text-base font-bold">
                    <BrandMark className="size-6 shrink-0" />
                    <BrandWordmark className="text-base" />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  {DESKTOP_LINKS.map((item) => {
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
                        className={`inline-flex min-h-11 items-center rounded-xl px-3.5 text-sm font-semibold transition-colors ${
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
                    className="inline-flex min-h-11 items-center justify-between rounded-xl px-3.5 text-sm font-semibold text-foreground hover:bg-secondary"
                  >
                    <span>Keranjang &amp; Checkout</span>
                    {cartCount > 0 && (
                      <span className="rounded-md bg-[var(--terracotta)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--terracotta-foreground)]">
                        {cartCount}
                      </span>
                    )}
                  </Link>

                  <div className="mt-4 border-t border-border pt-4">
                    {user ? (
                      <div className="flex flex-col gap-2">
                        <p className="px-1 text-xs text-muted-foreground">
                          Akun aktif:{" "}
                          <strong className="text-foreground">
                            {user.username}
                          </strong>{" "}
                          ({user.role})
                        </p>
                        {roleAction && (
                          <Link
                            href={roleAction.href}
                            onClick={() => setMobileOpen(false)}
                            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3.5 text-sm font-semibold text-foreground hover:bg-secondary"
                          >
                            <roleAction.icon
                              className="size-4"
                              aria-hidden="true"
                            />
                            <span>{roleAction.fullLabel}</span>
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
                          className="inline-flex min-h-11 items-center justify-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-foreground"
                        >
                          Masuk
                        </Link>
                        <Link
                          href="/register"
                          onClick={() => setMobileOpen(false)}
                          className="btn-terracotta inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-bold"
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
        </div>
        <ScrollProgressBar />
      </header>

      {/* Mobile Safe-Area Bottom Thumb-Dock */}
      <nav
        aria-label="Navigasi cepat mobile"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 rounded-2xl border border-border bg-card/95 px-2 py-1.5 shadow-lg md:hidden"
      >
        <ul className="grid grid-cols-4 gap-1.5">
          {mobileDockItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition-colors ${
                    active
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
