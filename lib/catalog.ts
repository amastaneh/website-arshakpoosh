export const sizes = ["XL", "XXL", "XXXL", "XXXXL", "5XL"] as const;
export type Size = typeof sizes[number];
export const categories = [
 {id:"pajamas",label:"بیژامه نخی"}, {id:"shorts",label:"شلوارک"},
 {id:"undershirt",label:"زیرپوش"}, {id:"lounge",label:"شلوار راحتی"}
] as const;
export type Category = typeof categories[number]["id"];
export type Product = {
 slug:string; code:string; name:string; category:Category; color:string;
 model?:string; pattern?:string; colorKey?:string; colorPalette?:string[]; sizeStock?:Partial<Record<Size,number>>;
 price:number|null; stock:number|null; sizes:Size[]; description:string; material:string;
 images:{src:string; alt:string}[]; comingSoon:boolean;
};
export const phone = "+989052420022";
export const displayPhone = "۰۹۰۵۲۴۲۰۰۲۲";
export const basalam = "https://basalam.com/arshakpoosh";
export const formatPrice = (price:number|null) => price === null ? "استعلام قیمت" : new Intl.NumberFormat("fa-IR").format(price) + " تومان";
export const categoryLabel = (id:Category) => categories.find(c=>c.id===id)?.label ?? id;
export const productImage = (p:Product) => p.images[0]?.src ?? "/images/placeholder.webp";
export const available = (p:Product) => !p.comingSoon && p.stock!==null && p.stock>0;

export const stockLabel = (p:Product) => available(p) ? "موجود" : p.comingSoon ? "ناموجود" : p.stock===null ? "استعلام موجودی" : "ناموجود";
export const sizeAvailable = (p:Product,s:Size) => !p.comingSoon && p.stock!==0 && p.sizes.includes(s) && p.sizeStock?.[s]!==0;
export const modelKey = (p:Product) => p.model ? p.category+":"+p.model : p.slug;
export function groupProducts(list:Product[]){const groups=new Map<string,Product[]>();for(const p of list){const k=modelKey(p);const current=groups.get(k);if(current)current.push(p);else groups.set(k,[p]);}return [...groups.values()];}

/** Prefer the genuine close-up over a generic solid swatch. */
export function fabricPreview(p:Product):{src:string;isDetail:boolean}{
 const detail=p.images.find(i=>i.alt.startsWith("عکس اورجینال")) ?? p.images.find(i=>i.alt.startsWith("نمای نزدیک"));
 return {src:detail?.src??productImage(p),isDetail:!!detail};
}

