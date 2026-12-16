"use client";
import {useState} from "react";
import {Search, X} from "lucide-react";
import {categories,sizes,Product,Category,Size} from "@/lib/catalog";
import {ProductCard} from "./product-card";
export function CatalogFilters({products,initialCategory}:{products:Product[];initialCategory?:string}){
 const [category,setCategory]=useState<Category|"all">(categories.some(c=>c.id===initialCategory)?initialCategory as Category:"all");
 const [size,setSize]=useState<Size|"all">("all");
 const [query,setQuery]=useState("");
 const [inStock,setInStock]=useState(false);
 const filtered=products.filter(p=>(category==="all"||p.category===category)&&(size==="all"||p.sizes.includes(size))&&(!inStock||(!p.comingSoon&&p.stock>0))&&[p.name,p.code,p.color].join(" ").includes(query.trim()));
 function clear(){setCategory("all");setSize("all");setQuery("");setInStock(false)}
 return <><div className="filters"><label className="search-field"><Search size={20}/><input placeholder="جستجوی نام، رنگ یا کد محصول" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button onClick={()=>setQuery("")} aria-label="پاک کردن جستجو"><X size={18}/></button>}</label><div className="filter-scroll" aria-label="دسته‌بندی"><button className={category==="all"?"pill selected":"pill"} onClick={()=>setCategory("all")} aria-pressed={category==="all"}>همه</button>{categories.map(c=><button key={c.id} className={category===c.id?"pill selected":"pill"} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)}>{c.label}</button>)}</div><div className="size-filters"><span>سایز:</span><button className={size==="all"?"pill selected":"pill"} aria-pressed={size==="all"} onClick={()=>setSize("all")}>همه</button>{sizes.map(s=><button className={size===s?"pill selected":"pill"} aria-pressed={size===s} dir="ltr" key={s} onClick={()=>setSize(s)}>{s}</button>)}</div><div className="filter-bottom"><label><input type="checkbox" checked={inStock} onChange={e=>setInStock(e.target.checked)}/> فقط محصولات موجود</label><button onClick={clear}>پاک کردن فیلترها</button></div></div><p className="result-count" aria-live="polite">{filtered.length.toLocaleString("fa-IR")} محصول</p>{filtered.length?<div className="product-grid">{filtered.map(p=><ProductCard key={p.slug} product={p}/>)}</div>:<div className="empty-state"><Search size={36}/><h2>محصولی پیدا نشد</h2><button className="button navy" onClick={clear}>نمایش همه محصولات</button></div>}</>
}
