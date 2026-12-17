import "server-only";
import data from "@/data/products.json";
import type { Product } from "./catalog";
export const adminProducts: Product[] = data as Product[];
export const products: Product[] = adminProducts.map(({basalamStock,basalamSizeStock,...p})=>p);
export const getProduct = (slug:string) => products.find(p=>p.slug===slug);
