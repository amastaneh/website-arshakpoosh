import {getProducts} from "@/lib/products";
import {CatalogFilters} from "@/components/catalog-filters";
export const metadata={title:"محصولات"};
export default async function Products({searchParams}:{searchParams:Promise<{category?:string}>}){const [{category},products]=await Promise.all([searchParams,getProducts()]);return <div className="wrap inner-page"><div className="page-heading"><h1>محصولات ارشک‌پوش</h1><p>راحتی را در سایز و رنگ دلخواه خود پیدا کنید.</p></div><CatalogFilters products={products} initialCategory={category}/></div>}
