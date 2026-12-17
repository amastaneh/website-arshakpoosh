"use client";
import {useRef,useState} from "react";
import Image from "next/image";
import {Search,Copy,Download,Images,X,Check,ExternalLink} from "lucide-react";
import {Product,categories,categoryLabel,available} from "@/lib/catalog";

function swatch(p:Product){
 const colors=(p.colorPalette??[]).filter(c=>/^#[a-f0-9]{6}$/i.test(c));
 return colors.length>1?`linear-gradient(135deg,${colors.flatMap((c,i)=>[`${c} ${i*100/colors.length}%`,`${c} ${(i+1)*100/colors.length}%`]).join(",")})`:colors[0]??"#bbb";
}
const digits=(n:number)=>n.toLocaleString("fa-IR");
const modelName=(p:Product)=>[categoryLabel(p.category),p.pattern].filter(Boolean).join(" – ");
const normalize=(s:string)=>s.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\u200c\s-]+/g," ").trim();
const headings=["کد کالا","کد مدل","نام مدل","رنگ","قیمت واحد (تومان)","تعداد موجودی","لینک محصول","لینک تصاویر"];
function values(p:Product){return [p.code,p.model??"",modelName(p),p.color,String(p.price??""),String(p.stock??""),location.origin+"/products/"+p.slug,p.images.map(i=>location.origin+i.src).join(" | ")]}
const safe=(v:string)=>/^[=+\-@\t\r]/.test(v)?"'"+v:v;
const tsvCell=(v:string)=>safe(v).replace(/[\t\r\n]+/g," ");
const csvCell=(v:string)=>'"'+safe(v).replace(/"/g,'""')+'"';

export function InventoryList({products}:{products:Product[]}){
 const [query,setQuery]=useState(""),[category,setCategory]=useState(""),[stockOnly,setStockOnly]=useState(false);
 const [feedback,setFeedback]=useState(""),[copied,setCopied]=useState(""),[gallery,setGallery]=useState<Product|null>(null);
 const dialog=useRef<HTMLDialogElement>(null),fallback=useRef<HTMLTextAreaElement>(null);
 const rows=products.filter(p=>(!category||p.category===category)&&(!stockOnly||available(p))&&normalize(query).split(" ").every(q=>normalize([p.code,p.model,p.name,p.pattern,p.color].join(" ")).includes(q))).sort((a,b)=>(a.model??"Z").localeCompare(b.model??"Z")||a.code.localeCompare(b.code));
 const stock=rows.reduce((sum,p)=>sum+(p.stock??0),0),known=rows.every(p=>p.stock!==null);
 async function copy(text:string,id:string){
  try{await navigator.clipboard.writeText(text);setCopied(id);setFeedback("اطلاعات کپی شد.");}
  catch{if(fallback.current){fallback.current.value=text;fallback.current.hidden=false;fallback.current.focus();fallback.current.select();setFeedback("متن انتخاب شد؛ آن را کپی کنید.");}}
 }
 function exportCSV(){const body=[headings,...rows.map(values)].map(row=>row.map(csvCell).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob(["\uFEFF"+body],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="arshakpoosh-inventory.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function openImages(p:Product){setGallery(p);dialog.current?.showModal();}
 return <section className="inventory-page">
  <div className="inventory-heading"><div><h1>لیست کالا و موجودی</h1><p>خروجی حسابداری بر اساس اطلاعات منتشرشده فروشگاه</p></div><div className="inventory-export"><button className="button outline" onClick={()=>copy([headings,...rows.map(values)].map(row=>row.map(tsvCell).join("\t")).join("\n"),"all")} disabled={!rows.length}>{copied==="all"?<Check size={17}/>:<Copy size={17}/>} کپی جدول</button><button className="button navy" onClick={exportCSV} disabled={!rows.length}><Download size={18}/> CSV / Excel</button></div></div>
  <div className="inventory-warning">موجودی ثبت‌شده را پیش از استفاده حسابداری با شمارش واقعی تطبیق دهید.</div>
  <div className="inventory-toolbar"><label className="search-field"><Search size={19}/><input aria-label="جستجوی کالا" placeholder="جستجو: کد، نام یا رنگ" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="پاک کردن جستجو" onClick={()=>setQuery("")}><X size={18}/></button>}</label><select aria-label="دسته کالا" value={category} onChange={e=>setCategory(e.target.value)}><option value="">همه دسته‌ها</option>{categories.map(c=><option value={c.id} key={c.id}>{c.label}</option>)}</select><label className="inventory-stock-filter"><input type="checkbox" checked={stockOnly} onChange={e=>setStockOnly(e.target.checked)}/> فقط موجود</label></div>
  <div className="inventory-summary"><span><b>{digits(rows.length)}</b> ردیف کالا</span><span><b>{digits(stock)}{!known?" +":""}</b> عدد موجودی ثبت‌شده</span><span className="inventory-feedback" role="status">{feedback}</span></div>
  <textarea hidden ref={fallback} readOnly className="inventory-copy-fallback" aria-label="متن قابل کپی"/>
  <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>کد کالا</th><th>کد مدل</th><th>نام مدل</th><th>رنگ</th><th>قیمت (تومان)</th><th>تعداد</th><th>عملیات</th></tr></thead><tbody>
  {rows.map(p=><tr key={p.slug}><td className="inv-code" dir="ltr">{p.code}</td><td className="inv-model" dir="ltr">{p.model??"—"}</td><td className="inv-name">{modelName(p)}</td><td className="inv-color"><span className="inv-swatch" style={{background:swatch(p)}}/>{p.color}</td><td className="inv-price"><span className="inv-mobile-label">قیمت: </span>{p.price===null?"—":digits(p.price)}</td><td className="inv-stock"><span className="inv-mobile-label">تعداد: </span><span className={p.stock===0?"inv-zero":"inv-quantity"}>{p.stock===null?"—":digits(p.stock)}</span></td><td className="inv-actions"><button type="button" title="کپی ردیف" aria-label={`کپی ردیف ${p.code}`} onClick={()=>copy(values(p).map(tsvCell).join("\t"),p.slug)}>{copied===p.slug?<Check size={18}/>:<Copy size={18}/>}</button><button type="button" title="تصاویر کالا" aria-label={`تصاویر ${p.code}`} disabled={!p.images.length} onClick={()=>openImages(p)}><Images size={18}/><small>{digits(p.images.length)}</small></button></td></tr>)}
  </tbody></table>{!rows.length&&<p className="inventory-empty">کالایی مطابق جستجو یافت نشد.</p>}</div>
  <dialog className="inventory-dialog" ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><div className="inventory-dialog-inner"><div className="inventory-dialog-heading"><div><h2>تصاویر کالا</h2><p>{gallery?.code} · {gallery?.color}</p></div><button aria-label="بستن تصاویر" onClick={()=>dialog.current?.close()}><X size={22}/></button></div>{gallery&&<><a className="inventory-product-link" href={`/products/${gallery.slug}`} target="_blank" rel="noreferrer">صفحه محصول <ExternalLink size={15}/></a><div className="inventory-images">{gallery.images.map((img,i)=><div key={img.src}><Image src={img.src} alt={img.alt} width={100} height={100} quality={60}/><span>{digits(i+1)}. {img.alt}</span><a href={img.src} download title="دانلود تصویر" aria-label={`دانلود تصویر ${i+1}`}><Download size={20}/></a></div>)}</div></>}</div></dialog>
 </section>
}
