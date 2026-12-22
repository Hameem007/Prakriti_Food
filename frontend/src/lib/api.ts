export const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8002/api";
export type Variant = { id:number; weight:string; weight_bn?:string; price:number; compare_at?:number|null; stock:number; sku?:string; is_default?:boolean; sort_order?:number };
export type Category = { id:number; slug:string; name:string; name_bn?:string; count?:number; sort_order?:number };
export type Product = { id:number; slug:string; title:string; title_bn?:string; title_en?:string; category?:Category; categories?:string[]; image:string; images?:string[]; short_bn?:string; short_en?:string; description_bn?:string; description_en?:string; benefits?:string[]; is_combo?:boolean; is_new?:boolean; is_popular?:boolean; is_best_selling?:boolean; in_stock:boolean; price:number; compare_at?:number|null; variants:Variant[]; matched_variant?:Variant; created_at?:string; related?:Product[]; fbt?:Product[]; recently?:Product[] };
export const CATS: {slug:string;name:string;bn:string}[] = [
 ["honey","Honey","মধু"],["wellness","Wellness","ওয়েলনেস"],["combo","Combo","কম্বো"],["dates","Dates","খেজুর"],
 ["functional-food","Functional Food","ফাংশনাল ফুড"],["ghee","Ghee","ঘি"],["gurr","Gurr","গুড়"],["hakim","Hakim","হাকিম"],
 ["herbs","Herbs","ভেষজ"],["mango","Mango","আম"],["nuts","Nuts","বাদাম"],["oil","Oil","তেল"],["others","Others","অন্যান্য"],
 ["popular","Popular","জনপ্রিয়"],["super-food","Super Food","সুপার ফুড"],
].map(([slug,name,bn])=>({slug,name,bn}));
export const taka = (n?:number|null) => "৳" + Math.round(Number(n||0)).toLocaleString("en-IN");
export const bnNum = (n:number|string) => String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[+d]);
export async function api<T=any>(path:string, init?:RequestInit, token?:string|null): Promise<T> {
  const r = await fetch(API+path, { ...init, headers:{ "Content-Type":"application/json", ...(token?{Authorization:`Bearer ${token}`}:{}), ...(init?.headers||{}) }, cache:"no-store" });
  const data = await r.json().catch(()=>({}));
  if(!r.ok){
    const d=(data as any)?.detail;
    const msg=Array.isArray(d)?d.map((x:any)=>x?.msg||String(x)).join("; "):(d?.toString?.()||(data as any)?.message||`Request failed (${r.status})`);
    throw Object.assign(new Error(msg),{status:r.status});
  }
  return data as T;
}
export const post = (p:string,body:unknown,token?:string|null)=>api(p,{method:"POST",body:JSON.stringify(body)},token);
export const patch = (p:string,body:unknown,token?:string|null)=>api(p,{method:"PATCH",body:JSON.stringify(body)},token);
export const titleOf = (p:Product)=> p.title || [p.title_bn,p.title_en].filter(Boolean).join(" | ");
export const imgOf = (p?:Product|null)=> p?.image || "/images/products/honey-1.jpg";
export const PHONE="09638-000000", PHONE_LINK="tel:+8809638000000", WA="https://wa.me/8801700000000";
