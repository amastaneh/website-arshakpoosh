"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {Search,Copy,Download,Images,X,Check,ExternalLink,Plus,Edit3} from "lucide-react";
import {
  Product,
  Size,
  Category,
  sizes,
  categories,
  categoryLabel,
  sizePrice,
  siteStockTotal,
  basalamStockTotal,
} from "@/lib/catalog";
import {adminDraftStorageKey} from "./admin-editor";
import {ColorPalettePicker} from "./color-palette-picker";

type InventoryRow = {
  id: string;
  sku: string;
  product: Product;
  size: Size;
  price: number | null;
  siteStock: number | null;
  basalamStock: number | null;
};

const emptyProduct: Product = {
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
  sizes: ["XL", "XXL", "XXXL", "XXXXL"],
  description: "",
  material: "",
  images: [],
  comingSoon: false,
};

function swatch(p: Product) {
  const colors = (p.colorPalette ?? []).filter((c) => /^#[a-f0-9]{6}$/i.test(c));
  return colors.length > 1
    ? `linear-gradient(135deg,${colors
        .flatMap((c, i) => [
          `${c} ${(i * 100) / colors.length}%`,
          `${c} ${((i + 1) * 100) / colors.length}%`,
        ])
        .join(",")})`
    : colors[0] ?? "#bbb";
}

const digits = (n: number) => n.toLocaleString("fa-IR");
const modelName = (p: Product) => [categoryLabel(p.category), p.pattern].filter(Boolean).join(" – ");
const normalize = (s: string) =>
  s.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/[\u200c\s-]+/g, " ").trim();

const headings = [
  "کد کالا",
  "کد مدل",
  "نام مدل",
  "رنگ",
  "سایز",
  "قیمت واحد (تومان)",
  "موجودی سایت",
  "موجودی باسلام",
  "لینک محصول",
  "لینک تصاویر",
];

function values(r: InventoryRow) {
  return [
    r.sku,
    r.product.model ?? "",
    modelName(r.product),
    r.product.color,
    r.size,
    String(r.price ?? ""),
    String(r.siteStock ?? ""),
    String(r.basalamStock ?? ""),
    location.origin + "/products/" + r.product.slug + "?size=" + r.size.toLowerCase(),
    r.product.images.map((i) => location.origin + i.src).join(" | "),
  ];
}

const safe = (v: string) => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v);
const tsvCell = (v: string) => safe(v).replace(/[\t\r\n]+/g, " ");
const csvCell = (v: string) => '"' + safe(v).replace(/"/g, '""') + '"';

export function InventoryList({ products: initialProducts }: { products: Product[] }) {
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [loaded, setLoaded] = useState(false);
  const [fromDraft, setFromDraft] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sizeFilter, setSizeFilter] = useState<"" | Size>("");
  const [channelFilter, setChannelFilter] = useState<"" | "site" | "basalam">("");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState("");
  const [gallery, setGallery] = useState<Product | null>(null);

  // Add / Edit popup modal state
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [focusSize, setFocusSize] = useState<Size | null>(null);
  const [draft, setDraft] = useState<Product>({ ...emptyProduct });
  const [unit, setUnit] = useState(1000);
  const [sizePriceInputs, setSizePriceInputs] = useState<Partial<Record<Size, string>>>({});
  const [editorError, setEditorError] = useState("");

  const dialog = useRef<HTMLDialogElement>(null);
  const editorDialog = useRef<HTMLDialogElement>(null);
  const fallback = useRef<HTMLTextAreaElement>(null);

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
          setFromDraft(true);
        }
      }
    } catch {}
    setLoaded(true);
  }, []);

  function persist(next: Product[]) {
    setItems(next);
    setFromDraft(true);
    if (loaded) {
      try {
        localStorage.setItem(adminDraftStorageKey, JSON.stringify(next));
      } catch {
        setFeedback("ذخیره محلی ممکن نیست؛ فایل JSON را دانلود کنید.");
      }
    }
  }

  function field<K extends keyof Product>(key: K, value: Product[K]) {
    setDraft((p) => ({ ...p, [key]: value }));
  }

  function openAddModal() {
    setEditingSlug(null);
    setFocusSize(null);
    setDraft({
      ...emptyProduct,
      sizes: ["XL", "XXL", "XXXL", "XXXXL"],
      sizeStock: {},
      basalamSizeStock: {},
      sizePrice: {},
      colorPalette: [],
      images: [],
    });
    setSizePriceInputs({});
    setUnit(1000);
    setEditorError("");
    if (editorDialog.current && !editorDialog.current.open) editorDialog.current.showModal();
  }

  function openEditModal(p: Product, clickedSize?: Size) {
    setEditingSlug(p.slug);
    setFocusSize(clickedSize ?? null);
    setDraft({
      ...emptyProduct,
      ...p,
      sizes: [...p.sizes],
      sizeStock: { ...(p.sizeStock ?? {}) },
      basalamSizeStock: { ...(p.basalamSizeStock ?? {}) },
      sizePrice: { ...(p.sizePrice ?? {}) },
      colorPalette: [...(p.colorPalette ?? [])],
      images: p.images.map((i) => ({ ...i })),
      basalamStock: p.basalamStock ?? null,
    });
    const nextSizePrices: Partial<Record<Size, string>> = {};
    for (const s of p.sizes) {
      const val = p.sizePrice?.[s] ?? p.price;
      if (typeof val === "number") nextSizePrices[s] = String(val / 1000);
    }
    setSizePriceInputs(nextSizePrices);
    setUnit(1000);
    setEditorError("");
    if (editorDialog.current && !editorDialog.current.open) editorDialog.current.showModal();
  }

  function closeEditorModal() {
    editorDialog.current?.close();
    setEditorError("");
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

  function saveModal(e: React.FormEvent) {
    e.preventDefault();
    const colorPalette = (draft.colorPalette ?? []).filter((c) => /^#[0-9a-f]{6}$/i.test(c));

    const slug = draft.slug.trim();
    const code = draft.code.trim();

    const parsedSizePrice: Partial<Record<Size, number>> = {};
    for (const s of draft.sizes) {
      const raw = sizePriceInputs[s]?.trim() ?? "";
      if (raw !== "") {
        const computed = Math.round(Number(raw) * unit);
        if (!Number.isSafeInteger(computed) || computed < 0) {
          setEditorError(`قیمت سایز ${s} نامعتبر است.`);
          return;
        }
        parsedSizePrice[s] = computed;
      }
    }
    const priceVals = Object.values(parsedSizePrice).filter((v): v is number => typeof v === "number");
    const total = priceVals.length ? Math.min(...priceVals) : null;

    const sizeStock = Object.fromEntries(
      Object.entries(draft.sizeStock ?? {}).filter(([s]) => draft.sizes.includes(s as Size))
    ) as Partial<Record<Size, number>>;

    const basalamSizeStock = Object.fromEntries(
      Object.entries(draft.basalamSizeStock ?? {}).filter(([s]) => draft.sizes.includes(s as Size))
    ) as Partial<Record<Size, number>>;

    const basalamTotalInput = draft.basalamStock ?? null;

    if (
      !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) ||
      !code ||
      !draft.name.trim() ||
      !draft.sizes.length ||
      (draft.stock !== null && (!Number.isInteger(draft.stock) || draft.stock < 0)) ||
      (basalamTotalInput !== null && (!Number.isInteger(basalamTotalInput) || basalamTotalInput < 0)) ||
      Object.values(sizeStock).some((n) => !Number.isInteger(n) || (n ?? 0) < 0) ||
      Object.values(basalamSizeStock).some((n) => !Number.isInteger(n) || (n ?? 0) < 0) ||
      (total !== null && (!Number.isSafeInteger(total) || total < 0))
    ) {
      setEditorError("اطلاعات محصول را بررسی کنید؛ شناسه لاتین، کد، نام، حداقل یک سایز و اعداد معتبر لازم است.");
      return;
    }

    if (items.some((p) => p.slug !== editingSlug && (p.slug === slug || p.code === code))) {
      setEditorError("شناسه لاتین (slug) یا کد محصول تکراری است.");
      return;
    }

    if (
      draft.images.some(
        (i) => i.src.trim() && !/^\/images\/products\/[a-zA-Z0-9._-]+\.(png|jpe?g|webp)$/i.test(i.src.trim())
      )
    ) {
      setEditorError("مسیر تصاویر باید از پوشه /images/products/ باشد.");
      return;
    }

    const siteComplete = draft.sizes.every((s) => sizeStock[s] !== undefined);
    const basalamComplete = draft.sizes.every((s) => basalamSizeStock[s] !== undefined);

    const nextProduct: Product = {
      ...draft,
      colorPalette,
      images: draft.images
        .filter((i) => i.src.trim())
        .map((i) => ({ ...i, src: i.src.trim() })),
      slug,
      code,
      model: draft.model?.trim().toUpperCase(),
      colorKey: draft.colorKey?.trim().toLowerCase(),
      pattern: draft.pattern?.trim(),
      price: total,
      sizePrice: parsedSizePrice,
      sizeStock,
      basalamSizeStock,
      stock: siteComplete
        ? Object.values(sizeStock).reduce((a, b) => a + (b ?? 0), 0)
        : draft.stock,
      basalamStock: basalamComplete
        ? Object.values(basalamSizeStock).reduce((a, b) => a + (b ?? 0), 0)
        : basalamTotalInput,
    };

    const nextItems = editingSlug
      ? items.map((p) => (p.slug === editingSlug ? nextProduct : p))
      : [nextProduct, ...items];

    persist(nextItems);
    closeEditorModal();
    setFeedback(editingSlug ? `محصول «${nextProduct.name}» ویرایش شد.` : `محصول «${nextProduct.name}» اضافه شد.`);
  }

  function downloadJSON() {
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

  const allRows: InventoryRow[] = items
    .slice()
    .sort((a, b) => (a.model ?? "Z").localeCompare(b.model ?? "Z") || a.code.localeCompare(b.code))
    .flatMap((p) =>
      p.sizes.map((size) => ({
        id: `${p.slug}::${size}`,
        sku: `${p.code}-${size}`,
        product: p,
        size,
        price: sizePrice(p, size),
        siteStock: p.sizeStock?.[size] ?? null,
        basalamStock: p.basalamSizeStock?.[size] ?? null,
      }))
    );

  const rows = allRows.filter((r) => {
    const p = r.product;
    if (category && p.category !== category) return false;
    if (sizeFilter && r.size !== sizeFilter) return false;
    if (channelFilter === "site" && !(r.siteStock !== null && r.siteStock > 0)) return false;
    if (channelFilter === "basalam" && !(r.basalamStock !== null && r.basalamStock > 0)) return false;
    return normalize(query)
      .split(" ")
      .every((q) => normalize([r.sku, p.code, p.model, p.name, p.pattern, p.color, r.size].join(" ")).includes(q));
  });

  const matchingProducts = [...new Map(rows.map((r) => [r.product.slug, r.product])).values()];
  const totalSiteStock =
    sizeFilter || channelFilter
      ? rows.reduce((sum, r) => sum + (r.siteStock ?? 0), 0)
      : matchingProducts.reduce((sum, p) => sum + (siteStockTotal(p) ?? 0), 0);
  const totalBasalamStock =
    sizeFilter || channelFilter
      ? rows.reduce((sum, r) => sum + (r.basalamStock ?? 0), 0)
      : matchingProducts.reduce((sum, p) => sum + (basalamStockTotal(p) ?? 0), 0);

  async function copy(text: string, id: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setFeedback("اطلاعات کپی شد.");
    } catch {
      if (fallback.current) {
        fallback.current.value = text;
        fallback.current.hidden = false;
        fallback.current.focus();
        fallback.current.select();
        setFeedback("متن انتخاب شد؛ آن را کپی کنید.");
      }
    }
  }

  function exportCSV() {
    const body = [headings, ...rows.map(values)]
      .map((row) => row.map(csvCell).join(","))
      .join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF" + body], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "arshakpoosh-inventory.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function openImages(p: Product) {
    setGallery(p);
    if (dialog.current && !dialog.current.open) dialog.current.showModal();
  }

  return (
    <section className="inventory-page">
      <div className="inventory-heading">
        <div>
          <h1>لیست کالا و موجودی (تفکیک رنگ و سایز)</h1>
          <p>
            هر ترکیب «رنگ × سایز» یک ردیف مستقل با قیمت، موجودی سایت و موجودی باسلام جداگانه است
            {fromDraft ? " (نمایش پیش‌نویس ویرایش‌شده در این دستگاه)" : ""}.
          </p>
        </div>
        <div className="inventory-export">
          <button type="button" className="button gold" onClick={openAddModal}>
            <Plus size={18} /> افزودن محصول
          </button>
          <button
            type="button"
            className="button outline"
            onClick={() =>
              copy(
                [headings, ...rows.map(values)]
                  .map((row) => row.map(tsvCell).join("\t"))
                  .join("\n"),
                "all"
              )
            }
            disabled={!rows.length}
          >
            {copied === "all" ? <Check size={17} /> : <Copy size={17} />} کپی جدول
          </button>
          <button type="button" className="button navy" onClick={exportCSV} disabled={!rows.length}>
            <Download size={18} /> CSV / Excel
          </button>
          <button type="button" className="button outline" onClick={downloadJSON}>
            <Download size={17} /> JSON
          </button>
        </div>
      </div>

      <div className="inventory-warning">
        موجودی ثبت‌شده سایت و باسلام را پیش از استفاده حسابداری با شمارش واقعی تطبیق دهید.
      </div>

      <div className="inventory-toolbar">
        <label className="search-field">
          <Search size={19} />
          <input
            aria-label="جستجوی کالا"
            placeholder="جستجو: کد، مدل، رنگ یا سایز"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button aria-label="پاک کردن جستجو" onClick={() => setQuery("")}>
              <X size={18} />
            </button>
          )}
        </label>
        <select aria-label="دسته کالا" value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">همه دسته‌ها</option>
          {categories.map((c) => (
            <option value={c.id} key={c.id}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          aria-label="فیلتر سایز"
          value={sizeFilter}
          onChange={(e) => setSizeFilter(e.target.value as "" | Size)}
        >
          <option value="">همه سایزها</option>
          {sizes.map((s) => (
            <option value={s} key={s}>
              {s}
            </option>
          ))}
        </select>
        <select
          aria-label="فیلتر کانال موجودی"
          value={channelFilter}
          onChange={(e) => setChannelFilter(e.target.value as "" | "site" | "basalam")}
        >
          <option value="">همه کانال‌ها</option>
          <option value="site">فقط موجود در سایت</option>
          <option value="basalam">فقط موجود در باسلام</option>
        </select>
      </div>

      <div className="inventory-summary">
        <span>
          <b>{digits(rows.length)}</b> ردیف (رنگ × سایز)
        </span>
        <span>
          موجودی سایت: <b>{digits(totalSiteStock)}</b> عدد
        </span>
        <span>
          موجودی باسلام: <b>{digits(totalBasalamStock)}</b> عدد
        </span>
        <span className="inventory-feedback" role="status">
          {feedback}
        </span>
      </div>

      <textarea hidden ref={fallback} readOnly className="inventory-copy-fallback" aria-label="متن قابل کپی" />

      <div className="inventory-table-wrap">
        <table className="inventory-table">
          <thead>
            <tr>
              <th>کد کالا</th>
              <th>کد مدل</th>
              <th>نام مدل</th>
              <th>رنگ</th>
              <th>سایز</th>
              <th>قیمت (تومان)</th>
              <th>موجودی سایت</th>
              <th>موجودی باسلام</th>
              <th>عملیات</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const p = r.product;
              return (
                <tr key={r.id}>
                  <td className="inv-code" dir="ltr">
                    <a
                      href={`/products/${p.slug}?size=${encodeURIComponent(r.size.toLowerCase())}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inv-sku-link"
                      title="باز کردن صفحه محصول با این سایز"
                    >
                      {r.sku}
                    </a>
                  </td>
                  <td className="inv-model" dir="ltr">
                    {p.model ?? "—"}
                  </td>
                  <td className="inv-name">{modelName(p)}</td>
                  <td className="inv-color">
                    <span className="inv-swatch" style={{ background: swatch(p) }} />
                    {p.color}
                  </td>
                  <td className="inv-size" dir="ltr">
                    <span className="inv-size-badge">{r.size}</span>
                  </td>
                  <td className="inv-price">
                    <span className="inv-mobile-label">قیمت: </span>
                    {r.price === null ? "—" : digits(r.price)}
                  </td>
                  <td className="inv-stock">
                    <span className="inv-mobile-label">سایت: </span>
                    <span className={r.siteStock === 0 ? "inv-zero" : "inv-quantity"}>
                      {r.siteStock === null ? "—" : digits(r.siteStock)}
                    </span>
                  </td>
                  <td className="inv-basalam">
                    <span className="inv-mobile-label">باسلام: </span>
                    <span className={r.basalamStock === 0 ? "inv-zero" : "inv-quantity inv-basalam-qty"}>
                      {r.basalamStock === null ? "—" : digits(r.basalamStock)}
                    </span>
                  </td>
                  <td className="inv-actions">
                    <a
                      href={`/products/${p.slug}?size=${encodeURIComponent(r.size.toLowerCase())}`}
                      target="_blank"
                      rel="noreferrer"
                      title="باز کردن صفحه محصول"
                      aria-label={`باز کردن صفحه ${r.sku}`}
                    >
                      <ExternalLink size={18} />
                    </a>
                    <button
                      type="button"
                      title="ویرایش محصول"
                      aria-label={`ویرایش ${r.sku}`}
                      onClick={() => openEditModal(p, r.size)}
                    >
                      <Edit3 size={18} />
                    </button>
                    <button
                      type="button"
                      title="تصاویر کالا"
                      aria-label={`تصاویر ${r.sku}`}
                      disabled={!p.images.length}
                      onClick={() => openImages(p)}
                    >
                      <Images size={18} />
                      <small>{digits(p.images.length)}</small>
                    </button>
                    <button
                      type="button"
                      title="کپی ردیف"
                      aria-label={`کپی ردیف ${r.sku}`}
                      onClick={() => copy(values(r).map(tsvCell).join("\t"), r.id)}
                    >
                      {copied === r.id ? <Check size={18} /> : <Copy size={18} />}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <p className="inventory-empty">کالایی مطابق جستجو یافت نشد.</p>}
      </div>

      {/* Images Gallery Dialog */}
      <dialog
        className="inventory-dialog"
        ref={dialog}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="inventory-dialog-inner">
          <div className="inventory-dialog-heading">
            <div>
              <h2>تصاویر کالا</h2>
              <p>
                {gallery?.code} · {gallery?.color}
              </p>
            </div>
            <button type="button" aria-label="بستن تصاویر" onClick={() => dialog.current?.close()}>
              <X size={22} />
            </button>
          </div>
          {gallery && (
            <>
              <a
                className="inventory-product-link"
                href={`/products/${gallery.slug}`}
                target="_blank"
                rel="noreferrer"
              >
                صفحه محصول <ExternalLink size={15} />
              </a>
              <div className="inventory-images">
                {gallery.images.map((img, i) => (
                  <div key={`${img.src}-${i}`}>
                    <Image src={img.src} alt={img.alt} width={100} height={100} quality={65} />
                    <span>
                      {digits(i + 1)}. {img.alt}
                    </span>
                    <a
                      href={img.src}
                      download
                      title="دانلود تصویر"
                      aria-label={`دانلود تصویر ${i + 1}`}
                    >
                      <Download size={20} />
                    </a>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </dialog>

      {/* Add / Edit Product Popup Modal */}
      <dialog
        className="inventory-dialog inventory-editor-dialog"
        ref={editorDialog}
        onClick={(e) => {
          if (e.target === editorDialog.current) closeEditorModal();
        }}
      >
        <div className="inventory-dialog-inner">
          <div className="inventory-dialog-heading">
            <div>
              <h2>{editingSlug ? "ویرایش محصول" : "افزودن محصول جدید"}</h2>
              <p>
                {editingSlug
                  ? `${draft.code} · ${draft.color}${focusSize ? ` (سایز انتخابی: ${focusSize})` : ""}`
                  : "مشخصات، قیمت و موجودی سایت و باسلام را وارد کنید"}
              </p>
            </div>
            <button type="button" aria-label="بستن پنجره" onClick={closeEditorModal}>
              <X size={22} />
            </button>
          </div>

          <form className="inventory-modal-form" onSubmit={saveModal}>
            {editorError && (
              <p className="notice" role="alert">
                {editorError}
              </p>
            )}

            <label>
              نام محصول
              <input required value={draft.name} onChange={(e) => field("name", e.target.value)} />
            </label>

            <div className="form-grid">
              <label>
                شناسه لاتین (slug)
                <input
                  required
                  dir="ltr"
                  value={draft.slug}
                  placeholder="cotton-pajama-navy"
                  onChange={(e) => field("slug", e.target.value)}
                />
              </label>
              <label>
                کد محصول
                <input
                  required
                  dir="ltr"
                  value={draft.code}
                  placeholder="AP-011"
                  onChange={(e) => field("code", e.target.value)}
                />
              </label>
            </div>

            <div className="form-grid">
              <label>
                دسته‌بندی
                <select
                  value={draft.category}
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
                <input required value={draft.color} onChange={(e) => field("color", e.target.value)} />
              </label>
            </div>

            <div className="form-grid">
              <label>
                کد مدل
                <input
                  dir="ltr"
                  value={draft.model ?? ""}
                  placeholder="M340"
                  onChange={(e) => field("model", e.target.value)}
                />
              </label>
              <label>
                طرح پارچه
                <input value={draft.pattern ?? ""} onChange={(e) => field("pattern", e.target.value)} />
              </label>
            </div>

            <fieldset>
              <legend>سایزهای فعال</legend>
              <div className="size-options">
                {sizes.map((s) => (
                  <button
                    type="button"
                    dir="ltr"
                    key={s}
                    className={draft.sizes.includes(s) ? "pill selected" : "pill"}
                    aria-pressed={draft.sizes.includes(s)}
                    onClick={() =>
                      field(
                        "sizes",
                        sizes.filter((x) =>
                          x === s ? !draft.sizes.includes(x) : draft.sizes.includes(x)
                        ) as Size[]
                      )
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend>قیمت و موجودی هر سایز (سایت و باسلام)</legend>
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
                {draft.sizes.map((s) => (
                  <div
                    className={`variant-matrix-row ${focusSize === s ? "is-focused" : ""}`}
                    key={s}
                  >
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
                      placeholder="۰"
                      value={draft.sizeStock?.[s] ?? ""}
                      onChange={(e) => {
                        const next = { ...(draft.sizeStock ?? {}) };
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
                      placeholder="۰"
                      value={draft.basalamSizeStock?.[s] ?? ""}
                      onChange={(e) => {
                        const next = { ...(draft.basalamSizeStock ?? {}) };
                        if (e.target.value === "") delete next[s];
                        else next[s] = Number(e.target.value);
                        field("basalamSizeStock", next);
                      }}
                    />
                  </div>
                ))}
              </div>
            </fieldset>

            <ColorPalettePicker
              value={draft.colorPalette ?? []}
              onChange={(next) => field("colorPalette", next)}
            />

            <label>
              جنس و دوخت
              <input value={draft.material} onChange={(e) => field("material", e.target.value)} />
            </label>

            <label>
              توضیحات
              <textarea
                className="desc-textarea"
                rows={7}
                value={draft.description}
                onChange={(e) => field("description", e.target.value)}
              />
            </label>

            <label className="check-label">
              <input
                type="checkbox"
                checked={draft.comingSoon}
                onChange={(e) => field("comingSoon", e.target.checked)}
              />{" "}
              فعلاً ناموجود / غیرفعال
            </label>

            <label>
              مسیر تصاویر (هر تصویر در یک خط)
              <textarea
                dir="ltr"
                rows={3}
                value={draft.images.map((i) => i.src).join("\n")}
                onChange={(e) =>
                  field(
                    "images",
                    e.target.value.split("\n").map((src) => ({
                      src,
                      alt: draft.images.find((i) => i.src === src)?.alt ?? draft.name,
                    }))
                  )
                }
                placeholder="/images/products/filename.png"
              />
            </label>

            <div className="inventory-modal-actions">
              <button className="button navy" type="submit">
                {editingSlug ? "ذخیره تغییرات" : "ثبت محصول"}
              </button>
              <button className="button outline" type="button" onClick={closeEditorModal}>
                انصراف
              </button>
            </div>
          </form>
        </div>
      </dialog>
    </section>
  );
}
