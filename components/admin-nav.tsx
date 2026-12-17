"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {LayoutDashboard, ListChecks, PackageOpen} from "lucide-react";
const links=[{href:"/admin",label:"داشبورد",Icon:LayoutDashboard},{href:"/admin/inventory",label:"لیست کالا و موجودی",Icon:ListChecks},{href:"/admin/products",label:"مدیریت محصولات",Icon:PackageOpen}];
export function AdminNav(){const path=usePathname();return <nav className="admin-nav-tabs" aria-label="منوی مدیریت">{links.map(({href,label,Icon})=><Link key={href} href={href} aria-current={path===href?"page":undefined} className={path===href?"active":""}><Icon size={18}/><span>{label}</span></Link>)}</nav>}
