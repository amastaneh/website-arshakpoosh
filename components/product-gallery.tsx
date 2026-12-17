"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {ChevronLeft,ChevronRight,Maximize2,Minus,Plus,X} from "lucide-react";
type Photo={src:string;alt:string};
export function ProductGallery({images}:{images:Photo[]}){
 const photos=images.length?images:[{src:"/images/placeholder.webp",alt:"در حال عکسبرداری"}];
 const [current,setCurrent]=useState(0),[zoomed,setZoomed]=useState(false),[magnified,setMagnified]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),start=useRef<number|null>(null),pan=useRef<HTMLDivElement>(null);
 const move=(step:number)=>{setCurrent(i=>(i+step+photos.length)%photos.length);setMagnified(false)};
 useEffect(()=>{const el=dialog.current;if(zoomed&&el&&!el.open)el.showModal();else if(!zoomed&&el?.open)el.close()},[zoomed]);
 useEffect(()=>{if(pan.current)pan.current.scrollTo(0,0)},[current,magnified]);
 function close(){setZoomed(false);setMagnified(false)}
 return <div>
  <div className="gallery" onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{if(start.current!==null){const diff=e.changedTouches[0].clientX-start.current;if(Math.abs(diff)>45){move(diff>0?1:-1);e.preventDefault()}start.current=null}}}>
   <button className="gallery-photo-button" aria-label="بزرگ‌نمایی تصویر محصول" onClick={()=>images.length&&setZoomed(true)} type="button" disabled={!images.length}><Image src={photos[current].src} alt={photos[current].alt} fill priority={current===0} sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 899px) calc(100vw - 48px), 560px" quality={65} className="object-contain"/></button>
   {images.length>0&&<button className="gallery-zoom" aria-label="نمایش تصویر با کیفیت اصلی" onClick={()=>setZoomed(true)}><Maximize2 size={20}/></button>}
   {photos.length>1&&<><button className="gallery-prev" onClick={()=>move(-1)} aria-label="تصویر قبلی"><ChevronRight/></button><button className="gallery-next" onClick={()=>move(1)} aria-label="تصویر بعدی"><ChevronLeft/></button></>}
  </div>
  {photos.length>1&&<><div className="gallery-dots">{photos.map((img,i)=><button key={img.src} className={i===current?"active":""} onClick={()=>setCurrent(i)} aria-label={img.alt} aria-pressed={i===current}/>)}</div><div className="thumbnails">{photos.map((img,i)=><button key={img.src} className={i===current?"active":""} onClick={()=>setCurrent(i)} aria-label={img.alt} aria-pressed={i===current}><Image src={img.src} alt="" width={76} height={76} quality={55}/></button>)}</div></>}
  {images.length>0&&<p className="small muted mt-2">برای مشاهده جزئیات پارچه، روی تصویر بزنید. سایز روی لیبل صرفاً نمونه است.</p>}
  <dialog ref={dialog} className="photo-lightbox" aria-label="نمای بزرگ تصویر محصول" onClose={close} onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}} onKeyDown={e=>{if(e.key==="ArrowLeft")move(1);if(e.key==="ArrowRight")move(-1)}}>
   {zoomed&&<div className="lightbox-panel"><div className="lightbox-toolbar"><button type="button" onClick={close} aria-label="بستن تصویر"><X/></button><span>{(current+1).toLocaleString("fa-IR")} / {photos.length.toLocaleString("fa-IR")}</span><button type="button" aria-label={magnified?"کوچک‌نمایی":"بزرگ‌نمایی بیشتر"} aria-pressed={magnified} onClick={()=>setMagnified(v=>!v)}>{magnified?<Minus/>:<Plus/>}</button></div><div ref={pan} className={`lightbox-pan ${magnified?"magnified":""}`}><Image key={photos[current].src} src={photos[current].src} alt={photos[current].alt} width={2048} height={2048} unoptimized className="lightbox-original" /></div>{photos.length>1&&<div className="lightbox-navigation"><button onClick={()=>move(-1)} aria-label="تصویر قبلی"><ChevronRight/></button><button onClick={()=>move(1)} aria-label="تصویر بعدی"><ChevronLeft/></button></div>}</div>}
  </dialog>
 </div>
}
