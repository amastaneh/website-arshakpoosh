"use client";
import {useState} from "react";
import {Search, X} from "lucide-react";
import {categories,sizes,Product,Category,Size,groupProducts,available,sizeAvailable} from "@/lib/catalog";
import {ModelCard} from "./product-card";
export function CatalogFilters({products,initialCategory}:{products:Product[];initialCategory?:string}){
 const [category,setCategory]=useState<Category|"all">(categories.some(c=>c.id===initialCategory)?initialCategory as Category:"all");
 const [size,setSize]=useState<Size|"all">("all");
 const [query,setQuery]=useState("");
 const [inStock,setInStock]=useState(false);
 const [model,setModel]=useState("");const [pattern,setPattern]=useState("");const [color,setColor]=useState("");
 const models=[...new Set(products.flatMap(p=>p.model?[p.model]:[]))].sort();
 const patterns=[...new Set(products.flatMap(p=>p.pattern?[p.pattern]:[]))];
 const colors=[...new Set(products.map(p=>p.color))];

 const filtered=products.filter(p=>(category==="all"||p.category===category)&&(size==="all"||sizeAvailable(p,size))&&(!inStock||available(p))&&(!model||p.model===model)&&(!pattern||p.pattern===pattern)&&(!color||p.color===color)&&[p.name,p.code,p.color,p.colorKey,p.pattern,p.model].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 function clear(){setCategory("all");setSize("all");setQuery("");setInStock(false);setModel("");setPattern("");setColor("")}
 return <><div className="filters"><label className="search-field"><Search size={20}/><input placeholder="جستجوی نام، رنگ یا کد محصول" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button onClick={()=>setQuery("")} aria-label="پاک کردن جستجو"><X size={18}/></button>}</label><div className="filter-scroll" aria-label="دسته‌بندی"><button className={category==="all"?"pill selected":"pill"} onClick={()=>setCategory("all")} aria-pressed={category==="all"}>همه</button>{categories.map(c=><button key={c.id} className={category===c.id?"pill selected":"pill"} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)}>{c.label}</button>)}</div><div className="size-filters"><span>سایز:</span><button className={size==="all"?"pill selected":"pill"} aria-pressed={size==="all"} onClick={()=>setSize("all")}>همه</button>{sizes.map(s=><button className={size===s?"pill selected":"pill"} aria-pressed={size===s} dir="ltr" key={s} onClick={()=>setSize(s)}>{s}</button>)}</div><div className="variant-filters"><label>مدل<select value={model} onChange={e=>setModel(e.target.value)}><option value="">همه مدل‌ها</option>{models.map(m=><option key={m}>{m}</option>)}</select></label><label>طرح<select value={pattern} onChange={e=>setPattern(e.target.value)}><option value="">همه طرح‌ها</option>{patterns.map(m=><option key={m}>{m}</option>)}</select></label><label>رنگ<select value={color} onChange={e=>setColor(e.target.value)}><option value="">همه رنگ‌ها</option>{colors.map(m=><option key={m}>{m}</option>)}</select></label></div><div className="filter-bottom"><label><input type="checkbox" checked={inStock} onChange={e=>setInStock(e.target.checked)}/> فقط محصولات موجود</label><button onClick={clear}>پاک کردن فیلترها</button></div></div><p className="result-count" aria-live="polite">{groupProducts(filtered).length.toLocaleString("fa-IR")} مدل · {filtered.length.toLocaleString("fa-IR")} گزینه</p>{filtered.length?<div className="product-grid">{groupProducts(filtered).map(group=><ModelCard key={group[0].slug} variants={group}/>)}</div>:<div className="empty-state"><Search size={36}/><h2>محصولی پیدا نشد</h2><button className="button navy" onClick={clear}>نمایش همه محصولات</button></div>}</>
}
