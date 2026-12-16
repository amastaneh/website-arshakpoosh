import Image from "next/image";
import Link from "next/link";
import {LogOut} from "lucide-react";
import {isAdmin,logout} from "./actions";
import {AdminEditor,LoginForm} from "@/components/admin-editor";
import {products} from "@/lib/products";
import {HomeReturnLink} from "@/components/shell";
export const dynamic="force-dynamic";
export const metadata={title:"مدیریت محصولات",robots:{index:false,follow:false}};
export default async function Admin(){const logged=await isAdmin();return <div className="admin-page"><header className="admin-header"><div className="wrap header-inner"><Link href="/" className="brand"><Image src="/images/mark.webp" width={48} height={48} alt=""/><strong>مدیریت ارشک‌پوش</strong></Link>{logged&&<form action={logout}><button className="logout"><LogOut size={20}/> خروج</button></form>}</div></header><main className="wrap admin-main"><nav className="admin-return-nav" aria-label="مسیر بازگشت"><HomeReturnLink/></nav>{logged?<AdminEditor initialProducts={products}/>:<LoginForm/>}</main></div>}
