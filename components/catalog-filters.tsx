"use client";
import {useState} from "react";
import Link from "next/link";
import {Search, X, SlidersHorizontal, Check, ChevronDown, PackageOpen, LayoutGrid, ArrowDownUp} from "lucide-react";
import {categories,sizes,Product,Category,Size,groupProducts,available,sizeAvailable,modelKey,priceRange} from "@/lib/catalog";
import {ModelCard} from "./product-card";

const toggle=<T,>(values:T[],value:T)=>values.includes(value)?values.filter(v=>v!==value):[...values,value];
const normalize=(value:string)=>value.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\u200c\s-]+/g," ").trim();
function palette(colors:string[]=[]){
 const valid=colors.filter(c=>/^#[0-9a-f]{6}$/i.test(c));
 return valid.length>1?`conic-gradient(${valid.map((c,i)=>`${c} ${i*100/valid.length}% ${(i+1)*100/valid.length}%`).join(",")})`:valid[0]??"#bcb9b2";
}

export function CatalogFilters({products,initialCategory}:{products:Product[];initialCategory?:string}){
 const [category,setCategory]=useState<Category|"all">(categories.some(c=>c.id===initialCategory)?initialCategory as Category:"all");
 const [selectedSizes,setSizes]=useState<Size[]>([]);
 const [query,setQuery]=useState("");
 const [inStock,setInStock]=useState(false);
 const [model,setModel]=useState("");
 const [pattern,setPattern]=useState("");
 const [colors,setColors]=useState<string[]>([]);
 const [advanced,setAdvanced]=useState(true);
 const [showColors,setShowColors]=useState(false);
 const [colorQuery,setColorQuery]=useState("");
 const [sort,setSort]=useState("default");
 const base=products.filter(p=>category==="all"?p.images.length>0||available(p):p.category===category);
 const models=[...new Set(base.flatMap(p=>p.model?[p.model]:[]))].sort();
 const patterns=[...new Set(base.flatMap(p=>p.pattern?[p.pattern]:[]))];
 const colorOptions=[...new Map(base.map(p=>[p.color,p])).values()];
 const filtered=base.filter(p=>
  (!selectedSizes.length||selectedSizes.some(s=>sizeAvailable(p,s)))&&(!inStock||available(p))&&(!model||p.model===model)&&(!pattern||p.pattern===pattern)&&(!colors.length||colors.includes(p.color))&&normalize(query).split(" ").every(term=>normalize([p.name,p.code,p.color,p.colorKey,p.pattern,p.model].join(" ")).includes(term)));
 const groups=groupProducts(filtered);
 if(sort!=="default")groups.sort((a,b)=>{
   const price=(g:Product[])=>Math.min(...g.map(p=>priceRange(p,selectedSizes.length?selectedSizes:p.sizes)?.min??Infinity));
   const pa=price(a),pb=price(b);if(pa===pb)return 0;if(!Number.isFinite(pa))return 1;if(!Number.isFinite(pb))return -1;
   return sort==="low"?pa-pb:pb-pa;
 });
 const count=selectedSizes.length+colors.length+Number(!!model)+Number(!!pattern)+Number(inStock);
 const hasFilters=!!(count||query||category!=="all"||sort!=="default");
 function selectCategory(c:Category|"all"){setCategory(c);setModel("");setPattern("");setColors([]);setColorQuery("");setShowColors(false)}
 function clear(){selectCategory("all");setSizes([]);setQuery("");setInStock(false);setSort("default")}
 const categoryUnavailable=category!=="all"&&base.every(p=>!available(p))&&!query&&!count;
 return <>
 <section className="catalog-panel" aria-label="جستجو و فیلتر محصولات">
  <div className="catalog-search-row">
   <label className="search-field"><Search size={21}/><input aria-label="جستجوی محصولات" placeholder="جستجوی نام، رنگ یا کد محصول" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button type="button" onClick={()=>setQuery("")} aria-label="پاک کردن جستجو"><X size={18}/></button>}</label>
   <button type="button" className={`catalog-filter-toggle ${advanced?"active":""}`} aria-expanded={advanced} aria-controls="advanced-filters" onClick={()=>setAdvanced(!advanced)}><SlidersHorizontal size={20}/><span>فیلترها</span>{count>0&&<b>{count.toLocaleString("fa-IR")}</b>}<ChevronDown size={16}/></button>
  </div>
  <div className="catalog-category-tabs" role="group" aria-label="دسته‌بندی">
   <button className={category==="all"?"active":""} aria-pressed={category==="all"} onClick={()=>selectCategory("all")}><LayoutGrid size={16}/> همه</button>
   {categories.map(c=><button key={c.id} className={category===c.id?"active":""} aria-pressed={category===c.id} onClick={()=>selectCategory(c.id)}>{c.label}</button>)}
  </div>
  {advanced&&<div className="catalog-advanced" id="advanced-filters">
   <div className="catalog-size-group"><div className="catalog-field-heading"><span>سایز</span><small>انتخاب چند سایز</small></div><div className="catalog-size-options" role="group" aria-label="سایزهای مورد نظر">
   <button className={!selectedSizes.length?"active":""} aria-pressed={!selectedSizes.length} onClick={()=>setSizes([])}>همه</button>
   {sizes.map(s=><button key={s} dir="ltr" className={selectedSizes.includes(s)?"active":""} aria-pressed={selectedSizes.includes(s)} onClick={()=>setSizes(toggle(selectedSizes,s))}>{selectedSizes.includes(s)&&<Check size={15}/>} {s}</button>)}
   </div></div>
   <div className="catalog-advanced-grid">
    <label>مدل<select value={model} onChange={e=>setModel(e.target.value)}><option value="">همه مدل‌ها</option>{models.map(m=><option key={m}>{m}</option>)}</select></label>
    <label>طرح پارچه<select value={pattern} onChange={e=>setPattern(e.target.value)}><option value="">همه طرح‌ها</option>{patterns.map(m=><option key={m}>{m}</option>)}</select></label>
    <div className="catalog-color-control"><span>رنگ‌بندی</span><button className="catalog-color-trigger" onClick={()=>setShowColors(!showColors)} aria-expanded={showColors} aria-controls="catalog-colors"><span className="catalog-palette-stack">{(colors.length?colorOptions.filter(p=>colors.includes(p.color)):colorOptions).slice(0,3).map(p=><i key={p.color} className="palette-disc" style={{background:palette(p.colorPalette)}}/>)}</span><span>{colors.length?`${colors.length.toLocaleString("fa-IR")} رنگ انتخاب‌شده`:"همه رنگ‌ها"}</span><ChevronDown size={17}/></button></div>
   </div>
   {showColors&&<div id="catalog-colors" className="catalog-color-panel"><div className="catalog-color-top"><label className="search-field"><Search size={17}/><input aria-label="جستجوی رنگ" placeholder="جستجوی رنگ" value={colorQuery} onChange={e=>setColorQuery(e.target.value)}/></label><button onClick={()=>setColors([])}>همه رنگ‌ها</button><button aria-label="بستن رنگ‌ها" onClick={()=>setShowColors(false)}><X size={20}/></button></div><div className="catalog-color-options">{colorOptions.filter(p=>normalize(p.color).includes(normalize(colorQuery))).map(p=><button key={p.color} className={colors.includes(p.color)?"active":""} aria-pressed={colors.includes(p.color)} onClick={()=>setColors(toggle(colors,p.color))}><i className="palette-disc" style={{background:palette(p.colorPalette)}}/><span>{p.color}</span>{colors.includes(p.color)&&<Check size={16}/>}</button>)}</div></div>}
   <div className="catalog-filter-foot"><label className="catalog-stock-toggle"><input type="checkbox" checked={inStock} onChange={e=>setInStock(e.target.checked)}/><span className="switch-track"/><span>فقط محصولات موجود</span></label>{hasFilters&&<button className="catalog-reset" onClick={clear}><X size={15}/> پاک کردن فیلترها</button>}</div>
  </div>}
 </section>
 <div className="catalog-results"><p aria-live="polite">{categoryUnavailable?"بدون موجودی":<>{groups.length.toLocaleString("fa-IR")} مدل <span>·</span> {filtered.length.toLocaleString("fa-IR")} گزینه</>}</p><label><ArrowDownUp size={17}/><select aria-label="ترتیب نمایش" value={sort} onChange={e=>setSort(e.target.value)}><option value="default">ترتیب پیش‌فرض</option><option value="low">ارزان‌ترین</option><option value="high">گران‌ترین</option></select></label></div>
 {categoryUnavailable?<div className="empty-state"><PackageOpen size={36}/><h2>فعلاً ناموجود</h2><p>برای اطلاع از موجودی جدید با ما در ارتباط باشید.</p><Link href="/contact" className="button navy">ارتباط با فروشگاه</Link></div>:filtered.length?<div className="product-grid">{groups.map(group=><ModelCard key={modelKey(group[0])} variants={group}/>)}</div>:<div className="empty-state"><Search size={36}/><h2>محصولی پیدا نشد</h2><p>فیلترها را تغییر دهید و دوباره جستجو کنید.</p><button className="button navy" onClick={clear}>نمایش همه محصولات</button></div>}
 </>
}
