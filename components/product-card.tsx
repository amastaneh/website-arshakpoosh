"use client";
import {useState} from "react";
import Image from "next/image";
import Link from "next/link";
import {ArrowLeft,Check} from "lucide-react";
import {Product,available,displayProductPrice,productImage,stockLabel,categoryLabel,fabricPreview} from "@/lib/catalog";

export function FabricSwatch({product:p,active=false}:{product:Product;active?:boolean}){
 const preview=fabricPreview(p);
 return <span className={`fabric-swatch ${preview.isDetail?"":"fabric-swatch-crop"}`}>
   <Image src={preview.src} alt="" fill sizes="(max-width: 640px) 48px, 88px" quality={55} />
   {active&&<span className="fabric-check"><Check size={13} strokeWidth={3}/></span>}
 </span>;
}

export function ProductCard({product}:{product:Product}) {return <ModelCard variants={[product]}/>}

export function ModelCard({variants}:{variants:Product[]}) {
 const [chosen,setChosen]=useState(variants[0]?.slug);
 const p=variants.find(v=>v.slug===chosen)??variants[0];
 if(!p)return null;
 const href=`/products/${p.slug}`;
 const title=p.model?p.pattern??categoryLabel(p.category):p.name;
 return <article className="model-card model-card-v2">
   <Link className="model-image" href={href} aria-label={`مشاهده ${p.name}`}>
     <Image key={p.images[0]?.src} src={productImage(p)} alt={p.images[0]?.alt??p.name} fill sizes="(max-width: 639px) 45vw, (max-width: 899px) 30vw, (max-width: 1199px) 24vw, 269px" quality={65} className="model-main-photo"/>
     {p.model&&<span className="model-image-code" dir="ltr">{p.model}</span>}
     <span className={`model-stock ${available(p)?"is-available":p.comingSoon?"is-soon":"is-neutral"}`}>{stockLabel(p)}</span>
   </Link>
   <div className="model-card-content">
     <Link href={href} className="model-heading"><h3>{title}</h3>{p.model&&<small>{categoryLabel(p.category)} مردانه</small>}</Link>
     <div className="model-variant-controls">
       <div className="model-color-header"><span>رنگ‌بندی</span><span>{variants.length.toLocaleString("fa-IR")} رنگ</span></div>
       <div className="model-swatches" role="group" aria-label={`رنگ‌بندی ${p.model??p.name}`}>
         {variants.map(v=><button key={v.slug} type="button" className={`model-swatch-btn ${v.slug===p.slug?"selected":""}`} aria-pressed={v.slug===p.slug} title={v.color} aria-label={v.color} onClick={()=>setChosen(v.slug)}><FabricSwatch product={v} active={v.slug===p.slug}/></button>)}
       </div>
       <p className="model-selected-color" aria-live="polite">{p.color}</p>
     </div>
     <div className="model-card-meta">
       <span className="model-size" dir="ltr">{p.sizes.length?p.sizes[0]+(p.sizes.length>1?" – "+p.sizes.at(-1):""):"—"}</span>
       <strong className="model-price">{available(p)?displayProductPrice(p):stockLabel(p)}</strong>
     </div>
     <Link className="model-view" href={href} aria-label={`جزئیات ${p.name}`}>{available(p)?"مشاهده و انتخاب سایز":"مشاهده جزئیات"} <ArrowLeft size={16}/></Link>
   </div>
 </article>
}

