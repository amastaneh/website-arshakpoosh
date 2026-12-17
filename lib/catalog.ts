export const sizes = ["XL", "XXL", "XXXL", "XXXXL", "5XL"] as const;
export type Size = typeof sizes[number];
export const categories = [
 {id:"pajamas",label:"بیژامه نخی"}, {id:"shorts",label:"شلوارک"},
 {id:"undershirt",label:"زیرپوش"}, {id:"lounge",label:"شلوار راحتی"}
] as const;
export type Category = typeof categories[number]["id"];
export type Product = {
 slug:string; code:string; name:string; category:Category; color:string;
 model?:string; pattern?:string; colorKey?:string; colorPalette?:string[]; sizeStock?:Partial<Record<Size,number|null>>;
 sizePrice?:Partial<Record<Size,number|null>>; basalamSizeStock?:Partial<Record<Size,number|null>>; basalamStock?:number|null;
 price:number|null; stock:number|null; sizes:Size[]; description:string; material:string;
 images:{src:string; alt:string}[]; comingSoon:boolean;
};
export const phone = "+989052420022";
export const displayPhone = "۰۹۰۵۲۴۲۰۰۲۲";
export const basalam = "https://basalam.com/arshakpoosh";
export const formatPrice = (price:number|null) => price === null ? "استعلام قیمت" : new Intl.NumberFormat("fa-IR").format(price) + " تومان";
export const categoryLabel = (id:Category) => categories.find(c=>c.id===id)?.label ?? id;
export const productImage = (p:Product) => p.images[0]?.src ?? "/images/placeholder.webp";
export const sizePrice = (p:Product,s:Size) => p.sizePrice?.[s] === undefined ? p.price : p.sizePrice[s];
export const siteSizeStock = (p:Product,s:Size) => p.sizeStock?.[s] === undefined ? (p.stock===0?0:null) : p.sizeStock[s];
export const basalamSizeStock = (p:Product,s:Size) => p.basalamSizeStock?.[s] ?? null;
export const sku = (p:Product,s:Size) => `${p.code}-${s}`;
export const available = (p:Product) => !p.comingSoon && p.sizes.some(s=>sizeAvailable(p,s));
export const sizeAvailable = (p:Product,s:Size) => !p.comingSoon && p.sizes.includes(s) && (p.sizeStock?.[s] === undefined ? (p.stock??0)>0 : (p.sizeStock[s]??0)>0);
export function priceRange(p:Product,selectedSizes:readonly Size[]=p.sizes){const list=selectedSizes.filter(s=>sizeAvailable(p,s)).map(s=>sizePrice(p,s)).filter((v):v is number=>v!==null);return list.length?{min:Math.min(...list),max:Math.max(...list)}:null;}
export function displayProductPrice(p:Product){const r=priceRange(p);return r?(r.min===r.max?formatPrice(r.min):`از ${formatPrice(r.min)}`):formatPrice(null);}
export function inventoryTotal(sizes:Size[],map:Partial<Record<Size,number|null>>,oldSizes:Size[]=[],oldMap:Partial<Record<Size,number|null>>={},oldTotal:number|null=null):number|null{
 if(sizes.every(s=>typeof map[s]==="number"))return sizes.reduce((sum,s)=>sum+(map[s]??0),0);
 // A legacy color total is preserved only until allocation; never reuse a stale computed total.
 return oldSizes.length&&oldSizes.some(s=>oldMap[s]===undefined)&&oldTotal!==0?oldTotal:null;
}
export const inventoryDraftKey="arshakpoosh-draft-v2";
export function readInventoryDraft():Product[]|null{try{const parsed=JSON.parse(localStorage.getItem(inventoryDraftKey)??"null");return Array.isArray(parsed)&&parsed.every(p=>p&&typeof p.slug==="string"&&Array.isArray(p.sizes)&&Array.isArray(p.images))?parsed:null}catch{return null}}


export const stockLabel = (p:Product) => available(p) ? "موجود" : p.comingSoon ? "ناموجود" : p.stock===null ? "استعلام موجودی" : "ناموجود";

export const modelKey = (p:Product) => p.model ? p.category+":"+p.model : p.slug;
export function groupProducts(list:Product[]){const groups=new Map<string,Product[]>();for(const p of list){const k=modelKey(p);const current=groups.get(k);if(current)current.push(p);else groups.set(k,[p]);}return [...groups.values()];}

/** Prefer the genuine close-up over a generic solid swatch. */
export function fabricPreview(p:Product):{src:string;isDetail:boolean}{
 const detail=p.images.find(i=>i.alt.startsWith("عکس اورجینال")) ?? p.images.find(i=>i.alt.startsWith("نمای نزدیک"));
 return {src:detail?.src??productImage(p),isDetail:!!detail};
}

