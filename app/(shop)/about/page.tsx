import Image from "next/image";
import Link from "next/link";
import {ArrowLeft} from "lucide-react";
export const metadata={title:"درباره ما"};
export default function About(){return <div className="wrap inner-page narrow"><div className="page-heading"><h1>داستان ارشک‌پوش</h1><p>اصالت در نام، راحتی در انتخاب.</p></div><section className="about-card"><Image src="/images/brand/logo.webp" width={450} height={450} alt="لوگوی ارشک‌پوش"/><div><h2>از ریشه‌های کهن، برای زندگی امروز</h2><p>ارشک‌پوش نامی الهام‌گرفته از ارشک اشکانی و پیشینه تاریخی قوچان است. گل پنبه، سوزن و نخ در نشان ما، پیوند میان پوشاک، دوخت و راحتی را به تصویر می‌کشند.</p><p>تمرکز ما بر پوشاک راحتی مردانه و انتخاب‌های مناسب سایزهای بزرگ است. این کاتالوگ برای آشنایی با مدل‌ها و ارتباط مستقیم با فروشنده طراحی شده است.</p><Link className="button navy" href="/products">مشاهده محصولات <ArrowLeft size={18}/></Link></div></section></div>}
