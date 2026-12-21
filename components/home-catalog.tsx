"use client";
import {useState} from "react";
import Link from "next/link";
import {ArrowLeft,Check,LayoutGrid} from "lucide-react";
import {categories,groupProducts,modelKey,type Category,type Product} from "@/lib/catalog";
import {ModelCard} from "./product-card";

export function HomeCatalog({products}:{products:Product[]}){
 const [selected,setSelected]=useState<Category|"all">("all");
 const ready=products.filter(p=>!p.comingSoon && p.images.length>0);
 const groups=groupProducts(ready);
 const visible=selected==="all"?groups:groups.filter(g=>g[0].category===selected);
 const tabs=[{id:"all" as const,label:"همه"},...categories];
 return <section className="home-models" id="home-products">
   <div className="section-heading model-section-head">
     <h2>مدل‌های ارشک‌پوش</h2>
     <Link href="/products">جستجوی پیشرفته <ArrowLeft size={16}/></Link>
   </div>
   <div className="home-category-tabs" role="group" aria-label="فیلتر دسته‌بندی محصولات">
     {tabs.map(t=>{const active=t.id===selected;const count=t.id==="all"?groups.length:groups.filter(g=>g[0].category===t.id).length;return <button type="button" key={t.id} aria-pressed={active} className={active?"active":""} onClick={()=>setSelected(t.id)}>{t.id==="all"&&<LayoutGrid size={16}/>}<span>{t.label}</span>{active&&<Check size={15}/>}<small>{count.toLocaleString("fa-IR")}</small></button>})}
   </div>
   <p className="sr-only" aria-live="polite">{visible.length.toLocaleString("fa-IR")} مدل · {visible.reduce((n,g)=>n+g.length,0).toLocaleString("fa-IR")} رنگ</p>
   {visible.length?<div className="product-grid">{visible.map(g=><ModelCard key={modelKey(g[0])} variants={g}/>)}</div>:<div className="empty-state"><LayoutGrid size={32}/><h2>به‌زودی در این دسته</h2><p>مدل‌های جدید این دسته به‌زودی به کاتالوگ اضافه می‌شوند.</p><button className="button navy" onClick={()=>setSelected("all")}>نمایش همه مدل‌ها</button></div>}
 </section>
}

