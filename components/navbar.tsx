import * as React from "react";
import { Suspense } from "react";
import { eq, sql } from "drizzle-orm";
import { db, withDbRetry } from "@/drizzle";
import { keranjang } from "@/drizzle/schema";
import { getSessionUser } from "@/lib/auth";
import { NavbarClient } from "@/components/navbar-client";

async function NavbarWithSession() {
  const user = await getSessionUser();
  let cartCount = 0;

  if (user) {
    try {
      const [row] = await withDbRetry(() =>
        db
          .select({
            total: sql<number>`coalesce(sum(${keranjang.jumlah}), 0)`,
          })
          .from(keranjang)
          .where(eq(keranjang.username, user.username))
      );
      cartCount = Number(row?.total ?? 0);
    } catch {
      cartCount = 0;
    }
  }

  return (
    <NavbarClient
      user={user ? { username: user.username, role: user.role } : null}
      cartCount={cartCount}
    />
  );
}

function NavbarFallback() {
  return (
    <div className="studio-shell sticky top-0 z-40 pt-3">
      <header className="dock-glass w-full rounded-2xl border border-border/90">
        <div className="flex h-[60px] items-center justify-between px-4">
          <span className="font-display text-base font-extrabold tracking-tight text-foreground">
            TIMBERISE
          </span>
        </div>
      </header>
    </div>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarWithSession />
    </Suspense>
  );
}
