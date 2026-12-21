"use server";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { eq, or, sql } from "drizzle-orm";
import { categories, sizes, type Product, type Size } from "@/lib/catalog";
import { getDb } from "@/lib/db";
import { productsTable } from "@/lib/db/schema";

const cookieName = "arshak_admin";

function equal(a: string, b: string) {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function signature(payload: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET!).update(payload).digest("hex");
}

export async function isAdmin() {
  if (
    !process.env.ADMIN_PASSWORD ||
    !process.env.ADMIN_SESSION_SECRET ||
    process.env.ADMIN_SESSION_SECRET.length < 32
  ) {
    return false;
  }
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return false;
  const [expiry, sig] = token.split(".");
  return !!sig && Number(expiry) > Date.now() && equal(sig, signature(expiry));
}

export async function login(_previous: string, form: FormData): Promise<string> {
  const password = process.env.ADMIN_PASSWORD,
    secret = process.env.ADMIN_SESSION_SECRET;
  if (!password || !secret || secret.length < 32) {
    return "ورود هنوز تنظیم نشده است. با پشتیبانی تماس بگیرید.";
  }
  const input = String(form.get("password") ?? "");
  if (!equal(input, password)) return "رمز عبور نادرست است.";
  const expiry = String(Date.now() + 8 * 60 * 60 * 1000);
  (await cookies()).set(cookieName, expiry + "." + signature(expiry), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: 28800,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: cookieName, path: "/admin" });
  redirect("/admin");
}

export type SaveProductResult =
  | { ok: true; product: Product }
  | { ok: false; error: string };

export async function upsertProductAction(
  input: Product,
  originalSlug?: string | null
): Promise<SaveProductResult> {
  if (!(await isAdmin())) {
    return { ok: false, error: "دسترسی غیرمجاز؛ لطفاً دوباره وارد شوید." };
  }

  const slug = input.slug.trim();
  const code = input.code.trim();
  const name = input.name.trim();
  const color = input.color.trim();

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || !code || !name || !color) {
    return { ok: false, error: "نام، رنگ، کد محصول و شناسه لاتین معتبر الزامی است." };
  }

  if (!categories.some((c) => c.id === input.category)) {
    return { ok: false, error: "دسته‌بندی نامعتبر است." };
  }

  const validSizes = (input.sizes ?? []).filter((s): s is Size => sizes.includes(s));
  if (!validSizes.length) {
    return { ok: false, error: "حداقل یک سایز فعال انتخاب کنید." };
  }

  const colorPalette = (input.colorPalette ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));

  const sizeStock: Partial<Record<Size, number>> = {};
  const basalamSizeStock: Partial<Record<Size, number>> = {};
  const sizePrice: Partial<Record<Size, number>> = {};

  for (const s of validSizes) {
    const sVal = input.sizeStock?.[s];
    if (sVal !== undefined) {
      if (!Number.isInteger(sVal) || sVal < 0) return { ok: false, error: `موجودی انبار عمده‌فروشی سایز ${s} نامعتبر است.` };
      sizeStock[s] = sVal;
    }
    const bVal = input.basalamSizeStock?.[s];
    if (bVal !== undefined) {
      if (!Number.isInteger(bVal) || bVal < 0) return { ok: false, error: `موجودی انبار باسلام سایز ${s} نامعتبر است.` };
      basalamSizeStock[s] = bVal;
    }
    const pVal = input.sizePrice?.[s];
    if (pVal !== undefined) {
      if (!Number.isSafeInteger(pVal) || pVal < 0) return { ok: false, error: `قیمت سایز ${s} نامعتبر است.` };
      sizePrice[s] = pVal;
    }
  }

  const images = (input.images ?? [])
    .filter((i) => i.src.trim())
    .map((i) => ({ src: i.src.trim(), alt: i.alt?.trim() || name }));

  if (
    images.some(
      (i) => !/^\/images\/products\/[a-zA-Z0-9._-]+\.(png|jpe?g|webp)$/i.test(i.src)
    )
  ) {
    return { ok: false, error: "مسیر تصاویر باید از پوشه /images/products/ باشد." };
  }

  const priceVals = Object.values(sizePrice).filter((v): v is number => typeof v === "number");
  const computedPrice = priceVals.length ? Math.min(...priceVals) : input.price ?? null;

  const siteComplete = validSizes.every((s) => sizeStock[s] !== undefined);
  const basalamComplete = validSizes.every((s) => basalamSizeStock[s] !== undefined);
  const computedStock = siteComplete
    ? Object.values(sizeStock).reduce((a, b) => a + (b ?? 0), 0)
    : input.stock ?? null;
  const computedBasalamStock = basalamComplete
    ? Object.values(basalamSizeStock).reduce((a, b) => a + (b ?? 0), 0)
    : input.basalamStock ?? null;

  const db = getDb();
  const conflicts = await db
    .select({ slug: productsTable.slug, code: productsTable.code })
    .from(productsTable)
    .where(or(eq(productsTable.slug, slug), eq(productsTable.code, code)));

  if (conflicts.some((c) => c.slug !== originalSlug)) {
    return { ok: false, error: "شناسه لاتین (slug) یا کد محصول تکراری است." };
  }

  const record = {
    slug,
    code,
    name,
    category: input.category,
    color,
    model: input.model?.trim().toUpperCase() || null,
    pattern: input.pattern?.trim() || null,
    colorKey: input.colorKey?.trim().toLowerCase() || null,
    colorPalette,
    price: computedPrice,
    stock: computedStock,
    basalamStock: computedBasalamStock,
    sizes: validSizes,
    sizeStock,
    basalamSizeStock,
    sizePrice,
    description: input.description ?? "",
    material: input.material ?? "",
    images,
    comingSoon: Boolean(input.comingSoon),
    updatedAt: new Date(),
  };

  if (originalSlug) {
    await db.update(productsTable).set(record).where(eq(productsTable.slug, originalSlug));
  } else {
    const [{ maxOrder }] = await db
      .select({ maxOrder: sql<number>`coalesce(max(${productsTable.sortOrder}), -1)::int` })
      .from(productsTable);
    await db.insert(productsTable).values({ ...record, sortOrder: maxOrder + 1 });
  }

  revalidateTag("products");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  if (originalSlug && originalSlug !== slug) revalidatePath(`/products/${originalSlug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/quick-edit");
  revalidatePath("/admin/inventory");

  const saved: Product = {
    slug: record.slug,
    code: record.code,
    name: record.name,
    category: record.category,
    color: record.color,
    model: record.model ?? undefined,
    pattern: record.pattern ?? undefined,
    colorKey: record.colorKey ?? undefined,
    colorPalette: record.colorPalette,
    price: record.price,
    stock: record.stock,
    basalamStock: record.basalamStock,
    sizes: record.sizes,
    sizeStock: record.sizeStock,
    basalamSizeStock: record.basalamSizeStock,
    sizePrice: record.sizePrice,
    sizeViews: input.sizeViews ?? {},
    views: input.views ?? 0,
    description: record.description,
    material: record.material,
    images: record.images,
    comingSoon: record.comingSoon,
  };

  return { ok: true, product: saved };
}

export type QuickEditPayload = {
  sizePrice: Partial<Record<Size, number>>;
  sizeStock: Partial<Record<Size, number>>;
  basalamSizeStock: Partial<Record<Size, number>>;
};

export type QuickEditResult =
  | {
      ok: true;
      price: number | null;
      stock: number | null;
      basalamStock: number | null;
      sizePrice: Partial<Record<Size, number>>;
      sizeStock: Partial<Record<Size, number>>;
      basalamSizeStock: Partial<Record<Size, number>>;
    }
  | { ok: false; error: string };

export async function saveProductQuickEditsAction(
  slug: string,
  payload: QuickEditPayload
): Promise<QuickEditResult> {
  if (!(await isAdmin())) {
    return { ok: false, error: "دسترسی غیرمجاز؛ لطفاً دوباره وارد شوید." };
  }

  const db = getDb();
  const [row] = await db
    .select()
    .from(productsTable)
    .where(eq(productsTable.slug, slug))
    .limit(1);

  if (!row) {
    return { ok: false, error: "محصول پیدا نشد." };
  }

  const activeSizes = (row.sizes ?? []).filter((s): s is Size => sizes.includes(s));
  const nextSizePrice: Partial<Record<Size, number>> = {};
  const nextSizeStock: Partial<Record<Size, number>> = {};
  const nextBasalamSizeStock: Partial<Record<Size, number>> = {};

  for (const s of activeSizes) {
    const pVal = payload.sizePrice?.[s];
    if (pVal !== undefined) {
      if (!Number.isSafeInteger(pVal) || pVal < 0) {
        return { ok: false, error: `قیمت سایز ${s} نامعتبر است.` };
      }
      nextSizePrice[s] = pVal;
    }

    const sVal = payload.sizeStock?.[s];
    if (sVal !== undefined) {
      if (!Number.isInteger(sVal) || sVal < 0) {
        return { ok: false, error: `موجودی انبار عمده‌فروشی سایز ${s} نامعتبر است.` };
      }
      nextSizeStock[s] = sVal;
    }

    const bVal = payload.basalamSizeStock?.[s];
    if (bVal !== undefined) {
      if (!Number.isInteger(bVal) || bVal < 0) {
        return { ok: false, error: `موجودی انبار باسلام سایز ${s} نامعتبر است.` };
      }
      nextBasalamSizeStock[s] = bVal;
    }
  }

  const priceVals = Object.values(nextSizePrice).filter((v): v is number => typeof v === "number");
  const siteVals = Object.values(nextSizeStock).filter((v): v is number => typeof v === "number");
  const basalamVals = Object.values(nextBasalamSizeStock).filter(
    (v): v is number => typeof v === "number"
  );

  const nextPrice = priceVals.length ? Math.min(...priceVals) : null;
  const nextStock = siteVals.length ? siteVals.reduce((a, b) => a + b, 0) : null;
  const nextBasalamStock = basalamVals.length ? basalamVals.reduce((a, b) => a + b, 0) : null;

  await db
    .update(productsTable)
    .set({
      price: nextPrice,
      stock: nextStock,
      basalamStock: nextBasalamStock,
      sizePrice: nextSizePrice,
      sizeStock: nextSizeStock,
      basalamSizeStock: nextBasalamSizeStock,
      updatedAt: new Date(),
    })
    .where(eq(productsTable.slug, slug));

  revalidateTag("products");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/admin");
  revalidatePath("/admin/quick-edit");
  revalidatePath("/admin/inventory");

  return {
    ok: true,
    price: nextPrice,
    stock: nextStock,
    basalamStock: nextBasalamStock,
    sizePrice: nextSizePrice,
    sizeStock: nextSizeStock,
    basalamSizeStock: nextBasalamSizeStock,
  };
}
