import { cacheLife, cacheTag } from "next/cache";
import { asc, desc, eq } from "drizzle-orm";
import { db, withDbRetry } from "@/drizzle";
import { dataSampah, produkKerajinan } from "@/drizzle/schema";
import { MAIN_DROP_POINT } from "@/lib/constants";

export async function getHeroWasteRows() {
  "use cache";
  cacheLife("minutes");
  cacheTag("waste-telemetry");

  return withDbRetry(() =>
    db
      .select({
        tanggalUpdate: dataSampah.tanggalUpdate,
        jumlahTonase: dataSampah.jumlahTonase,
      })
      .from(dataSampah)
      .where(eq(dataSampah.kecamatan, MAIN_DROP_POINT))
      .orderBy(asc(dataSampah.tanggalUpdate), asc(dataSampah.id))
  );
}

export async function getFeaturedCrafts(limit = 4) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  return withDbRetry(() =>
    db
      .select()
      .from(produkKerajinan)
      .orderBy(desc(produkKerajinan.id))
      .limit(limit)
  );
}

export async function getAllMarketplaceProducts() {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  return withDbRetry(() =>
    db.select().from(produkKerajinan).orderBy(desc(produkKerajinan.id))
  );
}

export async function getMarketplaceProductById(id: number) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product-${id}`);

  return withDbRetry(async () => {
    const [found] = await db
      .select()
      .from(produkKerajinan)
      .where(eq(produkKerajinan.id, id))
      .limit(1);
    return found ?? null;
  });
}
