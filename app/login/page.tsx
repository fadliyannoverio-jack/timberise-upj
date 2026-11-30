"use client";

import * as React from "react";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { loginAction, type AuthFormState } from "@/app/actions/auth";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageEntrance } from "@/components/motion-primitives";

function LoginFormInner() {
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") ?? "";
  const [showPassword, setShowPassword] = React.useState(false);
  const [state, formAction, pending] = React.useActionState<
    AuthFormState,
    FormData
  >(loginAction, {});

  return (
    <div className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-xs sm:p-8">
      <div className="mb-6 flex items-center gap-2.5">
        <BrandMark className="size-8 shrink-0" />
        <BrandWordmark className="text-lg" />
      </div>

      <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
        Masuk ke Akun
      </h1>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Gunakan akun mahasiswa, toko mitra, atau pengelola admin UPJ.
      </p>

      {state.error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-1.5">
          <Label htmlFor="identifier">Username atau Email</Label>
          <Input
            id="identifier"
            name="identifier"
            type="text"
            placeholder="Contoh: user1, tokokayu, atau email@upj.ac.id"
            autoComplete="username"
            required
            className="min-h-11"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Masukkan password"
              autoComplete="current-password"
              required
              className="min-h-11 pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword ? "Sembunyikan password" : "Tampilkan password"
              }
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-0 inline-flex min-w-11 items-center justify-center text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={pending}
          className="btn-terracotta min-h-11 w-full rounded-xl text-sm font-bold transition-all"
        >
          {pending ? "Memeriksa akun..." : "Masuk Sekarang"}
        </Button>
      </form>

      <div className="mt-6 border-t border-border pt-4 text-center text-sm text-muted-foreground">
        Belum memiliki akun?{" "}
        <Link
          href="/register"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          Daftar akun baru
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="hero-atelier-wash flex min-h-[calc(100vh-140px)] items-center pt-6 pb-24 md:py-10"
    >
      <PageEntrance className="studio-shell grid items-center gap-10 lg:grid-cols-12">
        <div className="hidden space-y-4 lg:col-span-5 lg:block">
          <p className="font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground">
            Ruang masuk Studio Kayu UPJ
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Kelola setoran potongan kayu di Drop-Point Utama UPJ, pantau
            status pesanan marketplace, atau akses panel mitra pengrajin dan
            pengelola sistem.
          </p>
          <div className="rounded-2xl border border-border bg-card p-4 text-xs leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Akses berbasis peran:</strong>{" "}
            pengguna mahasiswa diarahkan ke beranda/pesanan, mitra ke panel
            toko, dan admin ke dashboard pengelola.
          </div>
        </div>

        <div className="flex justify-center lg:col-span-7">
          <Suspense
            fallback={
              <div className="h-[420px] w-full max-w-md animate-pulse rounded-2xl border border-border bg-card" />
            }
          >
            <LoginFormInner />
          </Suspense>
        </div>
      </PageEntrance>
    </main>
  );
}
