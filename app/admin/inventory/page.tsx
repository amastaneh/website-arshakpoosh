import {redirect} from "next/navigation";
import {isAdmin} from "../actions";
import {adminProducts as products} from "@/lib/products";
import {InventoryList} from "@/components/inventory-list";
export const metadata={title:"لیست کالا و موجودی"};
export default async function Inventory(){if(!await isAdmin())redirect("/admin");return <InventoryList products={products}/>}
