"use client";
import {useActionState,useEffect,useState} from "react";
import Image from "next/image";
import {Download,Edit3,Trash2,LockKeyhole,Plus,CheckCircle2} from "lucide-react";
import {login} from "@/app/admin/actions";
import {ColorPalettePicker} from "./color-palette-picker";
import {
  categories,
  sizes,
  Product,
  Size,
  Category,
  priceRangeLabel,
  productImage,
  siteStockTotal,
  basalamStockTotal,
} from "@/lib/catalog";

export const adminDraftStorageKey = "arshakpoosh-draft-v4";

const empty: Product = {
  name: "",
  slug: "",
  code: "",
  category: "pajamas",
  color: "",
  price: null,
  stock: null,
  basalamStock: null,
  model: "",
  pattern: "",
  colorKey: "",
  colorPalette: [],
  sizeStock: {},
  basalamSizeStock: {},
  sizePrice: {},
  sizes: [...sizes],
  description: "",
  material: "",
  images: [],
  comingSoon: true,
};

export function LoginForm() {
  const [error, action, pending] = useActionState(login, "");
  return (
    <section className="login-card">
      <LockKeyhole size={32} />
      <h1>ورود به مدیریت</h1>
      <p>رمز عبور مدیریت را وارد کنید.</p>
      <form action={action}>
        <label>
          رمز عبور
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <p className="notice" role="alert">
          {error}
        </p>
        <button className="button navy" disabled={pending}>
          {pending ? "در حال ورود..." : "ورود"}
        </button>
      </form>
    </section>
  );
}

export function AdminEditor({ initialProducts }: { initialProducts: Product[] }) {
  const [items, setItems] = useState(initialProducts);
  const [product, setProduct] = useState<Product>({ ...empty });
  const [editing, setEditing] = useState<string | null>(null);
  const [unit, setUnit] = useState(1000);
  const [sizePriceInputs, setSizePriceInputs] = useState<Partial<Record<Size, string>>>({});
  const [message, setMessage] = useState("");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(adminDraftStorageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          parsed.every(
            (p) => p && typeof p.slug === "string" && Array.isArray(p.sizes) && Array.isArray(p.images)
          )
        ) {
          setItems(parsed);
        }
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      try {
        localStorage.setItem(adminDraftStorageKey, JSON.stringify(items));
      } catch {
        setMessage("ذخیره محلی ممکن نیست؛ فایل JSON را دانلود کنید.");
      }
    }
  }, [items, loaded]);

  function field<K extends keyof Product>(key: K, value: Product[K]) {
    setProduct((p) => ({ ...p, [key]: value }));
  }

  function reset() {
    setEditing(null);
    setProduct({ ...empty });
    setSizePriceInputs({});
    setUnit(1000);
  }

  function edit(p: Product) {
    setProduct({
      ...empty,
      ...p,
      sizeStock: { ...(p.sizeStock ?? {}) },
      basalamSizeStock: { ...(p.basalamSizeStock ?? {}) },
      sizePrice: { ...(p.sizePrice ?? {}) },
      basalamStock: p.basalamStock ?? null,
    });
    setEditing(p.slug);
    const nextSizePrices: Partial<Record<Size, string>> = {};
    for (const s of p.sizes) {
      const val = p.sizePrice?.[s] ?? p.price;
      if (typeof val === "number") nextSizePrices[s] = String(val / 1000);
    }
    setSizePriceInputs(nextSizePrices);
    setUnit(1000);
    document.getElementById("editor")?.scrollIntoView({ behavior: "smooth" });
  }

  function changeUnit(nextUnit: number) {
    setSizePriceInputs((prev) => {
      const converted: Partial<Record<Size, string>> = {};
      for (const [s, val] of Object.entries(prev)) {
        if (val !== undefined && val !== "") {
          converted[s as Size] = String((Number(val) * unit) / nextUnit);
        }
      }
      return converted;
    });
    setUnit(nextUnit);
  }

  function save(e: React.FormEvent) {
    e.preventDefault();
    const colorPalette = (product.colorPalette ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));

    const slug = product.slug.trim();
    const code = product.code.trim();

    const parsedSizePrice: Partial<Record<Size, number>> = {};
    for (const s of product.sizes) {
      const raw = sizePriceInputs[s]?.trim() ?? "";
      if (raw !== "") {
        const computed = Math.round(Number(raw) * unit);
        if (!Number.isSafeInteger(computed) || computed < 0) {
          setMessage(`قیمت سایز ${s} نامعتبر است.`);
          return;
        }
        parsedSizePrice[s] = computed;
      }
    }
    const priceVals = Object.values(parsedSizePrice).filter((v): v is number => typeof v === "number");
    const total = priceVals.length ? Math.min(...priceVals) : null;

    const sizeStock = Object.fromEntries(
      Object.entries(product.sizeStock ?? {}).filter(([s]) => product.sizes.includes(s as Size))
    ) as Partial<Record<Size, number>>;

    const basalamSizeStock = Object.fromEntries(
      Object.entries(product.basalamSizeStock ?? {}).filter(([s]) => product.sizes.includes(s as Size))
    ) as Partial<Record<Size, number>>;

    const basalamTotalInput = product.basalamStock ?? null;

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      !code ||
      !product.name.trim() ||
      !product.sizes.length ||
      (product.stock !== null && (!Number.isInteger(product.stock) || product.stock < 0)) ||
      (basalamTotalInput !== null && (!Number.isInteger(basalamTotalInput) || basalamTotalInput < 0)) ||
      Object.values(sizeStock).some((n) => !Number.isInteger(n) || (n ?? 0) < 0) ||
      Object.values(basalamSizeStock).some((n) => !Number.isInteger(n) || (n ?? 0) < 0) ||
      (total !== null && (!Number.isSafeInteger(total) || total < 0))
    ) {
      setMessage("اطلاعات محصول را بررسی کنید؛ شناسه لاتین، حداقل یک سایز و اعداد معتبر لازم است.");
      return;
    }

    if (items.some((p) => p.slug !== editing && (p.slug === slug || p.code === code))) {
      setMessage("شناسه یا کد محصول تکراری است.");
      return;
    }

    if (
      product.images.some(
        (i) => i.src.trim() && !/^\/images\/products\/[a-zA-Z0-9._-]+\.(png|jpe?g|webp)$/i.test(i.src.trim())
      )
    ) {
      setMessage("مسیر تصاویر باید از پوشه products باشد.");
      return;
    }

    const siteComplete = product.sizes.every((s) => sizeStock[s] !== undefined);
    const basalamComplete = product.sizes.every((s) => basalamSizeStock[s] !== undefined);

    const next: Product = {
      ...product,
      colorPalette,
      images: product.images
        .filter((i) => i.src.trim())
        .map((i) => ({ ...i, src: i.src.trim() })),
      slug,
      code,
      model: product.model?.trim().toUpperCase(),
      colorKey: product.colorKey?.trim().toLowerCase(),
      pattern: product.pattern?.trim(),
      price: total,
      sizePrice: parsedSizePrice,
      sizeStock,
      basalamSizeStock,
      stock: siteComplete
        ? Object.values(sizeStock).reduce((a, b) => a + (b ?? 0), 0)
        : product.stock,
      basalamStock: basalamComplete
        ? Object.values(basalamSizeStock).reduce((a, b) => a + (b ?? 0), 0)
        : basalamTotalInput,
    };

    setItems((prev) => (editing ? prev.map((p) => (p.slug === editing ? next : p)) : [...prev, next]));
    reset();
    setMessage("تغییرات در پیش‌نویس ذخیره شد. فایل JSON را دانلود کنید.");
  }

  function remove(p: Product) {
    if (confirm(`محصول «${p.name}» حذف شود؟`)) {
      setItems((prev) => prev.filter((x) => x.slug !== p.slug));
      if (editing === p.slug) reset();
      setMessage("محصول از پیش‌نویس حذف شد.");
    }
  }

  function download() {
    const blob = new Blob([JSON.stringify(items, null, 2) + "\n"], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <div className="admin-intro">
        <h1>مدیریت محصولات</h1>
        <p>
          تغییرات در پیش‌نویس همین دستگاه ذخیره می‌شوند (و در صفحه لیست کالا و موجودی هم قابل مشاهده‌اند)؛ برای اعمال در سایت عمومی، فایل JSON را دانلود و جایگزین کنید.
        </p>
        <button className="button gold full" onClick={download}>
          <Download size={22} /> دانلود فایل JSON به‌روزشده
        </button>
        <p className="admin-message" role="status">
          {message && (
            <>
              <CheckCircle2 size={18} />
              {message}
            </>
          )}
        </p>
      </div>

      <div className="admin-grid">
        <section className="info-panel editor" id="editor">
          <h2>
            <Edit3 size={23} />
            {editing ? "ویرایش محصول" : "افزودن محصول"}
          </h2>
          <form onSubmit={save}>
            <label>
              نام محصول
              <input required value={product.name} onChange={(e) => field("name", e.target.value)} />
            </label>
            <div className="form-grid">
              <label>
                شناسه لاتین (slug)
                <input
                  required
                  dir="ltr"
                  value={product.slug}
                  placeholder="cotton-pajama"
                  onChange={(e) => field("slug", e.target.value)}
                />
              </label>
              <label>
                کد محصول
                <input
                  required
                  dir="ltr"
                  value={product.code}
                  placeholder="AP-011"
                  onChange={(e) => field("code", e.target.value)}
                />
              </label>
            </div>
            <div className="form-grid">
              <label>
                دسته‌بندی
                <select
                  value={product.category}
                  onChange={(e) => field("category", e.target.value as Category)}
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                رنگ
                <input required value={product.color} onChange={(e) => field("color", e.target.value)} />
              </label>
            </div>
            <div className="form-grid">
              <label>
                کد مدل
                <input
                  dir="ltr"
                  value={product.model ?? ""}
                  placeholder="M340"
                  onChange={(e) => field("model", e.target.value)}
                />
              </label>
              <label>
                طرح پارچه
                <input value={product.pattern ?? ""} onChange={(e) => field("pattern", e.target.value)} />
              </label>
            </div>
            <label>
              شناسه لاتین رنگ
              <input
                dir="ltr"
                value={product.colorKey ?? ""}
                placeholder="navy-turquoise"
                onChange={(e) => field("colorKey", e.target.value)}
              />
            </label>
            <ColorPalettePicker
              value={product.colorPalette ?? []}
              onChange={(next) => field("colorPalette", next)}
            />

            <fieldset>
              <legend>سایزهای فعال این رنگ</legend>
              <div className="size-options">
                {sizes.map((s) => (
                  <button
                    type="button"
                    dir="ltr"
                    key={s}
                    className={product.sizes.includes(s) ? "pill selected" : "pill"}
                    aria-pressed={product.sizes.includes(s)}
                    onClick={() =>
                      field(
                        "sizes",
                        sizes.filter((x) =>
                          x === s ? !product.sizes.includes(x) : product.sizes.includes(x)
                        ) as Size[]
                      )
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="form-grid">
              <label>
                موجودی کل سایت (خالی = نامشخص)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={product.stock ?? ""}
                  onChange={(e) =>
                    field("stock", e.target.value === "" ? null : Number(e.target.value))
                  }
                />
              </label>
              <label>
                موجودی کل باسلام (خالی = نامشخص)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={product.basalamStock ?? ""}
                  onChange={(e) =>
                    field("basalamStock", e.target.value === "" ? null : Number(e.target.value))
                  }
                />
              </label>
            </div>

            <fieldset>
              <legend>قیمت و موجودی تفکیکی هر سایز (سایت و باسلام)</legend>
              <label>
                واحد قیمت
                <select value={unit} onChange={(e) => changeUnit(Number(e.target.value))}>
                  <option value={1000}>هزار تومان</option>
                  <option value={1000000}>میلیون تومان</option>
                </select>
              </label>
              <div className="variant-matrix">
                <div className="variant-matrix-head">
                  <span>سایز</span>
                  <span>قیمت ({unit === 1000 ? "هزار ت" : "میلیون ت"})</span>
                  <span>موجودی سایت</span>
                  <span>موجودی باسلام</span>
                </div>
                {product.sizes.map((s) => (
                  <div className="variant-matrix-row" key={s}>
                    <b className="variant-size-tag" dir="ltr">
                      {s}
                    </b>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      dir="ltr"
                      aria-label={`قیمت سایز ${s}`}
                      placeholder="۷۷۷"
                      value={sizePriceInputs[s] ?? ""}
                      onChange={(e) =>
                        setSizePriceInputs((prev) => ({ ...prev, [s]: e.target.value }))
                      }
                    />
                    <input
                      type="number"
                      min="0"
                      step="1"
                      aria-label={`موجودی سایت سایز ${s}`}
                      placeholder="نامشخص"
                      value={product.sizeStock?.[s] ?? ""}
                      onChange={(e) => {
                        const next = { ...(product.sizeStock ?? {}) };
                        if (e.target.value === "") delete next[s];
                        else next[s] = Number(e.target.value);
                        field("sizeStock", next);
                      }}
                    />
                    <input
                      type="number"
                      min="0"
                      step="1"
                      aria-label={`موجودی باسلام سایز ${s}`}
                      placeholder="نامشخص"
                      value={product.basalamSizeStock?.[s] ?? ""}
                      onChange={(e) => {
                        const next = { ...(product.basalamSizeStock ?? {}) };
                        if (e.target.value === "") delete next[s];
                        else next[s] = Number(e.target.value);
                        field("basalamSizeStock", next);
                      }}
                    />
                  </div>
                ))}
              </div>
              <p className="small muted">
                کمترین قیمت بین سایزها به‌صورت خودکار به‌عنوان قیمت نمایشی کارت محصول محاسبه می‌شود. با تکمیل موجودی همه سایزها در هر کانال (سایت یا باسلام)، موجودی کل آن کانال خودکار جمع زده می‌شود.
              </p>
            </fieldset>

            <label>
              جنس و دوخت
              <input value={product.material} onChange={(e) => field("material", e.target.value)} />
            </label>
            <label>
              توضیحات
              <textarea
                className="desc-textarea"
                rows={7}
                value={product.description}
                onChange={(e) => field("description", e.target.value)}
              />
            </label>
            <label className="check-label">
              <input
                type="checkbox"
                checked={product.comingSoon}
                onChange={(e) => field("comingSoon", e.target.checked)}
              />{" "}
              فعلاً ناموجود / غیرفعال
            </label>

            <fieldset>
              <legend>گالری تصاویر (تصویر اول، تصویر اصلی)</legend>
              <label>
                مسیر هر تصویر در یک خط
                <textarea
                  dir="ltr"
                  rows={5}
                  value={product.images.map((i) => i.src).join("\n")}
                  onChange={(e) =>
                    field(
                      "images",
                      e.target.value.split("\n").map((src) => ({
                        src,
                        alt: product.images.find((i) => i.src === src)?.alt ?? product.name,
                      }))
                    )
                  }
                  placeholder="/images/products/filename.png"
                />
              </label>
              <p className="small muted">
                فایل‌ها را در GitHub آپلود و مسیرشان را وارد کنید؛ ترتیب خطوط، ترتیب گالری است.
              </p>
            </fieldset>

            <button className="button navy full" type="submit">
              ثبت و ذخیره محصول
            </button>
            {editing && (
              <button type="button" className="button outline full" onClick={reset}>
                لغو ویرایش
              </button>
            )}
          </form>
        </section>

        <section className="info-panel admin-list">
          <div className="section-heading">
            <h2>لیست محصولات ({items.length.toLocaleString("fa-IR")})</h2>
            <button
              className="icon-button"
              aria-label="افزودن محصول"
              onClick={() => {
                reset();
                document.getElementById("editor")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <Plus />
            </button>
          </div>
          {items.map((p) => {
            const sTotal = siteStockTotal(p);
            const bTotal = basalamStockTotal(p);
            return (
              <div key={p.slug} className="admin-row">
                <Image src={productImage(p)} alt="" width={62} height={62} />
                <div>
                  <b>{p.name}</b>
                  <small>
                    {p.model ?? p.code} · {p.color}
                  </small>
                  <small>
                    {priceRangeLabel(p)} · سایت: {sTotal?.toLocaleString("fa-IR") ?? "نامشخص"} · باسلام:{" "}
                    {bTotal?.toLocaleString("fa-IR") ?? "نامشخص"}
                  </small>
                </div>
                <button
                  aria-label={`ویرایش ${p.name}`}
                  onClick={() => edit(p)}
                  className="icon-button"
                >
                  <Edit3 size={18} />
                </button>
                <button
                  aria-label={`حذف ${p.name}`}
                  onClick={() => remove(p)}
                  className="icon-button danger"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}
