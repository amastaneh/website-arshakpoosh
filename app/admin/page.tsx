import Link from "next/link";
import {ListChecks,ArrowLeft,Package,Layers,ArchiveX} from "lucide-react";
import {isAdmin} from "./actions";
import {LoginForm} from "@/components/admin-editor";
import {getProductsUncached} from "@/lib/products";
import {available,basalamStockTotal,groupProducts,siteStockTotal} from "@/lib/catalog";
const n=(v:number)=>v.toLocaleString("fa-IR");
export default async function Admin(){
 if(!await isAdmin())return <LoginForm/>;
 const products=await getProductsUncached();
 const ready=products.filter(available);
 const siteUnits=products.reduce((sum,p)=>sum+(siteStockTotal(p)??0),0);
 const basalamUnits=products.reduce((sum,p)=>sum+(basalamStockTotal(p)??0),0);
 return <section className="admin-dashboard"><h1>داشبورد مدیریت</h1><div className="admin-stats">
 <div><Layers size={21}/><strong>{n(groupProducts(ready).length)}</strong><span>مدل فعال</span></div>
 <div><Package size={21}/><strong>{n(siteUnits)}</strong><span>موجودی سایت</span></div>
 <div><ArchiveX size={21}/><strong>{n(basalamUnits)}</strong><span>موجودی باسلام</span></div>
 </div><div className="admin-dashboard-links">
 <Link href="/admin/inventory"><div className="admin-tile-icon"><ListChecks size={25}/></div><div><h2>لیست کالا و موجودی</h2><p>تفکیک رنگ و سایز، افزودن و ویرایش کالا، موجودی سایت و باسلام و خروجی اکسل</p></div><ArrowLeft size={20}/></Link>
 </div></section>
}
