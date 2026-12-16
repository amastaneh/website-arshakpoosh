import Image from "next/image";
import Link from "next/link";
import {ArrowLeft,Camera} from "lucide-react";
import {Product,available,formatPrice,productImage,stockLabel} from "@/lib/catalog";
export function ProductCard({product:p}:{product:Product}){return <article className="product-card"><Link className="product-photo" href={`/products/${p.slug}`} aria-label={p.name}><Image src={productImage(p)} fill sizes="(max-width: 640px) 48vw, (max-width: 1024px) 33vw, 280px" alt={p.images[0]?.alt??p.name} className="object-cover"/><span className={`stock-tag ${available(p)?"in-stock":p.comingSoon||p.stock===null?"soon":"out-stock"}`}>{p.comingSoon?<><Camera size={13}/> به‌زودی</>:stockLabel(p)}</span></Link><div className="product-body"><Link href={`/products/${p.slug}`}><h3>{p.name}</h3></Link><p>{p.color}</p>{p.model&&<span className="model-code" dir="ltr">{p.model}</span>}<span className="size-caption" dir="ltr">{p.sizes.length ? p.sizes[0]+" – "+p.sizes.at(-1):"—"}</span><div className="product-bottom"><strong>{formatPrice(p.price)}</strong><Link className="card-arrow" href={`/products/${p.slug}`} aria-label={`جزئیات ${p.name}`}><ArrowLeft size={18}/></Link></div></div></article>}

export function ModelCard({variants}:{variants:Product[]}) {
 const p=variants[0];
 return <div className="model-card"><ProductCard product={p}/>{variants.length>1&&<div className="model-colors"><p>{variants.length.toLocaleString("fa-IR")} رنگ‌بندی</p><div>{variants.map(v=><Link key={v.slug} href={`/products/${v.slug}`} title={v.color} aria-label={v.color}><Image src={productImage(v)} alt={v.color} width={44} height={44}/></Link>)}</div></div>}</div>
}
