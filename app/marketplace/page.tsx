import * as React from "react";
import { Suspense } from "react";
import { desc } from "drizzle-orm";
import { AlertCircle } from "lucide-react";
import { db } from "@/drizzle";
import { produkKerajinan } from "@/drizzle/schema";
import { MarketplaceCatalog } from "@/components/marketplace-catalog";
import { PageEntrance } from "@/components/motion-primitives";
import { Skeleton } from "@/components/ui/skeleton";

async function MarketplaceLoader() {
  let products: (typeof produkKerajinan.$inferSelect)[] = [];
  let loadError: string | null = null;

  try {
    products = await db
      .select()
      .from(produkKerajinan)
      .orderBy(desc(produkKerajinan.id));
  } catch (err) {
    loadError =
      err instanceof Error
        ? err.message
        : "Periksa koneksi database PostgreSQL pada file .env.";
  }

  if (loadError) {
    return (
      <div
        role="alert"
        className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-5 text-sm text-destructive"
      >
        <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
        <div>
          <p className="font-bold">Daftar produk gagal dimuat</p>
          <p className="mt-1 text-xs opacity-90">{loadError}</p>
        </div>
      </div>
    );
  }

  return <MarketplaceCatalog products={products} />;
}

export default function MarketplacePage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10"
    >
      <PageEntrance>
        <Suspense
          fallback={
            <div className="space-y-6">
              <Skeleton className="h-28 w-full rounded-xl" />
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {[1, 2, 3, 4].map((i) => (
                  <Skeleton key={i} className="h-80 w-full rounded-xl" />
                ))}
              </div>
            </div>
          }
        >
          <MarketplaceLoader />
        </Suspense>
      </PageEntrance>
    </main>
  );
}
