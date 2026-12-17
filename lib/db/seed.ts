import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { productsTable } from "./schema";
import type { Product } from "../catalog";

async function main() {
  const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL_UNPOOLED or DATABASE_URL is required");
  }

  const pool = new Pool({ connectionString });
  const db = drizzle(pool);

  const filePath = path.join(process.cwd(), "data", "products.json");
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as Product[];

  for (let i = 0; i < raw.length; i++) {
    const p = raw[i];
    await db
      .insert(productsTable)
      .values({
        slug: p.slug,
        code: p.code,
        name: p.name,
        category: p.category,
        color: p.color,
        model: p.model ?? null,
        pattern: p.pattern ?? null,
        colorKey: p.colorKey ?? null,
        colorPalette: p.colorPalette ?? [],
        price: p.price ?? null,
        stock: p.stock ?? null,
        basalamStock: p.basalamStock ?? null,
        sizes: p.sizes ?? [],
        sizeStock: p.sizeStock ?? {},
        basalamSizeStock: p.basalamSizeStock ?? {},
        sizePrice: p.sizePrice ?? {},
        description: p.description ?? "",
        material: p.material ?? "",
        images: p.images ?? [],
        comingSoon: Boolean(p.comingSoon),
        sortOrder: i,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: productsTable.slug,
        set: {
          code: p.code,
          name: p.name,
          category: p.category,
          color: p.color,
          model: p.model ?? null,
          pattern: p.pattern ?? null,
          colorKey: p.colorKey ?? null,
          colorPalette: p.colorPalette ?? [],
          price: p.price ?? null,
          stock: p.stock ?? null,
          basalamStock: p.basalamStock ?? null,
          sizes: p.sizes ?? [],
          sizeStock: p.sizeStock ?? {},
          basalamSizeStock: p.basalamSizeStock ?? {},
          sizePrice: p.sizePrice ?? {},
          description: p.description ?? "",
          material: p.material ?? "",
          images: p.images ?? [],
          comingSoon: Boolean(p.comingSoon),
          sortOrder: i,
          updatedAt: new Date(),
        },
      });
  }

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(productsTable);

  console.log(`Seeded ${raw.length} products. Total rows in Neon products table: ${count}`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
