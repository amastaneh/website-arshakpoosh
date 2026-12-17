import {Ruler,Phone} from "lucide-react";
import {SizeInstructions} from "@/components/size-instructions";
import {SizeTable} from "@/components/size-table";
import {phone} from "@/lib/catalog";
export const metadata={title:"راهنمای سایزبندی"};
export default function SizeGuide(){return <div className="wrap inner-page narrow"><div className="page-heading"><h1>راهنمای سایزبندی</h1><p>انتخاب سایز درست، برای راحتی بیشتر.</p></div><section className="info-panel"><h2>جدول سایزبندی بیژامه نخی</h2><SizeTable/><a className="button navy" href={`tel:${phone}`}><Phone size={18}/> مشاوره انتخاب سایز</a></section><section className="info-panel"><h2>شلوار راحتی مردانه</h2><SizeTable category="lounge"/><a className="button navy" href={`tel:${phone}`}><Phone size={18}/> مشاوره انتخاب سایز</a></section><section className="info-panel"><Ruler size={34}/><h2>چطور اندازه بگیریم؟</h2><SizeInstructions/></section></div>}

