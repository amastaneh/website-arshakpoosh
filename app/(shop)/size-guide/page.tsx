import {Ruler,Phone} from "lucide-react";
import {SizeTable} from "@/components/size-table";
import {phone} from "@/lib/catalog";
export const metadata={title:"راهنمای سایزبندی"};
export default function SizeGuide(){return <div className="wrap inner-page narrow"><div className="page-heading"><h1>راهنمای سایزبندی</h1><p>انتخاب سایز درست، برای راحتی بیشتر.</p></div><section className="info-panel"><Ruler size={34}/><h2>چطور اندازه بگیریم؟</h2><ol className="steps"><li><b>دور کمر</b><p>متر را در محل قرارگیری کمر شلوار، بدون کشیدن بیش از حد، دور بدن بگیرید.</p></li><li><b>قد شلوار</b><p>از بالای کمر تا محل دلخواه پایین شلوار اندازه بگیرید.</p></li><li><b>یک لباس راحت را مقایسه کنید</b><p>لباسی که تن‌خور مناسبی دارد را روی سطح صاف گذاشته و اندازه بگیرید.</p></li></ol></section><section className="info-panel"><h2>جدول سایزبندی</h2><SizeTable/><a className="button navy" href={`tel:${phone}`}><Phone size={18}/> مشاوره انتخاب سایز</a></section></div>}
