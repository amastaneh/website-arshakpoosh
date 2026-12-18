export const sizes = ["XL", "XXL", "XXXL", "XXXXL", "5XL"] as const;
export type Size = typeof sizes[number];
export const categories = [
 {id:"pajamas",label:"بیژامه نخی"}, {id:"shorts",label:"شلوارک"},
 {id:"undershirt",label:"زیرپوش"}, {id:"lounge",label:"شلوار راحتی"}
] as const;
export type Category = typeof categories[number]["id"];
export type Product = {
 slug:string; code:string; name:string; category:Category; color:string;
 model?:string; pattern?:string; colorKey?:string; colorPalette?:string[];
 sizeStock?:Partial<Record<Size,number>>;
 basalamSizeStock?:Partial<Record<Size,number>>;
 sizePrice?:Partial<Record<Size,number>>;
 sizeViews?:Partial<Record<Size,number>>;
 views?:number;
 price:number|null; stock:number|null; basalamStock?:number|null;
 sizes:Size[]; description:string; material:string;
 images:{src:string; alt:string}[]; comingSoon:boolean;
};
export const phone = "+989052420022";
export const displayPhone = "۰۹۰۵۲۴۲۰۰۲۲";
export const basalam = "https://basalam.com/arshakpoosh";
export const formatPrice = (price:number|null) => price === null ? "استعلام قیمت" : new Intl.NumberFormat("fa-IR").format(price) + " تومان";
export const sizePrice = (p:Product,s:Size):number|null => p.sizePrice?.[s] ?? p.price;
export function productPrices(p:Product):number[]{
 const list=p.sizes.filter(s=>sizeAvailable(p,s)).map(s=>sizePrice(p,s)).filter((v):v is number=>v!==null);
 if(list.length)return list;
 const all=p.sizes.map(s=>sizePrice(p,s)).filter((v):v is number=>v!==null);
 return all.length?all:p.price!==null?[p.price]:[];
}
export function minPrice(p:Product):number|null{const list=productPrices(p);return list.length?Math.min(...list):null}
export function priceRangeLabel(p:Product):string{
 const list=productPrices(p);
 if(!list.length)return formatPrice(null);
 const min=Math.min(...list),max=Math.max(...list);
 return min===max?formatPrice(min):`از ${formatPrice(min)}`;
}
export function groupMinPrice(variants:Product[]):number|null{
 const avail=variants.filter(available);
 const source=avail.length?avail:variants;
 const list=source.flatMap(productPrices);
 return list.length?Math.min(...list):null;
}
export function groupPriceLabel(variants:Product[]):string{
 const avail=variants.filter(available);
 const source=avail.length?avail:variants;
 const list=source.flatMap(productPrices);
 if(!list.length)return formatPrice(null);
 const min=Math.min(...list),max=Math.max(...list);
 return min===max?formatPrice(min):`از ${formatPrice(min)}`;
}
export function siteStockTotal(p:Product):number|null{
 const vals=p.sizes.map(s=>p.sizeStock?.[s]).filter((v):v is number=>typeof v==="number");
 if(vals.length&&vals.length===p.sizes.length)return vals.reduce((a,b)=>a+b,0);
 if(p.stock!==null)return p.stock;
 return vals.length?vals.reduce((a,b)=>a+b,0):null;
}
export function basalamStockTotal(p:Product):number|null{
 const vals=p.sizes.map(s=>p.basalamSizeStock?.[s]).filter((v):v is number=>typeof v==="number");
 if(vals.length&&vals.length===p.sizes.length)return vals.reduce((a,b)=>a+b,0);
 if(p.basalamStock!==undefined&&p.basalamStock!==null)return p.basalamStock;
 return vals.length?vals.reduce((a,b)=>a+b,0):null;
}
export const categoryLabel = (id:Category) => categories.find(c=>c.id===id)?.label ?? id;
export const productImage = (p:Product) => p.images[0]?.src ?? "/images/placeholder.webp";
export const available = (p:Product) => {const total=siteStockTotal(p);return !p.comingSoon && total!==null && total>0;};

export const stockLabel = (p:Product) => available(p) ? "موجود" : p.comingSoon ? "ناموجود" : siteStockTotal(p)===null ? "استعلام موجودی" : "ناموجود";
export const sizeAvailable = (p:Product,s:Size) => !p.comingSoon && siteStockTotal(p)!==0 && p.sizes.includes(s) && p.sizeStock?.[s]!==0;
export const modelKey = (p:Product) => p.model ? p.category+":"+p.model : p.slug;
export function groupProducts(list:Product[]){const groups=new Map<string,Product[]>();for(const p of list){const k=modelKey(p);const current=groups.get(k);if(current)current.push(p);else groups.set(k,[p]);}return [...groups.values()];}

/** Prefer the genuine close-up over a generic solid swatch. */
export function fabricPreview(p:Product):{src:string;isDetail:boolean}{
 const detail=p.images.find(i=>i.alt.startsWith("عکس اورجینال")) ?? p.images.find(i=>i.alt.startsWith("نمای نزدیک"));
 return {src:detail?.src??productImage(p),isDetail:!!detail};
}

