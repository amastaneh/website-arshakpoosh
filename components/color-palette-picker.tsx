"use client";
import {useState} from "react";
import {Check,Plus,X} from "lucide-react";

export type PresetColor = { hex: string; label: string };

export const PRESET_COLORS: PresetColor[] = [
  { hex: "#15202d", label: "سرمه‌ای تیره" },
  { hex: "#172c42", label: "سرمه‌ای" },
  { hex: "#26394d", label: "سرمه‌ای روشن" },
  { hex: "#42566a", label: "آبی نفتی" },
  { hex: "#526d88", label: "آبی دودی" },
  { hex: "#7293af", label: "آبی طوسی" },
  { hex: "#78a9bd", label: "آبی روشن" },
  { hex: "#4295aa", label: "فیروزه‌ای" },
  { hex: "#4e9c9e", label: "فیروزه‌ای سبز" },
  { hex: "#a8c4bc", label: "نعنایی" },
  { hex: "#596453", label: "سبز یشمی" },
  { hex: "#62684a", label: "زیتونی" },
  { hex: "#232326", label: "مشکی" },
  { hex: "#434348", label: "ذغالی" },
  { hex: "#6b6f75", label: "طوسی تیره" },
  { hex: "#87929d", label: "طوسی" },
  { hex: "#b7b7b5", label: "طوسی روشن" },
  { hex: "#c1bdb3", label: "سنگی" },
  { hex: "#f5f4ee", label: "سفید" },
  { hex: "#f0e7d6", label: "عاجی" },
  { hex: "#e1d5b7", label: "کرم" },
  { hex: "#c4b492", label: "شنی" },
  { hex: "#b7a17e", label: "خاکی" },
  { hex: "#765c46", label: "قهوه‌ای روشن" },
  { hex: "#433a36", label: "قهوه‌ای تیره" },
  { hex: "#c6a044", label: "طلایی / خردلی" },
  { hex: "#ab3435", label: "قرمز" },
  { hex: "#7a2328", label: "زرشکی" },
];

const norm = (c: string) => c.trim().toLowerCase();

function labelFor(hex: string) {
  const found = PRESET_COLORS.find((p) => norm(p.hex) === norm(hex));
  return found ? found.label : hex.toUpperCase();
}

export function ColorPalettePicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (next: string[]) => void;
}) {
  const [custom, setCustom] = useState("#22364b");
  const selected = value.map(norm).filter((c) => /^#[0-9a-f]{6}$/.test(c));

  function toggle(hex: string) {
    const h = norm(hex);
    if (selected.includes(h)) onChange(selected.filter((c) => c !== h));
    else onChange([...selected, h]);
  }

  function addCustom() {
    const h = norm(custom);
    if (/^#[0-9a-f]{6}$/.test(h) && !selected.includes(h)) {
      onChange([...selected, h]);
    }
  }

  const previewBg =
    selected.length > 1
      ? `linear-gradient(135deg,${selected
          .flatMap((c, i) => [
            `${c} ${(i * 100) / selected.length}%`,
            `${c} ${((i + 1) * 100) / selected.length}%`,
          ])
          .join(",")})`
      : selected[0] ?? "#e8e5dc";

  return (
    <fieldset className="palette-picker">
      <legend>طیف رنگی محصول</legend>

      <div className="palette-selected-bar">
        <span className="palette-preview-disc" style={{ background: previewBg }} title="پیش‌نمایش ترکیب رنگ" />
        <div className="palette-selected-chips">
          {selected.length ? (
            selected.map((hex) => (
              <button
                key={hex}
                type="button"
                className="palette-chip"
                title="حذف این رنگ"
                onClick={() => toggle(hex)}
              >
                <i style={{ background: hex }} />
                <span>{labelFor(hex)}</span>
                <X size={13} />
              </button>
            ))
          ) : (
            <span className="small muted">هنوز رنگی انتخاب نشده — از لیست زیر کلیک کنید</span>
          )}
        </div>
      </div>

      <div className="palette-preset-grid" role="group" aria-label="لیست رنگ‌های آماده">
        {PRESET_COLORS.map((c) => {
          const active = selected.includes(norm(c.hex));
          return (
            <button
              key={c.hex}
              type="button"
              className={`palette-preset-btn ${active ? "active" : ""}`}
              aria-pressed={active}
              onClick={() => toggle(c.hex)}
              title={`${c.label} (${c.hex})`}
            >
              <span className="palette-preset-swatch" style={{ background: c.hex }}>
                {active && <Check size={12} strokeWidth={3} />}
              </span>
              <span>{c.label}</span>
            </button>
          );
        })}
      </div>

      <div className="palette-custom-row">
        <span className="small muted">رنگ دلخواه دیگر:</span>
        <input
          type="color"
          aria-label="انتخاب رنگ دلخواه"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
        <button type="button" className="palette-add-custom" onClick={addCustom}>
          <Plus size={14} /> افزودن رنگ
        </button>
      </div>
    </fieldset>
  );
}
