import * as React from "react";
import { Suspense } from "react";
import { FooterClient } from "@/components/footer-client";

export function Footer() {
  return (
    <Suspense
      fallback={<footer className="h-[88px] border-t border-border bg-card" />}
    >
      <FooterClient />
    </Suspense>
  );
}
