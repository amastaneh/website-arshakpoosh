import "server-only";
import { asc, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";
import fallbackData from "@/data/products.json";
import type { Product } from "./catalog";
import { getDb } from "./db";
import { productsTable, type ProductRow } from "./db/schema";

function toProduct(row: ProductRow): Product {
  return {
    slug: row.slug,
    code: row.code,
    name: row.name,
    category: row.category,
    color: row.color,
    model: row.model ?? undefined,
    pattern: row.pattern ?? undefined,
    colorKey: row.colorKey ?? undefined,
    colorPalette: row.colorPalette ?? [],
    price: row.price ?? null,
    stock: row.stock ?? null,
    basalamStock: row.basalamStock ?? null,
    sizes: row.sizes ?? [],
    sizeStock: row.sizeStock ?? {},
    basalamSizeStock: row.basalamSizeStock ?? {},
    sizePrice: row.sizePrice ?? {},
    sizeViews: row.sizeViews ?? {},
    views: row.views ?? 0,
    description: row.description ?? "",
    material: row.material ?? "",
    images: row.images ?? [],
    comingSoon: row.comingSoon,
  };
}

export async function getProductsUncached(): Promise<Product[]> {
  if (!process.env.DATABASE_URL) {
    return fallbackData as Product[];
  }
  const db = getDb();
  const rows = await db
    .select()
    .from(productsTable)
    .orderBy(asc(productsTable.sortOrder), asc(productsTable.slug));
  return rows.map(toProduct);
}

export const getProducts = unstable_cache(
  async (): Promise<Product[]> => getProductsUncached(),
  ["arshakpoosh-products"],
  { tags: ["products"], revalidate: 300 }
);

export async function getProduct(slug: string): Promise<Product | undefined> {
  if (!process.env.DATABASE_URL) {
    return (fallbackData as Product[]).find((p) => p.slug === slug);
  }
  const db = getDb();
  const [row] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.slug, slug))
    .limit(1);
  return row ? toProduct(row) : undefined;
}
