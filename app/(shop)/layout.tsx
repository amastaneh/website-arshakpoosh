import { Header, Footer, BottomNav } from "@/components/shell";
export default function ShopLayout({children}:{children:React.ReactNode}){
 return <><a className="skip-link" href="#main">رفتن به محتوای اصلی</a><Header/><main id="main" className="page-shell">{children}</main><Footer/><BottomNav/></>
}
