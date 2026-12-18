"use client";
import {useEffect,useRef,useState} from "react";
import {ProductGallery} from "./product-gallery";
import Link from "next/link";
import {ArrowRight, Phone, MessageSquareText, Ruler, Check, Share2} from "lucide-react";
import {available,categoryLabel,formatPrice,phone,priceRangeLabel,Product,Size,sizes,sizePrice,stockLabel,sizeAvailable} from "@/lib/catalog";
import {FabricSwatch} from "./product-card";
import {SizeTable} from "./size-table";
import {formatMeasurement,formatRange,pajamaMeasurements} from "@/lib/size-guide";
import {HomeReturnLink} from "./shell";

export function ProductDetail({product:p,variants=[]}:{product:Product;variants?:Product[]}){
 const [selected,setSelected]=useState<Size|null>(null);
 const measurements=selected&&p.category==="pajamas"?pajamaMeasurements[selected]:null;
 const [notice,setNotice]=useState("");
 const [guideOpen,setGuideOpen]=useState(false);
 const selector=useRef<HTMLDivElement>(null);
 const guide=useRef<HTMLDetailsElement>(null);
 const trackedRef=useRef<Set<string>>(new Set());

 function trackView(slug:string,size:Size|null){
  const key=`${slug}::${size??"default"}`;
  if(trackedRef.current.has(key))return;
  trackedRef.current.add(key);
  fetch(`/api/products/${encodeURIComponent(slug)}/view`,{
   method:"POST",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify({size}),
   keepalive:true,
  }).catch(()=>{});
 }

 useEffect(()=>{
  const raw=new URLSearchParams(window.location.search).get("size");
  const matched=raw?sizes.find(s=>s.toLowerCase()===raw.trim().toLowerCase())??null:null;
  if(matched&&sizeAvailable(p,matched)){
   setSelected(matched);
   const lower=matched.toLowerCase();
   if(raw!==lower){
    const url=new URL(window.location.href);
    url.searchParams.set("size",lower);
    window.history.replaceState(null,"",url.pathname+url.search+url.hash);
   }
   trackView(p.slug,matched);
  }else{
   const smallest=p.sizes.find(s=>sizeAvailable(p,s))??p.sizes[0]??null;
   trackView(p.slug,smallest);
  }
 },[p]);

 function selectSize(s:Size){
  const next=selected===s?null:s;
  setSelected(next);
  setNotice("");
  const url=new URL(window.location.href);
  if(next){
   url.searchParams.set("size",next.toLowerCase());
   trackView(p.slug,next);
  }else{
   url.searchParams.delete("size");
  }
  window.history.replaceState(null,"",url.pathname+url.search+url.hash);
 }

 function openGuide(){setGuideOpen(true);requestAnimationFrame(()=>guide.current?.scrollIntoView({behavior:"smooth",block:"nearest"}))}
 const activePrice=selected?sizePrice(p,selected):null;
 const body=`سلام، برای سفارش ${p.name} (مدل ${p.model??p.code}، کد ${p.code}، رنگ ${p.color}، سایز ${selected??"تعیین نشده"}${activePrice!==null?`، قیمت ${formatPrice(activePrice)}`:""}) پیام می‌دهم. لطفاً موجودی و قیمت را تأیید کنید.`;
 const sms=`sms:${phone}?body=${encodeURIComponent(body)}`;
 function requestSize(){setNotice("لطفاً ابتدا سایز خود را انتخاب کنید.");selector.current?.scrollIntoView({behavior:"smooth",block:"center"});selector.current?.querySelector("button")?.focus()}
 async function share(){try{if(navigator.share)await navigator.share({title:p.name,url:location.href});else{await navigator.clipboard.writeText(location.href);setNotice("لینک محصول کپی شد.")}}catch{}}

 return <>
  <div className="detail-top">
   <nav className="product-return-nav" aria-label="مسیر بازگشت">
    <HomeReturnLink/>
    <Link href="/products" className="product-list-return"><ArrowRight size={16}/> محصولات</Link>
   </nav>
   <button onClick={share} className="icon-button" aria-label="اشتراک‌گذاری محصول"><Share2 size={20}/></button>
  </div>
  <div className="detail-grid">
   <ProductGallery images={p.images}/>
   <div className="detail-info">
    <div className="detail-label">
     <span>{categoryLabel(p.category)} • <b dir="ltr">{p.code}</b></span>
     <span className={`status ${available(p)?"in-stock":"soon"}`}>{available(p)?<><Check size={15}/> موجود</>:stockLabel(p)}</span>
    </div>
    <h1>{p.name}</h1>
    <p className="detail-color">رنگ: {p.color}{p.model&&<> · مدل <b dir="ltr">{p.model}</b></>}{p.pattern&&<> · {p.pattern}</>}</p>
    {variants.length>1&&(
     <div className="variant-picker">
      <h2>انتخاب رنگ‌بندی</h2>
      <div>
       {variants.map(v=>{
        const href=selected&&sizeAvailable(v,selected)?`/products/${v.slug}?size=${encodeURIComponent(selected.toLowerCase())}`:`/products/${v.slug}`;
        return <Link key={v.slug} href={href} className={v.slug===p.slug?"active":""} aria-current={v.slug===p.slug?"page":undefined}><FabricSwatch product={v} active={v.slug===p.slug}/><span>{v.color}</span></Link>;
       })}
      </div>
     </div>
    )}
    {available(p)&&(
     <div className="size-selector" ref={selector}>
      <div className="section-heading">
       <h2>انتخاب سایز</h2>
       <button className="inline-size-guide" type="button" aria-expanded={guideOpen} aria-controls="product-size-guide" onClick={openGuide}><Ruler size={18}/> راهنمای سایز</button>
      </div>
      <div className="size-options">
       {p.sizes.map(s=><button key={s} type="button" dir="ltr" disabled={!sizeAvailable(p,s)} className={selected===s?"pill selected":"pill"} aria-pressed={selected===s} onClick={()=>selectSize(s)}>{s}</button>)}
      </div>
      {selected&&p.category==="pajamas"&&<p className="small muted mt-2" aria-live="polite">{measurements?`دور کمر ${formatRange(measurements.waist)} و قد شلوار ${formatMeasurement(measurements.length)} سانتی‌متر (با خطای ۲ تا ۳ سانتی‌متر).`:"برای دریافت اندازه دقیق این سایز با فروشگاه تماس بگیرید."}</p>}
      <p className="notice" aria-live="polite">{notice}</p>
     </div>
    )}
    {available(p)&&<div className="detail-price" aria-live="polite">{selected?formatPrice(sizePrice(p,selected)):priceRangeLabel(p)}</div>}
    <p className="detail-desc">{p.description}</p>
    {p.material&&<div className="material"><b>جنس: </b>{p.material}</div>}
    {available(p)&&(
     <details id="product-size-guide" ref={guide} open={guideOpen} onToggle={e=>setGuideOpen(e.currentTarget.open)} className="details-box">
      <summary><Ruler size={19}/> جدول راهنمای سایزبندی</summary>
      <SizeTable category={p.category} availableSizes={p.sizes}/>
     </details>
    )}
    <div className="detail-actions">
     <a className="button navy" href={`tel:${phone}`}><Phone size={20}/> {available(p)?"تماس برای سفارش":"تماس با فروشگاه"}</a>
     {available(p)?selected?<a className="button gold" href={sms}><MessageSquareText size={20}/> ارسال پیامک سفارش</a>:<button className="button gold" onClick={requestSize}><MessageSquareText size={20}/> ارسال پیامک سفارش</button>:<a className="button gold" href={`sms:${phone}?body=${encodeURIComponent("سلام، درباره موجودی "+p.name+" سؤال دارم.")}`}>اطلاع از موجودی جدید</a>}
    </div>
   </div>
  </div>
 </>;
}
