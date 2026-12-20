"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Product, Variant } from "@/lib/api";
export type CartItem={variant_id:number;slug:string;title:string;image:string;weight:string;weight_bn?:string;price:number;compare_at?:number|null;qty:number};
type Ctx={cart:CartItem[];count:number;subtotal:number;add:(p:Product,v:Variant,q?:number)=>void;addItem:(i:CartItem)=>void;setQty:(id:number,q:number)=>void;remove:(id:number)=>void;clear:()=>void;
 drawer:boolean;setDrawer:(b:boolean)=>void;variantFor:Product|null;setVariantFor:(p:Product|null)=>void;checkout:boolean;setCheckout:(b:boolean)=>void;token:string|null;setToken:(t:string|null)=>void;toast:string;showToast:(s:string)=>void};
const C=createContext<Ctx>(null as any);
export const useStore=()=>useContext(C);
export function StoreProvider({children}:{children:React.ReactNode}){
 const [cart,setCart]=useState<CartItem[]>([]);const [drawer,setDrawer]=useState(false);const [variantFor,setVariantFor]=useState<Product|null>(null);
 const [checkout,setCheckout]=useState(false);const [token,setTokenS]=useState<string|null>(null);const [toast,setToast]=useState("");const [ready,setReady]=useState(false);
 useEffect(()=>{try{setCart(JSON.parse(localStorage.getItem("prakriti_cart")||"[]"));setTokenS(localStorage.getItem("prakriti_token"));}catch{} setReady(true)},[]);
 useEffect(()=>{if(ready)localStorage.setItem("prakriti_cart",JSON.stringify(cart))},[cart,ready]);
 const showToast=useCallback((s:string)=>{setToast(s);setTimeout(()=>setToast(""),2600)},[]);
 const addItem=useCallback((i:CartItem)=>setCart(c=>{const e=c.find(x=>x.variant_id===i.variant_id);return e?c.map(x=>x.variant_id===i.variant_id?{...x,qty:x.qty+i.qty}:x):[...c,i]}),[]);
 const add=useCallback((p:Product,v:Variant,q=1)=>addItem({variant_id:v.id,slug:p.slug,title:p.title||[p.title_bn,p.title_en].filter(Boolean).join(" | "),image:p.image,weight:v.weight,weight_bn:v.weight_bn,price:v.price,compare_at:v.compare_at,qty:q}),[addItem]);
 const setToken=(t:string|null)=>{setTokenS(t);t?localStorage.setItem("prakriti_token",t):localStorage.removeItem("prakriti_token")};
 const v=useMemo<Ctx>(()=>({cart,count:cart.reduce((a,i)=>a+i.qty,0),subtotal:cart.reduce((a,i)=>a+i.price*i.qty,0),add,addItem,
  setQty:(id,q)=>setCart(c=>q<1?c.filter(x=>x.variant_id!==id):c.map(x=>x.variant_id===id?{...x,qty:q}:x)),remove:id=>setCart(c=>c.filter(x=>x.variant_id!==id)),clear:()=>setCart([]),
  drawer,setDrawer,variantFor,setVariantFor,checkout,setCheckout,token,setToken,toast,showToast}),[cart,drawer,variantFor,checkout,token,toast,add,addItem,showToast]);
 return <C.Provider value={v}>{children}{toast&&<div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[120] bg-deep text-white bn text-sm font-semibold px-5 py-3 rounded-full shadow-2xl anim-pop">{toast}</div>}</C.Provider>;
}
export function useFetch<T>(fn:()=>Promise<T>,deps:unknown[]=[]){
 const [data,setData]=useState<T|null>(null);const [err,setErr]=useState("");const [loading,setLoading]=useState(true);const [n,setN]=useState(0);
 useEffect(()=>{let on=true;setLoading(true);setErr("");fn().then(d=>on&&setData(d)).catch(e=>on&&setErr(e.message||"সংযোগ ব্যর্থ হয়েছে")).finally(()=>on&&setLoading(false));return()=>{on=false};
 // eslint-disable-next-line react-hooks/exhaustive-deps
 },[...deps,n]);
 return {data,err,loading,retry:()=>setN(x=>x+1),setData};
}
