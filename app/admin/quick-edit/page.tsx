import {redirect} from "next/navigation";
import {isAdmin} from "../actions";
import {getProductsUncached} from "@/lib/products";
import {InventoryList} from "@/components/inventory-list";
export const metadata={title:"ویرایش سریع موجودی و قیمت"};
export default async function QuickEdit(){if(!await isAdmin())redirect("/admin");const products=await getProductsUncached();return <InventoryList products={products} mode="cards"/>}
