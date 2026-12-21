"use client";
import {useRef,useState} from "react";
import Image from "next/image";
import {
  Search,
  Copy,
  Download,
  Images,
  X,
  Check,
  ExternalLink,
  Plus,
  Edit3,
  Loader2,
  Eye,
  Save,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  Product,
  Size,
  Category,
  sizes,
  categories,
  categoryLabel,
  productImage,
  sizePrice,
  siteStockTotal,
  basalamStockTotal,
} from "@/lib/catalog";
import {saveProductQuickEditsAction,upsertProductAction} from "@/app/admin/actions";
import {ColorPalettePicker} from "./color-palette-picker";

type InventoryRow = {
  id: string;
  sku: string;
  product: Product;
  size: Size;
  price: number | null;
  siteStock: number | null;
  basalamStock: number | null;
  views: number;
};

type CardDraft = {
  priceK: Partial<Record<Size, string>>;
  site: Partial<Record<Size, string>>;
  basalam: Partial<Record<Size, string>>;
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
  "انبار عمده‌فروشی",
  "انبار باسلام",
  "بازدید",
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
    String(r.views),
    location.origin + "/products/" + r.product.slug + "?size=" + r.size.toLowerCase(),
    r.product.images.map((i) => location.origin + i.src).join(" | "),
  ];
}

const safe = (v: string) => (/^[=+\-@\t\r]/.test(v) ? "'" + v : v);
const tsvCell = (v: string) => safe(v).replace(/[\t\r\n]+/g, " ");
const csvCell = (v: string) => '"' + safe(v).replace(/"/g, '""') + '"';

function QuickPhotoStage({
  product: p,
  onEdit,
}: {
  product: Product;
  onEdit: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);
  const imgs = p.images.length
    ? p.images
    : [{ src: productImage(p), alt: p.name }];
  const safeIdx = idx < imgs.length ? idx : 0;
  const current = imgs[safeIdx];
  const hasMultiple = imgs.length > 1;

  function prev() {
    setIdx((i) => (i - 1 + imgs.length) % imgs.length);
  }
  function next() {
    setIdx((i) => (i + 1) % imgs.length);
  }

  return (
    <div
      className="quick-photo-stage"
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        if (!hasMultiple || touchX.current === null) return;
        const dx = (e.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 35) {
          if (dx > 0) prev();
          else next();
        }
      }}
    >
      <Image
        key={current.src}
        src={current.src}
        alt={current.alt || p.name}
        fill
        sizes="(max-width: 700px) calc(100vw - 32px), 380px"
        quality={65}
        className="quick-photo-img"
      />

      <div className="quick-photo-top">
        <div className="quick-photo-badges">
          {p.model && (
            <span className="quick-photo-badge" dir="ltr">
              {p.model}
            </span>
          )}
          {hasMultiple && (
            <span className="quick-photo-badge counter" dir="ltr">
              {digits(safeIdx + 1)}/{digits(imgs.length)}
            </span>
          )}
        </div>
        <div className="quick-photo-actions">
          <button
            type="button"
            className="quick-photo-icon"
            title="ویرایش کامل مشخصات"
            aria-label={`ویرایش ${p.name}`}
            onClick={onEdit}
          >
            <Edit3 size={16} />
          </button>
          <a
            href={`/products/${p.slug}`}
            target="_blank"
            rel="noreferrer"
            className="quick-photo-icon"
            title="مشاهده در فروشگاه"
            aria-label={`باز کردن ${p.name}`}
          >
            <ExternalLink size={16} />
          </a>
        </div>
      </div>

      {hasMultiple && (
        <>
          <button
            type="button"
            className="quick-photo-nav prev"
            aria-label="تصویر قبلی"
            onClick={prev}
          >
            <ChevronRight size={18} />
          </button>
          <button
            type="button"
            className="quick-photo-nav next"
            aria-label="تصویر بعدی"
            onClick={next}
          >
            <ChevronLeft size={18} />
          </button>
          <div className="quick-photo-dots" role="tablist" aria-label="تصاویر محصول">
            {imgs.map((img, i) => (
              <button
                key={`${img.src}-${i}`}
                type="button"
                aria-label={`تصویر ${i + 1}`}
                aria-pressed={i === safeIdx}
                className={i === safeIdx ? "active" : ""}
                onClick={() => setIdx(i)}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function initCardDraft(p: Product): CardDraft {
  const priceK: Partial<Record<Size, string>> = {};
  const site: Partial<Record<Size, string>> = {};
  const basalam: Partial<Record<Size, string>> = {};
  for (const s of p.sizes) {
    const pr = sizePrice(p, s);
    priceK[s] = pr === null ? "" : String(pr / 1000);
    const ss = p.sizeStock?.[s];
    site[s] = ss === undefined ? "" : String(ss);
    const bs = p.basalamSizeStock?.[s];
    basalam[s] = bs === undefined ? "" : String(bs);
  }
  return { priceK, site, basalam };
}

export function InventoryList({
  products: initialProducts,
  mode = "cards",
}: {
  products: Product[];
  mode?: "cards" | "table";
}) {
  const [items, setItems] = useState<Product[]>(initialProducts);
  const [savingModal, setSavingModal] = useState(false);

  // Per-card quick edit drafts + save statuses
  const [cardDrafts, setCardDrafts] = useState<Record<string, CardDraft>>({});
  const [cardSaving, setCardSaving] = useState<Record<string, boolean>>({});
  const [cardSaved, setCardSaved] = useState<Record<string, boolean>>({});
  const [cardError, setCardError] = useState<Record<string, string>>({});

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sizeFilter, setSizeFilter] = useState<"" | Size>("");
  const [channelFilter, setChannelFilter] = useState<"" | "site" | "basalam">("");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState("");
  const [gallery, setGallery] = useState<Product | null>(null);

  // Add / Edit full popup modal state
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [focusSize, setFocusSize] = useState<Size | null>(null);
  const [draft, setDraft] = useState<Product>({ ...emptyProduct });
  const [unit, setUnit] = useState(1000);
  const [sizePriceInputs, setSizePriceInputs] = useState<Partial<Record<Size, string>>>({});
  const [editorError, setEditorError] = useState("");

  const dialog = useRef<HTMLDialogElement>(null);
  const editorDialog = useRef<HTMLDialogElement>(null);
  const fallback = useRef<HTMLTextAreaElement>(null);

  function updateCardField(
    p: Product,
    fieldKey: "priceK" | "site" | "basalam",
    size: Size,
    val: string
  ) {
    setCardError((prev) => {
      if (!prev[p.slug]) return prev;
      const next = { ...prev };
      delete next[p.slug];
      return next;
    });
    setCardSaved((prev) => {
      if (!prev[p.slug]) return prev;
      const next = { ...prev };
      delete next[p.slug];
      return next;
    });
    setCardDrafts((prev) => {
      const current = prev[p.slug] ?? initCardDraft(p);
      return {
        ...prev,
        [p.slug]: {
          ...current,
          [fieldKey]: {
            ...current[fieldKey],
            [size]: val,
          },
        },
      };
    });
  }

  function discardCardDraft(slug: string) {
    setCardDrafts((prev) => {
      const next = { ...prev };
      delete next[slug];
      return next;
    });
    setCardError((prev) => {
      const next = { ...prev };
      delete next[slug];
      return next;
    });
  }

  function isCardDirty(p: Product): boolean {
    const cd = cardDrafts[p.slug];
    if (!cd) return false;
    const base = initCardDraft(p);
    return p.sizes.some(
      (s) =>
        (cd.priceK[s] ?? "") !== (base.priceK[s] ?? "") ||
        (cd.site[s] ?? "") !== (base.site[s] ?? "") ||
        (cd.basalam[s] ?? "") !== (base.basalam[s] ?? "")
    );
  }

  async function saveCard(p: Product) {
    const cd = cardDrafts[p.slug];
    if (!cd || cardSaving[p.slug]) return;

    const nextSizePrice: Partial<Record<Size, number>> = {};
    const nextSizeStock: Partial<Record<Size, number>> = {};
    const nextBasalamSizeStock: Partial<Record<Size, number>> = {};

    for (const s of p.sizes) {
      const rawPrice = (cd.priceK[s] ?? "").trim();
      if (rawPrice !== "") {
        const computed = Math.round(Number(rawPrice) * 1000);
        if (!Number.isSafeInteger(computed) || computed < 0) {
          setCardError((prev) => ({ ...prev, [p.slug]: `قیمت سایز ${s} نامعتبر است.` }));
          return;
        }
        nextSizePrice[s] = computed;
      }

      const rawSite = (cd.site[s] ?? "").trim();
      if (rawSite !== "") {
        const n = Number(rawSite);
        if (!Number.isInteger(n) || n < 0) {
          setCardError((prev) => ({ ...prev, [p.slug]: `موجودی انبار عمده‌فروشی سایز ${s} نامعتبر است.` }));
          return;
        }
        nextSizeStock[s] = n;
      }

      const rawBasalam = (cd.basalam[s] ?? "").trim();
      if (rawBasalam !== "") {
        const n = Number(rawBasalam);
        if (!Number.isInteger(n) || n < 0) {
          setCardError((prev) => ({ ...prev, [p.slug]: `موجودی انبار باسلام سایز ${s} نامعتبر است.` }));
          return;
        }
        nextBasalamSizeStock[s] = n;
      }
    }

    setCardSaving((prev) => ({ ...prev, [p.slug]: true }));
    setCardError((prev) => {
      const next = { ...prev };
      delete next[p.slug];
      return next;
    });

    try {
      const res = await saveProductQuickEditsAction(p.slug, {
        sizePrice: nextSizePrice,
        sizeStock: nextSizeStock,
        basalamSizeStock: nextBasalamSizeStock,
      });

      if (!res.ok) {
        setCardError((prev) => ({ ...prev, [p.slug]: res.error }));
        return;
      }

      setItems((prev) =>
        prev.map((item) =>
          item.slug === p.slug
            ? {
                ...item,
                price: res.price,
                stock: res.stock,
                basalamStock: res.basalamStock,
                sizePrice: res.sizePrice,
                sizeStock: res.sizeStock,
                basalamSizeStock: res.basalamSizeStock,
              }
            : item
        )
      );

      setCardDrafts((prev) => {
        const next = { ...prev };
        delete next[p.slug];
        return next;
      });
      setCardSaved((prev) => ({ ...prev, [p.slug]: true }));
      setFeedback(`تغییرات «${p.color} (${p.model ?? p.code})» در دیتابیس ذخیره شد.`);
      setTimeout(() => {
        setCardSaved((prev) => {
          const next = { ...prev };
          delete next[p.slug];
          return next;
        });
      }, 2200);
    } catch {
      setCardError((prev) => ({ ...prev, [p.slug]: "خطا در ارتباط با دیتابیس. دوباره تلاش کنید." }));
    } finally {
      setCardSaving((prev) => {
        const next = { ...prev };
        delete next[p.slug];
        return next;
      });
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

  async function saveModal(e: React.FormEvent) {
    e.preventDefault();
    if (savingModal) return;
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

    setSavingModal(true);
    setEditorError("");
    try {
      const res = await upsertProductAction(nextProduct, editingSlug);
      if (!res.ok) {
        setEditorError(res.error);
        return;
      }
      const nextItems = editingSlug
        ? items.map((p) => (p.slug === editingSlug ? res.product : p))
        : [res.product, ...items];
      setItems(nextItems);
      discardCardDraft(res.product.slug);
      closeEditorModal();
      setFeedback(
        editingSlug
          ? `محصول «${res.product.name}» در دیتابیس ذخیره شد.`
          : `محصول «${res.product.name}» در دیتابیس ثبت شد.`
      );
    } catch {
      setEditorError("خطا در ارتباط با دیتابیس. دوباره تلاش کنید.");
    } finally {
      setSavingModal(false);
    }
  }

  const sortedProducts = items
    .slice()
    .sort((a, b) => (a.model ?? "Z").localeCompare(b.model ?? "Z") || a.code.localeCompare(b.code));

  const allRows: InventoryRow[] = sortedProducts.flatMap((p) =>
    p.sizes.map((size) => ({
      id: `${p.slug}::${size}`,
      sku: `${p.code}-${size}`,
      product: p,
      size,
      price: sizePrice(p, size),
      siteStock: p.sizeStock?.[size] ?? null,
      basalamStock: p.basalamSizeStock?.[size] ?? null,
      views: p.sizeViews?.[size] ?? 0,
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

  const groupedCards = (() => {
    const map = new Map<string, { product: Product; rows: InventoryRow[] }>();
    for (const r of rows) {
      const existing = map.get(r.product.slug);
      if (existing) existing.rows.push(r);
      else map.set(r.product.slug, { product: r.product, rows: [r] });
    }
    return [...map.values()];
  })();

  const matchingProducts = groupedCards.map((g) => g.product);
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
          <h1>{mode === "cards" ? "ویرایش سریع موجودی و قیمت" : "جدول حسابداری و موجودی"}</h1>
          <p>
            {mode === "cards"
              ? "قیمت (هزار تومان) و موجودی انبار عمده‌فروشی و انبار باسلام را تغییر دهید و روی ذخیره بزنید"
              : "لیست کامل تفکیک رنگ و سایز، موجودی دو انبار، آمار بازدید و خروجی اکسل"}
          </p>
        </div>
        <div className="inventory-export">
          <button type="button" className="button gold" onClick={openAddModal}>
            <Plus size={18} /> افزودن محصول
          </button>
          {mode === "table" && (
            <>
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
                <Download size={18} /> اکسل
              </button>
            </>
          )}
        </div>
      </div>

      <div className="inventory-toolbar">
        <label className="search-field">
          <Search size={19} />
          <input
            aria-label="جستجوی کالا"
            placeholder="جستجو: کد، مدل، رنگ یا سایز..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button type="button" aria-label="پاک کردن جستجو" onClick={() => setQuery("")}>
              <X size={18} />
            </button>
          )}
        </label>
        <div className="inventory-filters-row">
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
            aria-label="فیلتر انبار"
            value={channelFilter}
            onChange={(e) => setChannelFilter(e.target.value as "" | "site" | "basalam")}
          >
            <option value="">همه انبارها</option>
            <option value="site">موجود در انبار عمده</option>
            <option value="basalam">موجود در انبار باسلام</option>
          </select>
        </div>
      </div>

      <div className="inventory-bar">
        <div className="inventory-summary">
          <span>
            <b>{digits(mode === "cards" ? groupedCards.length : rows.length)}</b>{" "}
            {mode === "cards" ? "کالا" : "ردیف (رنگ × سایز)"}
          </span>
          <span className="summary-pill site">
            انبار عمده: <b>{digits(totalSiteStock)}</b>
          </span>
          <span className="summary-pill basalam">
            انبار باسلام: <b>{digits(totalBasalamStock)}</b>
          </span>
          {feedback && (
            <span className="inventory-feedback" role="status">
              {feedback}
            </span>
          )}
        </div>
      </div>

      <textarea hidden ref={fallback} readOnly className="inventory-copy-fallback" aria-label="متن قابل کپی" />

      {mode === "cards" ? (
        groupedCards.length ? (
          <div className="quick-cards-grid">
            {groupedCards.map(({ product: p, rows: pRows }) => {
              const baseDraft = initCardDraft(p);
              const cd = cardDrafts[p.slug] ?? baseDraft;
              const dirty = isCardDirty(p);
              const isSaving = Boolean(cardSaving[p.slug]);
              const isSaved = Boolean(cardSaved[p.slug]);
              const errMsg = cardError[p.slug];

              return (
                <article
                  key={p.slug}
                  className={`quick-card ${dirty ? "is-dirty" : ""} ${isSaved ? "is-saved" : ""}`}
                >
                  <QuickPhotoStage product={p} onEdit={() => openEditModal(p)} />

                  <div className="quick-card-head">
                    <div className="quick-card-info">
                      <div className="quick-card-title-row">
                        <h3>{modelName(p)}</h3>
                        <span className="quick-views-pill" title="کل بازدید این رنگ">
                          <Eye size={12} /> {digits(p.views ?? 0)}
                        </span>
                      </div>
                      <div className="quick-card-sub">
                        <span className="inv-swatch" style={{ background: swatch(p) }} />
                        <span>{p.color}</span>
                        <span className="quick-dot">·</span>
                        <span dir="ltr">{p.code}</span>
                      </div>
                    </div>
                  </div>

                  <div className="quick-matrix">
                    <div className="quick-matrix-head">
                      <span>سایز</span>
                      <span>قیمت (ه.ت)</span>
                      <span className="col-site">عمده</span>
                      <span className="col-basalam">باسلام</span>
                    </div>

                    {pRows.map((r) => {
                      const priceVal = cd.priceK[r.size] ?? "";
                      const siteVal = cd.site[r.size] ?? "";
                      const basalamVal = cd.basalam[r.size] ?? "";

                      const priceDirty = priceVal !== (baseDraft.priceK[r.size] ?? "");
                      const siteDirty = siteVal !== (baseDraft.site[r.size] ?? "");
                      const basalamDirty = basalamVal !== (baseDraft.basalam[r.size] ?? "");

                      return (
                        <div key={r.id} className="quick-matrix-row">
                          <a
                            href={`/products/${p.slug}?size=${encodeURIComponent(r.size.toLowerCase())}`}
                            target="_blank"
                            rel="noreferrer"
                            className="quick-size-pill"
                            dir="ltr"
                            title={`باز کردن سایز ${r.size} در سایت`}
                          >
                            <b>{r.size}</b>
                            <small dir="rtl">
                              <Eye size={10} /> {digits(r.views)}
                            </small>
                          </a>

                          <input
                            type="number"
                            min="0"
                            step="any"
                            inputMode="decimal"
                            dir="ltr"
                            className={`qm-input price ${priceDirty ? "dirty" : ""}`}
                            aria-label={`قیمت سایز ${r.size} به هزار تومان`}
                            placeholder="—"
                            value={priceVal}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) => updateCardField(p, "priceK", r.size, e.target.value)}
                          />

                          <input
                            type="number"
                            min="0"
                            step="1"
                            inputMode="numeric"
                            dir="ltr"
                            className={`qm-input site ${siteDirty ? "dirty" : ""}`}
                            aria-label={`انبار عمده‌فروشی سایز ${r.size}`}
                            placeholder="۰"
                            value={siteVal}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) => updateCardField(p, "site", r.size, e.target.value)}
                          />

                          <input
                            type="number"
                            min="0"
                            step="1"
                            inputMode="numeric"
                            dir="ltr"
                            className={`qm-input basalam ${basalamDirty ? "dirty" : ""}`}
                            aria-label={`انبار باسلام سایز ${r.size}`}
                            placeholder="۰"
                            value={basalamVal}
                            onFocus={(e) => e.currentTarget.select()}
                            onChange={(e) => updateCardField(p, "basalam", r.size, e.target.value)}
                          />
                        </div>
                      );
                    })}
                  </div>

                  {errMsg && (
                    <p className="quick-card-error" role="alert">
                      {errMsg}
                    </p>
                  )}

                  {(dirty || isSaved) && (
                    <div className="quick-card-foot">
                      {dirty ? (
                        <>
                          <button
                            type="button"
                            className="quick-save-btn"
                            disabled={isSaving}
                            onClick={() => saveCard(p)}
                          >
                            {isSaving ? (
                              <>
                                <Loader2 size={15} className="spin" /> در حال ذخیره...
                              </>
                            ) : (
                              <>
                                <Save size={15} /> ذخیره تغییرات
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            className="quick-cancel-btn"
                            disabled={isSaving}
                            onClick={() => discardCardDraft(p.slug)}
                            title="برگرداندن تغییرات"
                          >
                            <RotateCcw size={15} /> لغو
                          </button>
                        </>
                      ) : (
                        <span className="quick-saved-badge">
                          <Check size={15} /> ذخیره شد
                        </span>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        ) : (
          <p className="inventory-empty">کالایی مطابق جستجو یافت نشد.</p>
        )
      ) : (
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
                <th>عمده</th>
                <th>باسلام</th>
                <th>بازدید</th>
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
                    <td className="inv-name">
                      <a
                        href={`/products/${p.slug}?size=${encodeURIComponent(r.size.toLowerCase())}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inv-name-link"
                        title="باز کردن صفحه محصول با این سایز"
                      >
                        {modelName(p)}
                      </a>
                    </td>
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
                      <span className="inv-mobile-label">عمده: </span>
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
                    <td className="inv-views">
                      <span className="inv-mobile-label">بازدید: </span>
                      <span>{digits(r.views)}</span>
                    </td>
                    <td className="inv-actions">
                      <button
                        type="button"
                        title="ویرایش محصول"
                        aria-label={`ویرایش ${r.sku}`}
                        onClick={() => openEditModal(p, r.size)}
                      >
                        <Edit3 size={17} />
                      </button>
                      <button
                        type="button"
                        title="تصاویر کالا"
                        aria-label={`تصاویر ${r.sku}`}
                        disabled={!p.images.length}
                        onClick={() => openImages(p)}
                      >
                        <Images size={17} />
                        <small>{digits(p.images.length)}</small>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <p className="inventory-empty">کالایی مطابق جستجو یافت نشد.</p>}
        </div>
      )}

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
                  : "مشخصات، قیمت و موجودی انبار عمده‌فروشی و انبار باسلام را وارد کنید"}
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
              <legend>قیمت و موجودی هر سایز (انبار عمده و باسلام)</legend>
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
                  <span>انبار عمده</span>
                  <span>انبار باسلام</span>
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
                      aria-label={`انبار عمده‌فروشی سایز ${s}`}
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
                      aria-label={`انبار باسلام سایز ${s}`}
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
              <button className="button navy" type="submit" disabled={savingModal}>
                {savingModal ? "در حال ذخیره..." : editingSlug ? "ذخیره تغییرات" : "ثبت محصول"}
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
