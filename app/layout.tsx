import type { Metadata } from "next";
import "@fontsource/vazirmatn/400.css";
import "@fontsource/vazirmatn/500.css";
import "@fontsource/vazirmatn/600.css";
import "@fontsource/vazirmatn/700.css";
import "@fontsource/lalezar/400.css";
import "./globals.css";
export const metadata:Metadata = {
 title:{default:"ارشک‌پوش | پوشاک راحتی مردانه",template:"%s | ارشک‌پوش"},
 description:"کاتالوگ پوشاک راحتی مردانه ارشک‌پوش؛ بیژامه، شلوارک، زیرپوش و شلوار راحتی در سایز XL تا 5XL.",
 icons:{icon:"/images/mark.webp"}, metadataBase:new URL("https://arshakpoosh.com"),
 openGraph:{locale:"fa_IR",type:"website",siteName:"ارشک‌پوش"}
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="fa" dir="rtl"><body>{children}</body></html>
}
