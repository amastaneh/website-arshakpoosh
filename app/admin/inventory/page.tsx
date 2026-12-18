import {redirect} from "next/navigation";
import {isAdmin} from "../actions";
import {getProductsUncached} from "@/lib/products";
import {InventoryList} from "@/components/inventory-list";
export const metadata={title:"جدول حسابداری و موجودی"};
export default async function Inventory(){if(!await isAdmin())redirect("/admin");const products=await getProductsUncached();return <InventoryList products={products} mode="table"/>}
