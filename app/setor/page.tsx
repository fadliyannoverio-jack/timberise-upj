import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { eq, sql } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { db } from "@/drizzle";
import { logSetor } from "@/drizzle/schema";
import { getSessionUser } from "@/lib/auth";
import { SetorWorkbench } from "@/components/setor-workbench";
import { PageEntrance } from "@/components/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";

async function SetorWithUserStats() {
  const user = await getSessionUser();
  let currentPoints = 0;
  let currentKg = 0;

  if (user) {
    try {
      const [stats] = await db
        .select({
          totalPoints: sql<number>`coalesce(sum(${logSetor.poinDidapat}), 0)`,
          totalKg: sql<number>`coalesce(sum(${logSetor.beratKg}), 0)`,
        })
        .from(logSetor)
        .where(eq(logSetor.username, user.username));

      currentPoints = Number(stats?.totalPoints ?? 0);
      currentKg = Number(stats?.totalKg ?? 0);
    } catch {
      currentPoints = 0;
      currentKg = 0;
    }
  }

  return (
    <SetorWorkbench
      username={user?.username ?? null}
      currentPoints={currentPoints}
      currentKg={currentKg}
    />
  );
}

export default function SetorPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10"
    >
      <PageEntrance>
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            <span>Kembali ke Dashboard</span>
          </Link>
        </div>

        <Suspense
          fallback={
            <div className="grid gap-8 lg:grid-cols-12">
              <Skeleton className="h-[520px] rounded-xl lg:col-span-7" />
              <Skeleton className="h-[520px] rounded-xl lg:col-span-5" />
            </div>
          }
        >
          <SetorWithUserStats />
        </Suspense>
      </PageEntrance>
    </main>
  );
}
