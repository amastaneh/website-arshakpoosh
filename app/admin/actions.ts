"use server";
import {cookies} from "next/headers";
import {createHmac,timingSafeEqual} from "node:crypto";
import {redirect} from "next/navigation";
const cookieName="arshak_admin";
function equal(a:string,b:string){const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y)}
function signature(payload:string){return createHmac("sha256",process.env.ADMIN_SESSION_SECRET!).update(payload).digest("hex")}
export async function isAdmin(){if(!process.env.ADMIN_PASSWORD||!process.env.ADMIN_SESSION_SECRET||process.env.ADMIN_SESSION_SECRET.length<32)return false;const token=(await cookies()).get(cookieName)?.value;if(!token)return false;const [expiry,sig]=token.split(".");return !!sig&&Number(expiry)>Date.now()&&equal(sig,signature(expiry))}
export async function login(_previous:string,form:FormData):Promise<string>{const password=process.env.ADMIN_PASSWORD,secret=process.env.ADMIN_SESSION_SECRET;if(!password||!secret||secret.length<32)return "ورود هنوز تنظیم نشده است. با پشتیبانی تماس بگیرید.";const input=String(form.get("password")??"");if(!equal(input,password))return "رمز عبور نادرست است.";const expiry=String(Date.now()+8*60*60*1000);(await cookies()).set(cookieName,expiry+"."+signature(expiry),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/admin",maxAge:28800});redirect("/admin")}
export async function logout(){(await cookies()).delete({name:cookieName,path:"/admin"});redirect("/admin")}
