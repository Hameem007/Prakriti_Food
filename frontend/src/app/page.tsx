"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, PHONE, PHONE_LINK, WA, type Product } from "@/lib/api";
import { useFetch } from "@/components/store";
import { ApiDown, CardH, CardV, Heading, Icon, Skeletons } from "@/components/ui";

const SLIDES=[
 {img:"/images/hero/hero-1.jpg",bn:"সুন্দরবনের খাঁটি মধু",s:"প্রতিটি ব্যাচ ল্যাব-পরীক্ষিত · ভেজাল প্রমাণে দ্বিগুণ ফেরত",c:"মধু কিনুন",h:"/category/honey"},
 {img:"/images/hero/hero-2.jpg",bn:"গ্রামের খাঁটি গাওয়া ঘি",s:"ধীরে জ্বাল দেওয়া, সুগন্ধে ভরপুর — যেমনটা দাদির হাতে",c:"ঘি কিনুন",h:"/category/ghee"},
 {img:"/images/hero/hero-3.jpg",bn:"শীতের খেজুরের গুড়",s:"রস থেকে সরাসরি, চিনি বা রাসায়নিক ছাড়া",c:"গুড় কিনুন",h:"/category/gurr"},
 {img:"/images/hero/hero-4.jpg",bn:"খাঁটি মসলা, রোজের রান্নায়",s:"হলুদ, মরিচ, জিরা — রং বা ভেজাল ছাড়া, ছোট ব্যাচে ভাঙানো",c:"মসলা দেখুন",h:"/category/others"},
 {img:"/images/hero/hero-5.jpg",bn:"পরিবারের জন্য কম্বো প্যাক",s:"একসঙ্গে কিনলে বেশি সাশ্রয়, প্রতিদিনের পুষ্টি নিশ্চিত",c:"কম্বো দেখুন",h:"/category/combo"},
];
const CHIPS=[["","সব পণ্য"],["honey","Honey"],["combo","Combo"],["super-food","Super Food"],["popular","Popular"],["oil","Oil"],["functional-food","Functional"],["ghee","Ghee"],["nuts","Nuts"],["wellness","Wellness"],["herbs","Herbs"]];
export default function Home(){
 const [slide,setSlide]=useState(0);
 useEffect(()=>{const t=setInterval(()=>setSlide(s=>(s+1)%5),5200);return()=>clearInterval(t)},[]);
 const {data,err,loading,retry}=useFetch<any>(()=>api("/home"));
 const [chip,setChip]=useState("");const [all,setAll]=useState<Product[]>([]);const [total,setTotal]=useState(0);const [allBusy,setAllBusy]=useState(false);const [page,setPage]=useState(1);
 const loadAll=async(cat:string,p:number,append=false)=>{setAllBusy(true);
  try{const d=await api<any>(`/products?per_page=20&page=${p}${cat?`&category=${cat}`:""}`);setAll(a=>append?[...a,...(d.items||[])]:d.items||[]);setTotal(d.total||0);setPage(p)}catch{}finally{setAllBusy(false)}};
 useEffect(()=>{if(data)loadAll("",1)},[!!data]); // eslint-disable-line
 const s=SLIDES[slide];
 const sec=(title:string,items:Product[]|undefined,n:number,viewAll?:string)=>
  <section className="wrap mt-16"><Heading>{title}</Heading>
   {loading?<Skeletons n={6} h/>:items?.length?<>
    <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">{items.slice(0,n).map(p=><CardH key={p.id} p={p}/>)}</div>
    {viewAll&&<div className="text-center mt-8"><Link href={viewAll} className="inline-flex h-12 px-9 items-center rounded-[10px] border-2 border-deep font-bold text-deep bg-white hover:bg-deep hover:text-white transition bn">সব মধু দেখুন · View All</Link></div>}</>:null}</section>;
 return <>
  <section className="wrap pt-5">
   <div className="grid lg:grid-cols-[2fr_1fr] gap-4">
    <div className="relative rounded-2xl overflow-hidden h-[320px] md:h-[400px] bg-deep shadow-lg">
     {SLIDES.map((x,i)=><img key={x.img} src={x.img} alt="" className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${i===slide?"opacity-100 hero-img":"opacity-0"}`}/>)}
     <div className="absolute inset-0 bg-gradient-to-r from-deeper/85 via-deeper/45 to-transparent"/>
     <div key={slide} className="absolute inset-0 flex flex-col justify-center px-7 md:px-12 max-w-[560px] anim-f">
      <span className="bn text-mustard font-bold text-[13px] tracking-wide flex items-center gap-2"><Icon n="leaf" s={15}/> প্রকৃতি · PRAKRITI</span>
      <h1 className="bn text-white text-[34px] md:text-[46px] font-bold leading-[1.15] mt-3">{s.bn}</h1>
      <p className="bn text-white/85 text-[15px] md:text-[16.5px] mt-3 leading-relaxed">{s.s}</p>
      <Link href={s.h} className="btn-m bn inline-flex w-fit h-[50px] px-8 items-center gap-2 mt-6 text-[15.5px]">{s.c} <Icon n="chevR" s={16}/></Link>
     </div>
     <div className="absolute bottom-5 right-6 flex gap-1.5">{SLIDES.map((_,i)=><button key={i} aria-label={`Slide ${i+1}`} onClick={()=>setSlide(i)} className={`h-1.5 rounded-full transition-all ${i===slide?"w-7 bg-mustard":"w-2.5 bg-white/45"}`}/>)}</div>
    </div>
    <Link href="/hakim-consultation" className="relative rounded-2xl overflow-hidden h-[240px] lg:h-[400px] bg-deep group shadow-lg block">
     <img src="/images/hero/hakim.jpg" alt="Hakim consultation" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"/>
     <div className="absolute inset-0 bg-gradient-to-t from-deeper/92 via-deeper/30 to-transparent"/>
     <div className="absolute bottom-0 p-6 md:p-7">
      <span className="bn bg-mustard text-[#231A00] text-[11.5px] font-extrabold px-3 py-1 rounded-full">সম্পূর্ণ ফ্রি</span>
      <h2 className="bn text-white text-[24px] md:text-[27px] font-bold leading-tight mt-3">হাকিমের পরামর্শ নিন<br/>ঘরে বসেই</h2>
      <p className="bn text-white/75 text-[13.5px] mt-1.5">ইউনানি চিকিৎসকের সঙ্গে সরাসরি কথা বলুন</p>
      <span className="bn inline-flex items-center gap-1.5 text-mustard font-bold text-sm mt-3">অ্যাপয়েন্টমেন্ট নিন <Icon n="chevR" s={15}/></span>
     </div></Link>
   </div>
   <div className="relative z-10 -mt-6 ml-5 md:ml-10 w-fit">
    <Link href="/blog" className="bn inline-flex items-center gap-2.5 bg-deep text-white font-bold pl-2 pr-6 py-2 rounded-full shadow-2xl ring-4 ring-cream hover:bg-bright transition">
     <span className="w-9 h-9 rounded-full bg-mustard text-deep grid place-items-center"><Icon n="leaf" s={18}/></span>স্বাস্থ্য ব্লগ পড়ুন</Link></div>
   <div className="bg-white border border-line rounded-2xl mt-5 grid md:grid-cols-3 shadow-[0_6px_24px_#0b3d2e0a]">
    {[["flask","Every Batch Lab Tested","প্রতিটি ব্যাচ ল্যাব-পরীক্ষিত"],["truck","24hr–48hr Delivery in Dhaka","ঢাকায় ২৪–৪৮ ঘণ্টায় ডেলিভারি"],["ret","7-Day Easy Return","৭ দিনের সহজ রিটার্ন"]].map(([i,t,b],x)=>
     <div key={t} className={`flex items-center gap-4 px-7 py-5.5 py-5 ${x>0?"md:border-l border-line":""}`}>
      <span className="w-[52px] h-[52px] rounded-full bg-mustard/15 text-mustard-d grid place-items-center shrink-0"><Icon n={i} s={25}/></span>
      <span><b className="block text-deep text-[15px] leading-snug">{t}</b><span className="bn text-ink/55 text-[13px]">{b}</span></span></div>)}
   </div>
  </section>
  {err&&!loading?<div className="wrap"><ApiDown err={err} retry={retry}/></div>:<>
  {sec("Best Selling Products",data?.best_selling,6)}
  <section className="wrap mt-16"><div className="grid md:grid-cols-2 gap-5">
   {[{i:"/images/banners/promo-1.jpg",t:"মধু কম্বোতে বাড়তি সাশ্রয়",s:"পরিবারের মাসের মধু এক অর্ডারেই",h:"/category/combo",c:"কম্বো দেখুন"},
     {i:"/images/banners/promo-2.jpg",t:"বাগানের পাকা আম",s:"কার্বাইড ছাড়া, খড়ে ধীরে পাকানো হিমসাগর",h:"/category/mango",c:"আম কিনুন"}].map(x=>
    <Link key={x.h} href={x.h} className="relative rounded-2xl overflow-hidden h-[210px] group block shadow">
     <img src={x.i} alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"/>
     <div className="absolute inset-0 bg-gradient-to-r from-deeper/85 via-deeper/40 to-transparent"/>
     <div className="absolute inset-0 flex flex-col justify-center px-8"><h3 className="bn text-white text-[25px] font-bold">{x.t}</h3>
      <p className="bn text-white/80 text-sm mt-1.5">{x.s}</p><span className="btn-m bn w-fit px-5 h-10 inline-flex items-center text-sm mt-4">{x.c}</span></div></Link>)}
  </div></section>
  {sec("Super Food",data?.super_food,12)}
  {sec("Honey",data?.honey,6,"/category/honey")}
  {sec("Wellness",data?.wellness,8)}
  <section className="wrap mt-16"><Link href="/hakim-consultation" className="relative rounded-2xl overflow-hidden h-[220px] group block shadow">
   <img src="/images/banners/promo-3.jpg" alt="" className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"/>
   <div className="absolute inset-0 bg-gradient-to-r from-deeper/88 via-deeper/45 to-transparent"/>
   <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-12 max-w-2xl">
    <h3 className="bn text-white text-[27px] md:text-[32px] font-bold leading-tight">ওষুধের আগে খাবার ঠিক করুন</h3>
    <p className="bn text-white/80 mt-2">হাকিমের ফ্রি পরামর্শে জানুন আপনার শরীরের জন্য কোন প্রাকৃতিক খাবার দরকার।</p>
    <span className="btn-m bn w-fit px-6 h-11 inline-flex items-center mt-5">ফ্রি পরামর্শ নিন</span></div></Link></section>
  {sec("New Arrival",data?.new_arrivals,6)}
  <section className="wrap mt-16"><Heading>All Products</Heading>
   <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2 md:justify-center flex-wrap">
    {CHIPS.map(([slug,l])=><button key={slug||"all"} onClick={()=>{setChip(slug);loadAll(slug,1)}}
     className={`bn whitespace-nowrap px-5 h-10 rounded-full font-semibold text-[14px] border transition ${chip===slug?"bg-deep text-white border-deep":"bg-white border-line text-ink/75 hover:border-mustard"}`}>{l}</button>)}</div>
   <div className="mt-8">{allBusy&&all.length===0?<Skeletons n={10}/>:all.length?
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5">{all.map(p=><CardV key={p.id} p={p}/>)}</div>
    :!loading&&<p className="bn text-center text-ink/55 py-10">এই ক্যাটাগরিতে পণ্য শীঘ্রই আসছে।</p>}</div>
   {all.length<total&&<div className="text-center mt-10"><button disabled={allBusy} onClick={()=>loadAll(chip,page+1,true)} className="btn-m bn h-[52px] px-10 text-[15px]">{allBusy?"লোড হচ্ছে…":"আরো পণ্য দেখুন"}</button>
    <p className="bn text-xs text-ink/45 mt-3">{total}টির মধ্যে {all.length}টি দেখানো হচ্ছে</p></div>}
  </section></>}
  <section className="wrap mt-20"><Heading sub="কেন হাজারো পরিবার প্রতিমাসে প্রকৃতির উপর ভরসা রাখে">Why Prakriti?</Heading>
   <div className="grid md:grid-cols-3 gap-5">
    {[["flask","ল্যাব-পরীক্ষিত প্রতিটি ব্যাচ","মধু থেকে ঘি — প্রতিটি ব্যাচ স্বাধীন ল্যাবে পরীক্ষা করে তারপরই প্যাক হয়। রিপোর্ট চাইলে আমরাই পাঠিয়ে দিই।"],
      ["leaf","সরাসরি উৎস থেকে","সুন্দরবনের মৌয়াল, গ্রামের খামারি আর খেজুর চাষির কাছ থেকে সরাসরি সংগ্রহ — মাঝখানে কেউ নেই, ভেজালের সুযোগও নেই।"],
      ["shield","ভেজাল প্রমাণে ফেরত","কোনো পণ্যে ভেজাল প্রমাণ করতে পারলে পুরো টাকা ফেরত। ৭ দিনের সহজ রিটার্ন তো আছেই, প্রশ্ন ছাড়া।"]].map(([i,t,b])=>
     <div key={t} className="card p-8 text-center hover:shadow-[0_14px_36px_#0b3d2e12] transition">
      <span className="w-14 h-14 rounded-full bg-mint text-deep grid place-items-center mx-auto"><Icon n={i} s={27}/></span>
      <h3 className="bn font-bold text-deep text-[18px] mt-5">{t}</h3><p className="bn text-ink/62 text-[14.5px] leading-relaxed mt-2.5">{b}</p></div>)}
   </div></section>
  <section className="wrap mt-16"><div className="bg-deep rounded-[24px] overflow-hidden grid lg:grid-cols-2 shadow-xl">
   <div className="p-8 md:p-12 flex flex-col justify-center">
    <span className="bn text-mustard font-bold text-[13px]">ফ্রি হাকিম পরামর্শ</span>
    <h2 className="bn text-white text-[29px] md:text-[35px] font-bold leading-tight mt-3">শরীরের কথা শুনুন,<br/>প্রকৃতির পথে সারুন</h2>
    <p className="bn text-white/72 leading-relaxed mt-4 max-w-md">ডায়াবেটিস, গ্যাস্ট্রিক, দুর্বলতা বা ওজন — অভিজ্ঞ ইউনানি হাকিম আপনার সমস্যা শুনে খাবার ও জীবনযাত্রার সঠিক পরামর্শ দেবেন। কোনো ফি নেই, কোনো বাধ্যবাধকতা নেই।</p>
    <div className="flex gap-8 mt-7">{[["১২,০০০+","পরামর্শ সম্পন্ন"],["১৫ বছর","অভিজ্ঞতা"],["৭টি","বিশেষ ক্ষেত্র"]].map(([n,l])=>
     <div key={l}><b className="bn text-mustard text-[19px] block">{n}</b><span className="bn text-white/55 text-xs">{l}</span></div>)}</div>
    <Link href="/hakim-consultation" className="btn-m bn w-fit h-[52px] px-8 inline-flex items-center mt-8 text-[15.5px]">ফ্রি অ্যাপয়েন্টমেন্ট নিন</Link></div>
   <img src="/images/hero/hakim.jpg" alt="Hakim" className="h-[280px] lg:h-full w-full object-cover"/>
  </div></section>
  <section className="wrap mt-16"><div className="bg-deep rounded-[24px] px-8 py-12 md:p-14 text-center relative overflow-hidden">
   <span className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-white/5"/><span className="absolute -bottom-14 -right-8 w-56 h-56 rounded-full bg-mustard/10"/>
   <h2 className="bn relative text-white text-[27px] md:text-[34px] font-bold">অর্ডার করতে কল করুন, বাকিটা আমাদের দায়িত্ব</h2>
   <p className="bn relative text-white/70 mt-3">প্রতিদিন সকাল ৯টা থেকে রাত ১০টা — বাংলায় কথা বলুন, ক্যাশ অন ডেলিভারিতে পান।</p>
   <div className="relative flex gap-3.5 justify-center mt-8 flex-wrap">
    <a href={PHONE_LINK} className="btn-m !rounded-full h-[54px] px-8 inline-flex items-center gap-2.5 text-[16px]"><Icon n="phone" s={19}/>{PHONE}</a>
    <a href={WA} target="_blank" rel="noreferrer" className="bn h-[54px] px-8 inline-flex items-center gap-2.5 rounded-full border-2 border-white/70 text-white font-bold hover:bg-wa hover:border-wa transition"><Icon n="chat" s={19}/>WhatsApp করুন</a></div>
  </div></section>
 </>;
}
