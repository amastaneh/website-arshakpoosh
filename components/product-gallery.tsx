"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {ChevronLeft,ChevronRight,Maximize2,Minus,Plus,X} from "lucide-react";
type Photo={src:string;alt:string};
export function ProductGallery({images}:{images:Photo[]}){
 const photos=images.length?images:[{src:"/images/placeholder.webp",alt:"در حال عکسبرداری"}];
 const [current,setCurrent]=useState(0),[zoomed,setZoomed]=useState(false),[magnified,setMagnified]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),start=useRef<number|null>(null),pan=useRef<HTMLDivElement>(null);
 const swipe=useRef<{x:number;y:number}|null>(null),skipClick=useRef(0);
 const drag=useRef<{x:number;y:number;left:number;top:number}|null>(null);
 const move=(step:number)=>{setCurrent(i=>(i+step+photos.length)%photos.length);setMagnified(false)};
 useEffect(()=>{const el=dialog.current;if(zoomed&&el&&!el.open)el.showModal();else if(!zoomed&&el?.open)el.close()},[zoomed]);
 useEffect(()=>{
   const el=pan.current;if(!el)return;
   el.scrollTo({left:magnified?(el.scrollWidth-el.clientWidth)/2:0,top:magnified?(el.scrollHeight-el.clientHeight)/2:0,behavior:"instant"});
 },[current,magnified]);
 function close(){setZoomed(false);setMagnified(false)}
 return <div>
  <div className="gallery" onTouchStart={e=>{start.current=e.touches[0].clientX}} onTouchEnd={e=>{if(start.current!==null){const diff=e.changedTouches[0].clientX-start.current;if(Math.abs(diff)>45){move(diff>0?1:-1);e.preventDefault()}start.current=null}}}>
   <button className="gallery-photo-button" aria-label="بزرگ‌نمایی تصویر محصول" onClick={()=>images.length&&setZoomed(true)} type="button" disabled={!images.length}><Image src={photos[current].src} alt={photos[current].alt} fill priority={current===0} sizes="(max-width: 639px) calc(100vw - 32px), (max-width: 899px) calc(100vw - 48px), 560px" quality={65} className="object-cover"/></button>
   {images.length>0&&<button className="gallery-zoom" aria-label="نمایش تصویر با کیفیت اصلی" onClick={()=>setZoomed(true)}><Maximize2 size={20}/></button>}
   {photos.length>1&&<><button className="gallery-prev" onClick={()=>move(-1)} aria-label="تصویر قبلی"><ChevronRight/></button><button className="gallery-next" onClick={()=>move(1)} aria-label="تصویر بعدی"><ChevronLeft/></button></>}
  </div>
  {photos.length>1&&<><div className="gallery-dots">{photos.map((img,i)=><button key={img.src} className={i===current?"active":""} onClick={()=>setCurrent(i)} aria-label={img.alt} aria-pressed={i===current}/>)}</div><div className="thumbnails">{photos.map((img,i)=><button key={img.src} className={i===current?"active":""} onClick={()=>setCurrent(i)} aria-label={img.alt} aria-pressed={i===current}><Image src={img.src} alt="" width={76} height={76} quality={55}/></button>)}</div></>}
  {images.length>0&&<p className="small muted mt-2">برای مشاهده جزئیات پارچه، روی تصویر بزنید. سایز روی لیبل صرفاً نمونه است.</p>}
  <dialog ref={dialog} className="photo-lightbox" aria-label="نمای بزرگ تصویر محصول" onClick={e=>{if(e.target===dialog.current)close()}} onClose={close} onCancel={close} onKeyDown={e=>{if(!magnified&&photos.length>1){if(e.key==="ArrowLeft")move(1);if(e.key==="ArrowRight")move(-1)}}}>
   {zoomed&&<>
    <div ref={pan} className={`lightbox-pan ${magnified?"magnified":""}`}
      onClick={e=>{if(e.target===pan.current&&!magnified)close()}}
      onTouchStart={e=>{if(!magnified&&e.touches.length===1)swipe.current={x:e.touches[0].clientX,y:e.touches[0].clientY}}}
      onTouchEnd={e=>{const from=swipe.current;swipe.current=null;if(!from||magnified||photos.length<2)return;const t=e.changedTouches[0],dx=t.clientX-from.x,dy=t.clientY-from.y;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.4){skipClick.current=Date.now()+450;move(dx>0?1:-1)}}}
      onTouchCancel={()=>{swipe.current=null}}
      onPointerDown={e=>{if(!magnified||e.pointerType!=="mouse"||e.button!==0)return;const el=pan.current;if(!el)return;drag.current={x:e.clientX,y:e.clientY,left:el.scrollLeft,top:el.scrollTop}}}
      onPointerMove={e=>{const from=drag.current,el=pan.current;if(!from||!el)return;const dx=e.clientX-from.x,dy=e.clientY-from.y;if(Math.abs(dx)+Math.abs(dy)>4){if(!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);skipClick.current=Date.now()+350;el.scrollLeft=from.left-dx;el.scrollTop=from.top-dy}}}
      onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
      <Image key={photos[current].src} src={photos[current].src} alt={photos[current].alt} width={2048} height={2048} unoptimized draggable={false} className="lightbox-original" onClick={()=>{if(Date.now()>skipClick.current)setMagnified(v=>!v)}}/>
    </div>
    <button className="lightbox-close" type="button" onClick={close} aria-label="بستن تصویر" autoFocus><X size={24}/></button>
    <button className="lightbox-zoom-toggle" type="button" aria-label={magnified?"کوچک‌نمایی":"بزرگ‌نمایی بیشتر"} aria-pressed={magnified} onClick={()=>setMagnified(v=>!v)}>{magnified?<Minus size={22}/>:<Plus size={22}/>}</button>
    {photos.length>1&&<><button className="lightbox-prev" type="button" onClick={()=>move(-1)} aria-label="تصویر قبلی"><ChevronRight size={24}/></button><button className="lightbox-next" type="button" onClick={()=>move(1)} aria-label="تصویر بعدی"><ChevronLeft size={24}/></button><span className="lightbox-counter" dir="ltr" aria-live="polite">{(current+1).toLocaleString("fa-IR")} / {photos.length.toLocaleString("fa-IR")}</span></>}
   </>}
  </dialog>
 </div>
}
