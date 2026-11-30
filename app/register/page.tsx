"use client";

import * as React from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { registerAction, type AuthFormState } from "@/app/actions/auth";
import { BrandMark, BrandWordmark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { StudioSelect } from "@/components/ui/studio-select";
import { PageEntrance } from "@/components/motion-primitives";

export default function RegisterPage() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [state, formAction, pending] = React.useActionState<
    AuthFormState,
    FormData
  >(registerAction, {});

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="hero-atelier-wash flex min-h-[calc(100vh-140px)] items-center pt-6 pb-24 md:py-10"
    >
      <PageEntrance className="studio-shell grid items-center gap-10 lg:grid-cols-12">
        <div className="hidden space-y-4 lg:col-span-5 lg:block">
          <p className="font-display text-3xl font-extrabold leading-tight tracking-tight text-foreground">
            Bergabung sebagai penyetor atau mitra bengkel
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Akun mahasiswa menyimpan poin kontribusi dari setiap kilogram sisa
            kayu dan riwayat transaksi katalog. Akun mitra membuka manajemen
            produk upcycling dan kode voucher toko.
          </p>
        </div>

        <div className="flex justify-center lg:col-span-7">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-2.5">
            <BrandMark className="size-8 shrink-0" />
            <BrandWordmark className="text-lg" />
          </div>

          <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground">
            Daftar Akun Baru
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Daftar sebagai mahasiswa penyetor/pembeli atau mitra pengrajin kayu.
          </p>

          {state.error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive"
            >
              <AlertCircle
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{state.error}</span>
            </div>
          )}

          {state.success && (
            <div
              role="status"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-eco/40 bg-eco-soft p-3 text-sm text-eco"
            >
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0"
                aria-hidden="true"
              />
              <span>{state.success}</span>
            </div>
          )}

          <form action={formAction} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="username">Username / Nama Toko</Label>
              <Input
                id="username"
                name="username"
                type="text"
                placeholder="Contoh: mahasiswa_upj atau kayukreatif"
                autoComplete="username"
                required
                className="min-h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Alamat Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="nama@upj.ac.id"
                autoComplete="email"
                required
                className="min-h-11"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="role">Peran Akun</Label>
              <StudioSelect
                id="role"
                name="role"
                defaultValue="user"
                options={[
                  { value: "user", label: "Mahasiswa (Penyetor & Pembeli)" },
                  { value: "mitra", label: "Mitra Pengrajin (Penjual)" },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reg-password">Password</Label>
              <div className="relative">
                <Input
                  id="reg-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Minimal 6 karakter"
                  autoComplete="new-password"
                  minLength={6}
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
              {pending ? "Mendaftarkan akun..." : "Buat Akun"}
            </Button>
          </form>

          <div className="mt-6 border-t border-border pt-4 text-center text-sm text-muted-foreground">
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              Masuk di sini
            </Link>
          </div>
          </div>
        </div>
      </PageEntrance>
    </main>
  );
}
