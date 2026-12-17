import Link from "next/link";
import {ListChecks,PackageOpen,ArrowLeft,Package,Layers,ArchiveX} from "lucide-react";
import {isAdmin} from "./actions";
import {LoginForm} from "@/components/admin-editor";
import {adminProducts as products} from "@/lib/products";
import {available,groupProducts} from "@/lib/catalog";
const n=(v:number)=>v.toLocaleString("fa-IR");
export default async function Admin(){
 if(!await isAdmin())return <LoginForm/>;
 const ready=products.filter(available);
 return <section className="admin-dashboard"><h1>داشبورد مدیریت</h1><div className="admin-stats">
 <div><Layers size={21}/><strong>{n(groupProducts(ready).length)}</strong><span>مدل فعال</span></div>
 <div><Package size={21}/><strong>{n(ready.length)}</strong><span>رنگ‌های موجود سایت</span></div>
 <div><ArchiveX size={21}/><strong>{n(products.length-ready.length)}</strong><span>رنگ‌های ناموجود سایت</span></div>
 </div><div className="admin-dashboard-links">
 <Link href="/admin/inventory"><div className="admin-tile-icon"><ListChecks size={25}/></div><div><h2>لیست کالا و موجودی</h2><p>کد هر سایز، قیمت، موجودی سایت و باسلام، خروجی حسابداری</p></div><ArrowLeft size={20}/></Link>
 <Link href="/admin/products"><div className="admin-tile-icon"><PackageOpen size={25}/></div><div><h2>مدیریت محصولات</h2><p>ویرایش قیمت و موجودی مستقل هر رنگ و سایز</p></div><ArrowLeft size={20}/></Link>
 </div></section>
}
