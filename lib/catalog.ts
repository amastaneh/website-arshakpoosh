export const sizes = ["XL", "XXL", "XXXL", "XXXXL", "5XL"] as const;
export type Size = typeof sizes[number];
export const categories = [
 {id:"pajamas",label:"بیژامه نخی"}, {id:"shorts",label:"شلوارک"},
 {id:"undershirt",label:"زیرپوش"}, {id:"lounge",label:"شلوار راحتی"}
] as const;
export type Category = typeof categories[number]["id"];
export type Product = {
 slug:string; code:string; name:string; category:Category; color:string;
 price:number|null; stock:number; sizes:Size[]; description:string; material:string;
 images:{src:string; alt:string}[]; comingSoon:boolean;
};
export const phone = "+989052420022";
export const displayPhone = "۰۹۰۵۲۴۲۰۰۲۲";
export const basalam = "https://basalam.com/arshakpoosh";
export const formatPrice = (price:number|null) => price === null ? "قیمت به‌زودی" : new Intl.NumberFormat("fa-IR").format(price) + " تومان";
export const categoryLabel = (id:Category) => categories.find(c=>c.id===id)?.label ?? id;
export const productImage = (p:Product) => p.images[0]?.src ?? "/images/placeholder.webp";
export const available = (p:Product) => !p.comingSoon && p.stock>0;
