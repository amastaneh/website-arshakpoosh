import {redirect} from "next/navigation";
import {isAdmin} from "../actions";
import {adminProducts as products} from "@/lib/products";
import {AdminEditor} from "@/components/admin-editor";
export const metadata={title:"مدیریت محصولات"};
export default async function AdminProducts(){if(!await isAdmin())redirect("/admin");return <AdminEditor initialProducts={products}/>}
