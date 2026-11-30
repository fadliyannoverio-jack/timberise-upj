import * as React from "react";
import { Suspense } from "react";
import { eq, sql } from "drizzle-orm";
import { db } from "@/drizzle";
import { keranjang } from "@/drizzle/schema";
import { getSessionUser } from "@/lib/auth";
import { NavbarClient } from "@/components/navbar-client";

async function NavbarWithSession() {
  const user = await getSessionUser();
  let cartCount = 0;

  if (user) {
    try {
      const [row] = await db
        .select({
          total: sql<number>`coalesce(sum(${keranjang.jumlah}), 0)`,
        })
        .from(keranjang)
        .where(eq(keranjang.username, user.username));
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
    <header className="sticky top-0 z-40 border-b border-border bg-background/95">
      <div className="mx-auto flex h-[69px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <span className="text-base font-bold tracking-tight text-foreground">
          TIMBERISE
        </span>
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense fallback={<NavbarFallback />}>
      <NavbarWithSession />
    </Suspense>
  );
}
