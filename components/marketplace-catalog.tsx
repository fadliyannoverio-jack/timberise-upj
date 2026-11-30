"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { Search, ShoppingBag, SlidersHorizontal, X } from "lucide-react";
import type { ProdukKerajinan } from "@/drizzle/schema";
import { addToCartAction } from "@/app/actions/cart";
import { formatRupiah, getSellerMeta } from "@/lib/constants";
import { TactileButton } from "@/components/motion-primitives";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StudioSelect } from "@/components/ui/studio-select";

type SellerFilter = "all" | "mitra" | "admin";
type SortOption = "newest" | "price-asc" | "price-desc";

const SPRING_FILTER = { type: "spring" as const, stiffness: 420, damping: 32 };

export function MarketplaceCatalog({
  products,
}: {
  products: ProdukKerajinan[];
}) {
  const router = useRouter();
  const [search, setSearch] = React.useState("");
  const [sellerFilter, setSellerFilter] = React.useState<SellerFilter>("all");
  const [selectedMitra, setSelectedMitra] = React.useState<string>("all");
  const [sortBy, setSortBy] = React.useState<SortOption>("newest");
  const [addingId, setAddingId] = React.useState<number | null>(null);

  const mitraStores = React.useMemo(() => {
    const names = new Set<string>();
    for (const p of products) {
      const meta = getSellerMeta(p.penjual);
      if (meta.type === "mitra") names.add(meta.key);
    }
    return Array.from(names).sort((a, b) => a.localeCompare(b, "id"));
  }, [products]);

  const filtered = React.useMemo(() => {
    const query = search.trim().toLowerCase();

    const list = products.filter((p) => {
      const meta = getSellerMeta(p.penjual);
      if (sellerFilter === "admin" && meta.type !== "admin") return false;
      if (sellerFilter === "mitra") {
        if (meta.type !== "mitra") return false;
        if (selectedMitra !== "all" && meta.key !== selectedMitra) return false;
      }
      if (query) {
        const matchName = p.namaProduk.toLowerCase().includes(query);
        const matchDesc = p.deskripsi.toLowerCase().includes(query);
        const matchSeller = meta.display.toLowerCase().includes(query);
        if (!matchName && !matchDesc && !matchSeller) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "newest") sorted.sort((a, b) => b.id - a.id);
    if (sortBy === "price-asc") sorted.sort((a, b) => a.harga - b.harga);
    if (sortBy === "price-desc") sorted.sort((a, b) => b.harga - a.harga);

    return sorted;
  }, [products, search, sellerFilter, selectedMitra, sortBy]);

  async function handleQuickAdd(produkId: number, namaProduk: string) {
    setAddingId(produkId);
    const res = await addToCartAction(produkId, 1);
    setAddingId(null);

    if (res.requiresLogin) {
      toast.info(res.message);
      router.push(`/login?next=/marketplace/${produkId}`);
      return;
    }

    if (!res.ok) {
      toast.error(res.message);
      return;
    }

    toast.success(`"${namaProduk}" ditambahkan ke keranjang.`);
  }

  function resetAll() {
    setSearch("");
    setSellerFilter("all");
    setSelectedMitra("all");
    setSortBy("newest");
  }

  return (
    <div className="space-y-8">
      <section className="border-b border-border pb-6">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Katalog kerajinan dari sisa kayu studio
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              Karya pengrajin mitra bengkel dan kurasi unit UPJ. Gunakan kode
              voucher seperti{" "}
              <strong className="font-mono text-foreground">DISKON</strong> atau{" "}
              <strong className="font-mono text-foreground">UPJ</strong> saat
              checkout.
            </p>
          </div>

          <div className="lg:col-span-6">
            <label
              htmlFor="search-produk"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Cari nama produk atau bahan
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="search-produk"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Contoh: phone stand, vas kayu, asbak..."
                  className="min-h-11 rounded-xl bg-card pl-10"
                />
              </div>
              {search && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSearch("")}
                  className="min-h-11 rounded-xl"
                >
                  <X className="size-4" aria-hidden="true" />
                  <span>Reset</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-2.5">
          <p className="text-sm text-muted-foreground">
            Menampilkan{" "}
            <strong className="font-mono font-semibold text-foreground">
              {filtered.length}
            </strong>{" "}
            dari {products.length} produk
          </p>

          <div
            className="grid w-full grid-cols-3 gap-1 rounded-xl border border-border bg-secondary/70 p-1 sm:inline-flex sm:w-auto"
            role="group"
            aria-label="Filter penjual produk"
          >
            {(
              [
                { key: "all", label: "Semua" },
                { key: "mitra", label: "Mitra" },
                { key: "admin", label: "UPJ" },
              ] as const
            ).map((chip) => {
              const active = sellerFilter === chip.key;
              return (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => {
                    setSellerFilter(chip.key);
                    if (chip.key !== "mitra") setSelectedMitra("all");
                  }}
                  aria-pressed={active}
                  className={`relative min-h-10 rounded-lg px-2.5 text-center text-xs font-semibold transition-colors sm:px-3.5 sm:text-sm ${
                    active
                      ? "text-primary-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="seller-filter-pill"
                      transition={SPRING_FILTER}
                      className="absolute inset-0 rounded-lg bg-primary"
                    />
                  )}
                  <span className="relative z-10">{chip.label}</span>
                </button>
              );
            })}
          </div>

          {sellerFilter === "mitra" && mitraStores.length > 0 && (
            <div
              className="flex flex-wrap items-center gap-2 pt-1"
              role="group"
              aria-label="Filter nama toko mitra"
            >
              <span className="text-xs font-semibold text-muted-foreground">
                Toko Mitra:
              </span>
              <button
                type="button"
                onClick={() => setSelectedMitra("all")}
                aria-pressed={selectedMitra === "all"}
                className={`min-h-9 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                  selectedMitra === "all"
                    ? "border-[var(--terracotta)] bg-[var(--terracotta)] text-[var(--terracotta-foreground)]"
                    : "border-border bg-card text-foreground hover:bg-secondary"
                }`}
              >
                Semua Mitra
              </button>
              {mitraStores.map((store) => {
                const active = selectedMitra === store;
                return (
                  <button
                    key={store}
                    type="button"
                    onClick={() => setSelectedMitra(store)}
                    aria-pressed={active}
                    className={`min-h-9 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      active
                        ? "border-[var(--terracotta)] bg-[var(--terracotta)] text-[var(--terracotta-foreground)]"
                        : "border-border bg-card text-foreground hover:bg-secondary"
                    }`}
                  >
                    {store}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <label
            htmlFor="marketplace-sort"
            className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-muted-foreground"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            <span>Urutkan:</span>
          </label>
          <StudioSelect
            id="marketplace-sort"
            value={sortBy}
            onValueChange={(val) => setSortBy(val as SortOption)}
            options={[
              { value: "newest", label: "Terbaru" },
              { value: "price-asc", label: "Termurah" },
              { value: "price-desc", label: "Termahal" },
            ]}
            className="flex-1 sm:w-44 sm:flex-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-6 py-12 text-center">
          <h2 className="font-display text-lg font-bold text-foreground">
            Tidak ada produk yang cocok
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {products.length === 0
              ? "Belum ada produk kerajinan yang dipublikasikan."
              : "Ubah kata kunci pencarian atau pilih filter penjual lain."}
          </p>
          {products.length > 0 && (
            <Button
              type="button"
              variant="outline"
              onClick={resetAll}
              className="mt-4 min-h-11 rounded-xl"
            >
              Tampilkan Semua Produk
            </Button>
          )}
        </div>
      ) : (
        <motion.div
          layout
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((produk, idx) => {
              const meta = getSellerMeta(produk.penjual);
              const isAdding = addingId === produk.id;

              return (
                <motion.article
                  key={produk.id}
                  layout
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.22 }}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-colors hover:border-[var(--terracotta)]/50"
                >
                  <Link
                    href={`/marketplace/${produk.id}`}
                    className="block overflow-hidden bg-muted"
                  >
                    <img
                      src={produk.gambar}
                      alt={produk.namaProduk}
                      width={480}
                      height={360}
                      loading={idx < 3 ? "eager" : "lazy"}
                      className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  </Link>

                  <div className="flex flex-1 flex-col p-5">
                    <span
                      className={`inline-flex w-fit items-center rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                        meta.type === "admin"
                          ? "bg-secondary text-foreground"
                          : "bg-eco-soft text-eco"
                      }`}
                    >
                      {meta.badge}
                    </span>

                    <h2 className="mt-3 line-clamp-1 font-display text-lg font-bold text-foreground">
                      <Link
                        href={`/marketplace/${produk.id}`}
                        className="hover:underline"
                      >
                        {produk.namaProduk}
                      </Link>
                    </h2>

                    <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                      {produk.deskripsi}
                    </p>

                    <p className="mt-4 font-mono text-lg font-semibold text-foreground">
                      {formatRupiah(produk.harga)}
                    </p>

                    <div className="mt-4 flex flex-col gap-2 min-[380px]:grid min-[380px]:grid-cols-2">
                      <Link
                        href={`/marketplace/${produk.id}`}
                        className="btn-terracotta inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-xs font-bold transition-all"
                      >
                        Lihat Detail
                      </Link>
                      <TactileButton
                        disabled={isAdding}
                        onClick={() =>
                          handleQuickAdd(produk.id, produk.namaProduk)
                        }
                        aria-label={`Tambah ${produk.namaProduk} ke keranjang`}
                        className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:bg-secondary disabled:opacity-60"
                      >
                        <ShoppingBag className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{isAdding ? "..." : "Keranjang"}</span>
                      </TactileButton>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
