"use client";
import {useRef,useState,useEffect} from "react";
import Image from "next/image";
import {Search,Copy,Download,Images,X,Check,ExternalLink,Edit3} from "lucide-react";
import {Product,categories,categoryLabel,sizes,Size,sizePrice,siteSizeStock,basalamSizeStock,sku,readInventoryDraft,inventoryDraftKey,inventoryTotal} from "@/lib/catalog";

function swatch(p:Product){
 const colors=(p.colorPalette??[]).filter(c=>/^#[a-f0-9]{6}$/i.test(c));
 return colors.length>1?`linear-gradient(135deg,${colors.flatMap((c,i)=>[`${c} ${i*100/colors.length}%`,`${c} ${(i+1)*100/colors.length}%`]).join(",")})`:colors[0]??"#bbb";
}
const digits=(n:number)=>n.toLocaleString("fa-IR");
const modelName=(p:Product)=>[categoryLabel(p.category),p.pattern].filter(Boolean).join(" – ");
const normalize=(s:string)=>s.toLowerCase().replace(/ي/g,"ی").replace(/ك/g,"ک").replace(/[\u200c\s-]+/g," ").trim();
const headings=["کد کالا (SKU)","کد مدل","نام مدل","رنگ","سایز","قیمت واحد (تومان)","موجودی سایت","موجودی باسلام","لینک محصول","لینک تصاویر"];
type Row={p:Product;s:Size;id:string;price:number|null;site:number|null;basalam:number|null};
function values({p,s,id,price,site,basalam}:Row){return [id,p.model??"",modelName(p),p.color,s,String(price??""),String(site??""),String(basalam??""),location.origin+"/products/"+p.slug,p.images.map(i=>location.origin+i.src).join(" | ")]}
const safe=(v:string)=>/^[=+\-@\t\r]/.test(v)?"'"+v:v;
const tsvCell=(v:string)=>safe(v).replace(/[\t\r\n]+/g," ");
const csvCell=(v:string)=>'"'+safe(v).replace(/"/g,'""')+'"';

export function InventoryList({products}:{products:Product[]}){
 const [query,setQuery]=useState(""),[category,setCategory]=useState(""),[channel,setChannel]=useState(""),[size,setSize]=useState(""),[draft,setDraft]=useState<Product[]|null>(null),[source,setSource]=useState("published");
 useEffect(()=>{setDraft(readInventoryDraft())},[]);
 const [edit,setEdit]=useState<Row|null>(null),[editPrice,setEditPrice]=useState(""),[editSite,setEditSite]=useState(""),[editBasalam,setEditBasalam]=useState(""),[editError,setEditError]=useState("");
 const editDialog=useRef<HTMLDialogElement>(null);
 const [feedback,setFeedback]=useState(""),[copied,setCopied]=useState(""),[gallery,setGallery]=useState<Product|null>(null);
 const dialog=useRef<HTMLDialogElement>(null),fallback=useRef<HTMLTextAreaElement>(null);
 const base=source==="draft"&&draft?draft:products;
 const rows:Row[]=base.flatMap(p=>p.sizes.map(s=>({p,s,id:sku(p,s),price:sizePrice(p,s),site:siteSizeStock(p,s),basalam:basalamSizeStock(p,s)}))).filter(({p,s,id,site,basalam})=>(!category||p.category===category)&&(!size||s===size)&&(!channel||(channel==="site"?!p.comingSoon&&(site??0)>0:channel==="basalam"?(basalam??0)>0:site===null||basalam===null))&&normalize(query).split(" ").every(q=>normalize([id,p.model,p.name,p.pattern,p.color].join(" ")).includes(q))).sort((a,b)=>(a.p.model??"Z").localeCompare(b.p.model??"Z")||a.p.code.localeCompare(b.p.code)||sizes.indexOf(a.s)-sizes.indexOf(b.s));
 const summary=(key:"site"|"basalam")=>{const known=rows.filter(r=>r[key]!==null);return known.length?digits(known.reduce((sum,r)=>sum+(r[key]??0),0))+(known.length<rows.length?" + "+digits(rows.length-known.length)+" نامشخص":""):"نامشخص"};
 const legacy=base.filter(p=>p.stock!==null&&p.stock>0&&!p.sizes.every(s=>p.sizeStock?.[s]!==undefined));
 function startEdit(r:Row){setEdit(r);setEditPrice(String(r.price??""));setEditSite(String(r.site??""));setEditBasalam(String(r.basalam??""));setEditError("");editDialog.current?.showModal()}
 function saveEdit(e:React.FormEvent){e.preventDefault();if(!edit)return;
   const parse=(v:string)=>v.trim()===""?null:Number(v);
   const price=parse(editPrice),site=parse(editSite),basalam=parse(editBasalam);
   if([price,site,basalam].some(v=>v!==null&&(!Number.isSafeInteger(v)||v<0))){setEditError("فقط عدد صحیح غیرمنفی وارد کنید.");return}
   const current=draft??products;
   const existing=current.find(p=>p.slug===edit.p.slug);
   if(!existing||!existing.sizes.includes(edit.s)){setEditError("این سایز در پیش‌نویس حذف شده است؛ ابتدا پیش‌نویس را بررسی کنید.");return}
   const next=current.map(p=>{
    if(p.slug!==edit.p.slug)return p;
    const s=edit.s,sizeStock={...p.sizeStock},basalamSizeStock={...p.basalamSizeStock},sizePrices=Object.fromEntries(p.sizes.map(s=>[s,sizePrice(p,s)]));
    sizeStock[s]=site;
    basalamSizeStock[s]=basalam;
    sizePrices[s]=price;

    const known=Object.values(sizePrices).filter((v):v is number=>v!==null);
    return {...p,sizeStock,basalamSizeStock,sizePrice:sizePrices,price:known.length?Math.min(...known):null,stock:inventoryTotal(p.sizes,sizeStock,p.sizes,p.sizeStock,p.stock),basalamStock:inventoryTotal(p.sizes,basalamSizeStock)};
   });
   try{localStorage.setItem(inventoryDraftKey,JSON.stringify(next));setDraft(next);setSource("draft");setFeedback("در پیش‌نویس ذخیره شد. برای انتشار، فایل JSON را از مدیریت محصولات دانلود کنید.");editDialog.current?.close()}catch{setEditError("امکان ذخیره روی دستگاه وجود ندارد.")}
 }
 async function copy(text:string,id:string){
  try{await navigator.clipboard.writeText(text);setCopied(id);setFeedback("اطلاعات کپی شد.");}
  catch{if(fallback.current){fallback.current.value=text;fallback.current.hidden=false;fallback.current.focus();fallback.current.select();setFeedback("متن انتخاب شد؛ آن را کپی کنید.");}}
 }
 function exportCSV(){const body=[headings,...rows.map(values)].map(row=>row.map(csvCell).join(",")).join("\r\n");const url=URL.createObjectURL(new Blob(["\uFEFF"+body],{type:"text/csv;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="arshakpoosh-inventory.csv";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 function exportDraft(){if(!draft)return;const url=URL.createObjectURL(new Blob([JSON.stringify(draft,null,2)+"\n"],{type:"application/json;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="products.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
 function openImages(p:Product){setGallery(p);dialog.current?.showModal();}
 return <section className="inventory-page">
  <div className="inventory-heading"><div><h1>لیست کالا و موجودی</h1><p>هر مدل، رنگ و سایز یک ردیف مستقل</p></div><div className="inventory-export"><button className="button outline" onClick={()=>copy([headings,...rows.map(values)].map(row=>row.map(tsvCell).join("\t")).join("\n"),"all")} disabled={!rows.length}>{copied==="all"?<Check size={17}/>:<Copy size={17}/>} کپی جدول</button><button className="button navy" onClick={exportCSV} disabled={!rows.length}><Download size={18}/> CSV / Excel</button>{source==="draft"&&draft&&<button className="button gold" onClick={exportDraft}><Download size={18}/> JSON</button>}</div></div>
  <div className="inventory-warning">عدد صفر یعنی ناموجود؛ خط تیره یعنی نامشخص. موجودی باسلام فقط ثبت داخلی است.{legacy.length>0&&<> موجودی قبلی {digits(legacy.length)} رنگ هنوز به سایز تفکیک نشده است.</>}</div>
  <div className="inventory-toolbar"><label className="search-field"><Search size={19}/><input aria-label="جستجوی کالا" placeholder="جستجو: کد، نام یا رنگ" value={query} onChange={e=>setQuery(e.target.value)}/>{query&&<button aria-label="پاک کردن جستجو" onClick={()=>setQuery("")}><X size={18}/></button>}</label><select aria-label="دسته کالا" value={category} onChange={e=>setCategory(e.target.value)}><option value="">همه دسته‌ها</option>{categories.map(c=><option value={c.id} key={c.id}>{c.label}</option>)}</select><select aria-label="سایز" value={size} onChange={e=>setSize(e.target.value)}><option value="">همه سایزها</option>{sizes.map(s=><option key={s}>{s}</option>)}</select><select aria-label="فیلتر موجودی" value={channel} onChange={e=>setChannel(e.target.value)}><option value="">همه موجودی‌ها</option><option value="site">موجود در سایت</option><option value="basalam">موجود در باسلام</option><option value="unknown">موجودی نامشخص</option></select><select aria-label="منبع داده" value={source} onChange={e=>setSource(e.target.value)}><option value="published">نسخه منتشرشده</option>{draft&&<option value="draft">پیش‌نویس این دستگاه</option>}</select></div>
  <div className="inventory-summary"><span><b>{digits(rows.length)}</b> ردیف کالا</span><span>سایت: <b>{summary("site")}</b></span><span>باسلام: <b>{summary("basalam")}</b></span><span className="inventory-feedback" role="status">{feedback}</span></div>
  <textarea hidden ref={fallback} readOnly className="inventory-copy-fallback" aria-label="متن قابل کپی"/>
  <div className="inventory-table-wrap"><table className="inventory-table"><thead><tr><th>کد کالا</th><th>کد مدل</th><th>نام مدل</th><th>رنگ</th><th>سایز</th><th>قیمت (تومان)</th><th>سایت</th><th>باسلام</th><th>عملیات</th></tr></thead><tbody>
  {rows.map(r=>{const {p,s,id,price,site,basalam}=r;return <tr key={id}><td className="inv-code" dir="ltr">{id}</td><td className="inv-model" dir="ltr">{p.model??"—"}</td><td className="inv-name">{modelName(p)}</td><td className="inv-color"><span className="inv-swatch" style={{background:swatch(p)}}/>{p.color}</td><td className="inv-size" dir="ltr">{s}</td><td className="inv-price"><span className="inv-mobile-label">قیمت: </span>{price===null?"—":digits(price)}</td><td className="inv-stock"><span className="inv-mobile-label">سایت: </span><span className={site===null?"inv-unknown":site===0?"inv-zero":"inv-quantity"}>{site===null?"—":digits(site)}</span></td><td className="inv-basalam-stock"><span className="inv-mobile-label">باسلام: </span><span className={basalam===null?"inv-unknown":basalam===0?"inv-zero":"inv-quantity"}>{basalam===null?"—":digits(basalam)}</span></td><td className="inv-actions"><button type="button" title="ویرایش سایز" aria-label={`ویرایش ${id}`} onClick={()=>startEdit(r)}><Edit3 size={17}/></button><button type="button" title="کپی ردیف" aria-label={`کپی ردیف ${id}`} onClick={()=>copy(values(r).map(tsvCell).join("\t"),id)}>{copied===id?<Check size={18}/>:<Copy size={18}/>}</button><button type="button" title="تصاویر کالا" aria-label={`تصاویر ${p.code}`} disabled={!p.images.length} onClick={()=>openImages(p)}><Images size={18}/><small>{digits(p.images.length)}</small></button></td></tr>})}
  </tbody></table>{!rows.length&&<p className="inventory-empty">کالایی مطابق جستجو یافت نشد.</p>}</div>
  <dialog className="inventory-dialog" ref={editDialog}><div className="inventory-dialog-inner"><div className="inventory-dialog-heading"><div><h2>ویرایش قیمت و موجودی</h2><p dir="ltr">{edit?.id}</p></div><button type="button" aria-label="بستن" onClick={()=>editDialog.current?.close()}><X size={22}/></button></div><form className="sku-edit-form" onSubmit={saveEdit}><label>قیمت (تومان)<input inputMode="numeric" type="number" min="0" step="1" value={editPrice} onChange={e=>setEditPrice(e.target.value)}/></label><label>موجودی سایت<input inputMode="numeric" type="number" min="0" step="1" value={editSite} onChange={e=>setEditSite(e.target.value)}/></label><label>موجودی باسلام<input inputMode="numeric" type="number" min="0" step="1" value={editBasalam} onChange={e=>setEditBasalam(e.target.value)}/></label><p className="small muted">خالی = نامشخص. ذخیره در پیش‌نویس این دستگاه.</p>{editError&&<p role="alert">{editError}</p>}<button type="submit" className="button navy">ذخیره</button></form></div></dialog>
  <dialog className="inventory-dialog" ref={dialog} onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}><div className="inventory-dialog-inner"><div className="inventory-dialog-heading"><div><h2>تصاویر کالا</h2><p>{gallery?.code} · {gallery?.color}</p></div><button aria-label="بستن تصاویر" onClick={()=>dialog.current?.close()}><X size={22}/></button></div>{gallery&&<><a className="inventory-product-link" href={`/products/${gallery.slug}`} target="_blank" rel="noreferrer">صفحه محصول <ExternalLink size={15}/></a><div className="inventory-images">{gallery.images.map((img,i)=><div key={img.src}><Image src={img.src} alt={img.alt} width={100} height={100} quality={60}/><span>{digits(i+1)}. {img.alt}</span><a href={img.src} download title="دانلود تصویر" aria-label={`دانلود تصویر ${i+1}`}><Download size={20}/></a></div>)}</div></>}</div></dialog>
 </section>
}
