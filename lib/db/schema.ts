import { boolean, integer, jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { Category, Size } from "@/lib/catalog";

export const productsTable = pgTable("products", {
  slug: text("slug").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  category: text("category").$type<Category>().notNull(),
  color: text("color").notNull(),
  model: text("model"),
  pattern: text("pattern"),
  colorKey: text("color_key"),
  colorPalette: jsonb("color_palette").$type<string[]>().notNull().default([]),
  price: integer("price"),
  stock: integer("stock"),
  basalamStock: integer("basalam_stock"),
  sizes: jsonb("sizes").$type<Size[]>().notNull().default([]),
  sizeStock: jsonb("size_stock").$type<Partial<Record<Size, number>>>().notNull().default({}),
  basalamSizeStock: jsonb("basalam_size_stock")
    .$type<Partial<Record<Size, number>>>()
    .notNull()
    .default({}),
  sizePrice: jsonb("size_price").$type<Partial<Record<Size, number>>>().notNull().default({}),
  sizeViews: jsonb("size_views").$type<Partial<Record<Size, number>>>().notNull().default({}),
  views: integer("views").notNull().default(0),
  description: text("description").notNull().default(""),
  material: text("material").notNull().default(""),
  images: jsonb("images").$type<{ src: string; alt: string }[]>().notNull().default([]),
  comingSoon: boolean("coming_soon").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ProductRow = typeof productsTable.$inferSelect;
export type NewProductRow = typeof productsTable.$inferInsert;
