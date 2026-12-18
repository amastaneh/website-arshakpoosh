import { NextResponse } from "next/server";
import { eq, sql } from "drizzle-orm";
import { sizes, type Size } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { productsTable } from "@/lib/db/schema";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  if (!process.env.DATABASE_URL) {
    return new NextResponse(null, { status: 204 });
  }

  const { slug } = await context.params;
  if (!slug || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return NextResponse.json({ error: "Invalid slug" }, { status: 400 });
  }

  let matchedSize: Size | null = null;
  try {
    const body = (await request.json()) as { size?: unknown };
    if (typeof body?.size === "string") {
      const normalized = body.size.trim().toLowerCase();
      matchedSize = sizes.find((s) => s.toLowerCase() === normalized) ?? null;
    }
  } catch {
    // Empty body is fine; fall back to smallest size on the product row if needed
  }

  const db = getDb();

  if (matchedSize) {
    await db
      .update(productsTable)
      .set({
        views: sql`${productsTable.views} + 1`,
        sizeViews: sql`jsonb_set(
          coalesce(${productsTable.sizeViews}, '{}'::jsonb),
          ARRAY[${matchedSize}]::text[],
          to_jsonb(coalesce((${productsTable.sizeViews} ->> ${matchedSize})::int, 0) + 1),
          true
        )`,
      })
      .where(eq(productsTable.slug, slug));
  } else {
    await db
      .update(productsTable)
      .set({
        views: sql`${productsTable.views} + 1`,
      })
      .where(eq(productsTable.slug, slug));
  }

  return new NextResponse(null, { status: 204 });
}
