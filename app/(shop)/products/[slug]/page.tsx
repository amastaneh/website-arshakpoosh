import {notFound} from "next/navigation";
import {getProducts,getProduct} from "@/lib/products";
import {ProductDetail} from "@/components/product-detail";
import {modelKey,groupProducts} from "@/lib/catalog";
import {ModelCard} from "@/components/product-card";
export async function generateStaticParams(){const products=await getProducts();return products.map(p=>({slug:p.slug}))}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const p=await getProduct((await params).slug);return {title:p?.name??"محصول",description:p?.description}}
export default async function Detail({params}:{params:Promise<{slug:string}>}){const {slug}=await params;const [p,products]=await Promise.all([getProduct(slug),getProducts()]);if(!p)notFound();return <div className="wrap inner-page detail-page"><ProductDetail key={p.slug} product={p} variants={products.filter(x=>modelKey(x)===modelKey(p))}/><section className="related"><h2>محصولات دیگر</h2><div className="product-grid">{groupProducts(products.filter(x=>modelKey(x)!==modelKey(p))).slice(0,4).map(g=><ModelCard variants={g} key={g[0].slug}/>)}</div></section></div>}
