"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, taka, type Product } from "@/lib/api";
import { useStore } from "./store";
import { ApiDown, CardV, Crumbs, Empty, Heading, Icon, Skeletons } from "./ui";

export function CartPage(){
 const s=useStore();const [love,setLove]=useState<Product[]>([]);
 useEffect(()=>{api<any>("/home").then(d=>setLove((d.best_selling||[]).filter((p:Product)=>!s.cart.some(c=>c.slug===p.slug)).slice(0,5))).catch(()=>{})},[]); // eslint-disable-line
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],["কার্ট"]]}/><div className="mt-8"><Heading>Your Cart</Heading></div>
  {s.cart.length===0?<Empty t="আপনার কার্ট খালি" s="খাঁটি মধু দিয়ে শুরু করুন, বাকিটা নিজে থেকেই আসবে।" action={<Link href="/shop" className="btn-m bn px-8 h-12 inline-flex items-center">কেনাকাটা করুন</Link>}/>
  :<div className="grid lg:grid-cols-[1fr_380px] gap-7 items-start">
   <div className="space-y-3.5">{s.cart.map(i=><div key={i.variant_id} className="card p-4.5 p-4 flex gap-4.5 gap-4 items-center">
     <img src={i.image} alt="" className="w-[92px] h-[92px] rounded-xl object-cover bg-mint shrink-0"/>
     <div className="flex-1 min-w-0"><Link href={`/product/${i.slug}`} className="bn font-bold text-deep clamp2">{i.title}</Link>
      <p className="bn text-[13px] text-ink/50 mt-0.5">{i.weight_bn||i.weight} · {taka(i.price)}</p>
      <div className="flex gap-2 mt-3 items-center">
       <button onClick={()=>s.setQty(i.variant_id,i.qty-1)} className="w-9 h-9 border-2 border-line rounded-lg font-bold bg-white">−</button>
       <span className="w-11 h-9 border-2 border-line rounded-lg grid place-items-center font-extrabold text-deep bg-cream">{i.qty}</span>
       <button onClick={()=>s.setQty(i.variant_id,i.qty+1)} className="w-9 h-9 border-2 border-line rounded-lg font-bold bg-white">+</button>
       <button onClick={()=>s.remove(i.variant_id)} className="bn text-[13px] text-ink/45 hover:text-order font-semibold ml-2">মুছুন</button></div></div>
     <b className="text-sale text-[17px]">{taka(i.price*i.qty)}</b></div>)}
    <Link href="/shop" className="bn inline-flex gap-2 items-center font-bold text-bright mt-3"><Icon n="chevL" s={15}/> আরো কেনাকাটা করুন</Link></div>
   <aside className="bg-white border border-line rounded-[20px] p-7 sticky top-[150px]">
    <h3 className="bn font-bold text-deep text-lg">অর্ডারের হিসাব</h3>
    <dl className="bn text-[14.5px] space-y-2.5 mt-5">
     <div className="flex justify-between"><dt className="text-ink/65">পণ্য ({s.count}টি)</dt><dd className="font-semibold">{taka(s.subtotal)}</dd></div>
     <div className="flex justify-between"><dt className="text-ink/65">ডেলিভারি</dt><dd className="text-ink/45 text-[13px]">চেকআউটে এলাকা অনুযায়ী</dd></div>
     <div className="flex justify-between text-[18px] pt-3.5 border-t border-dashed border-line"><dt className="font-bold text-deep">সাবটোটাল</dt><dd className="font-extrabold text-deep">{taka(s.subtotal)}</dd></div></dl>
    <button onClick={()=>s.setCheckout(true)} className="btn-m bn w-full h-[56px] text-[16.5px] mt-6">অর্ডার করুন · {taka(s.subtotal)}</button>
    <ul className="bn text-[12.5px] text-ink/55 space-y-2 mt-5">
     {["সারাদেশে ক্যাশ অন ডেলিভারি","৭ দিনের সহজ রিটার্ন","প্রথম অর্ডারে WELCOME10-এ ১০% ছাড়"].map(x=>
      <li key={x} className="flex gap-2"><span className="text-bright"><Icon n="check" s={14}/></span>{x}</li>)}</ul></aside></div>}
  {love.length>0&&<section className="mt-16"><Heading>You&apos;ll Also Love</Heading>
   <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5">{love.map(p=><CardV key={p.id} p={p}/>)}</div></section>}
 </div>;
}
export function SearchPage({q}:{q:string}){
 const [items,setItems]=useState<Product[]>([]);const [total,setTotal]=useState(0);const [page,setPage]=useState(1);
 const [busy,setBusy]=useState(true);const [err,setErr]=useState("");const [n,setN]=useState(0);
 const load=async(p:number,append=false)=>{setBusy(true);setErr("");
  try{const d=await api<any>(`/products?search=${encodeURIComponent(q)}&page=${p}&per_page=24`);
   setItems(a=>append?[...a,...(d.items||[])]:d.items||[]);setTotal(d.total||0);setPage(p)}
  catch(e:any){setErr(e.message)}finally{setBusy(false)}};
 useEffect(()=>{load(1)},[q,n]); // eslint-disable-line
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],["খোঁজার ফলাফল"]]}/>
  <div className="text-center mt-8 mb-10"><h1 className="bn text-[28px] md:text-[34px] font-bold text-deep">“{q}” <span className="text-ink/45 text-[19px] font-semibold">· {total}টি পণ্য</span></h1>
   <div className="w-14 h-1 bg-mustard rounded mx-auto mt-3"/></div>
  {err?<ApiDown err={err} retry={()=>setN(x=>x+1)}/>:busy&&items.length===0?<Skeletons n={8}/>
  :items.length===0?<Empty t={`“${q}” খুঁজে পাওয়া যায়নি`} s="বানান বদলে দেখুন, অথবা সব পণ্য ঘুরে দেখুন।"
     action={<span className="flex gap-3 justify-center"><Link href="/shop" className="btn-m bn px-7 h-11 inline-flex items-center">সব পণ্য দেখুন</Link>
      <Link href="/" className="bn px-7 h-11 inline-flex items-center rounded-[10px] border-2 border-deep font-bold text-deep bg-white">Clear search</Link></span>}/>
  :<><div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">{items.map(p=><CardV key={p.id} p={p}/>)}</div>
    {items.length<total&&<div className="text-center mt-11"><button disabled={busy} onClick={()=>load(page+1,true)} className="btn-m bn h-[52px] px-10">{busy?"লোড হচ্ছে…":"আরো দেখুন"}</button></div>}</>}
 </div>;
}
