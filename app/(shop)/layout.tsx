import { Header, Footer, BottomNav, InternalPageNav } from "@/components/shell";
export default function ShopLayout({children}:{children:React.ReactNode}){
 return <><a className="skip-link" href="#main">رفتن به محتوای اصلی</a><Header/><main id="main" className="page-shell"><InternalPageNav/>{children}</main><Footer/><BottomNav/></>
}
