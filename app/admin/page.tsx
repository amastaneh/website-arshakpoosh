import Link from "next/link";
import {SlidersHorizontal,Table2,ArrowLeft,Package,Layers,ArchiveX} from "lucide-react";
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
 <div><Package size={21}/><strong>{n(siteUnits)}</strong><span>انبار عمده‌فروشی</span></div>
 <div><ArchiveX size={21}/><strong>{n(basalamUnits)}</strong><span>انبار باسلام</span></div>
 </div><div className="admin-dashboard-links">
 <Link href="/admin/quick-edit"><div className="admin-tile-icon"><SlidersHorizontal size={25}/></div><div><h2>ویرایش سریع</h2><p>تغییر سریع قیمت و موجودی انبار عمده‌فروشی و انبار باسلام با ذخیره یکجا</p></div><ArrowLeft size={20}/></Link>
 <Link href="/admin/inventory"><div className="admin-tile-icon"><Table2 size={25}/></div><div><h2>جدول حسابداری</h2><p>لیست کامل تفکیک رنگ و سایز، آمار دو انبار، بازدید و خروجی اکسل</p></div><ArrowLeft size={20}/></Link>
 </div></section>
}
