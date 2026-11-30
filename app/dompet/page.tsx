import * as React from "react";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth";
import { getWalletSummaryForUser } from "@/lib/wallet";
import { WalletWithdrawalView } from "@/components/wallet-withdrawal-view";
import { Skeleton } from "@/components/ui/skeleton";

async function DompetContent() {
  const user = await requireRole(["admin", "mitra"]);
  const role = user.role === "admin" ? "admin" : "mitra";
  const summary = await getWalletSummaryForUser(user.username, role);

  return <WalletWithdrawalView summary={summary} />;
}

export default function DompetPage() {
  return (
    <Suspense
      fallback={
        <div className="studio-shell space-y-6 py-8">
          <Skeleton className="h-14 w-72" />
          <div className="grid gap-4 md:grid-cols-3">
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
            <Skeleton className="h-32 rounded-2xl" />
          </div>
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      }
    >
      <DompetContent />
    </Suspense>
  );
}
