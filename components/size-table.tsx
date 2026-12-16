import {sizes, type Category, type Size} from "@/lib/catalog";
import {formatMeasurement,formatRange,pajamaMeasurements} from "@/lib/size-guide";

export function SizeTable({category = "pajamas", availableSizes = sizes}: {
  category?: Category;
  availableSizes?: readonly Size[];
}) {
  if (category !== "pajamas" || availableSizes.length === 0) {
    return <p className="muted small mt-3">جدول اندازه‌های این محصول هنوز تأیید نشده است. برای انتخاب سایز مناسب با فروشگاه تماس بگیرید.</p>;
  }
  return (
    <div className="size-table-wrap">
      <p className="muted small">همه اندازه‌ها به سانتی‌متر هستند.</p>
      <table className="size-table measurement-table" aria-label="جدول سایزبندی بیژامه نخی به سانتی‌متر">
        <thead><tr><th scope="col">سایز</th><th scope="col">قد</th><th scope="col">دور کمر</th><th scope="col">دور باسن</th><th scope="col">دور ران</th><th scope="col">فاق</th></tr></thead>
        <tbody>{availableSizes.map(s => {
          const m = pajamaMeasurements[s];
          return <tr key={s}><th scope="row" dir="ltr">{s}</th>{m
            ? <><td>{formatMeasurement(m.length)}</td><td>{formatRange(m.waist)}</td><td>{formatMeasurement(m.hips)}</td><td>{formatMeasurement(m.thigh)}</td><td>{formatMeasurement(m.rise)}</td></>
            : <td colSpan={5}>نیاز به تأیید</td>}</tr>;
        })}</tbody>
      </table>
      <p className="muted small mt-3">لطفاً ۲ تا ۳ سانتی‌متر خطای اندازه‌گیری در نظر بگیرید. اندازه‌های 5XL هنوز تأیید نشده‌اند؛ پیش از سفارش با فروشگاه هماهنگ کنید.</p>
    </div>
  );
}
