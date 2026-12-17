import Image from "next/image";
import Link from "next/link";
import {LogOut} from "lucide-react";
import {isAdmin,logout} from "./actions";
import {AdminNav} from "@/components/admin-nav";
import {HomeReturnLink} from "@/components/shell";
export const dynamic="force-dynamic";
export const metadata={title:"مدیریت",robots:{index:false,follow:false}};
export default async function AdminLayout({children}:{children:React.ReactNode}){
 const logged=await isAdmin();
 return <div className="admin-page"><header className="admin-header"><div className="wrap header-inner">
 <Link href={logged?"/admin":"/"} className="brand"><Image src="/images/mark.webp" width={44} height={44} alt=""/><strong>مدیریت ارشک‌پوش</strong></Link>
 {logged&&<form action={logout}><button className="logout"><LogOut size={18}/> خروج</button></form>}
 </div></header><main className="wrap admin-main"><nav className="admin-return-nav" aria-label="مسیر بازگشت"><HomeReturnLink/></nav>{logged&&<AdminNav/>}{children}</main></div>
}
