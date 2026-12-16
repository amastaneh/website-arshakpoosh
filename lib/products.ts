import "server-only";
import data from "@/data/products.json";
import type { Product } from "./catalog";
export const products: Product[] = data as Product[];
export const getProduct = (slug:string) => products.find(p=>p.slug===slug);
