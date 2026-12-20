"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { api, CATS, PHONE, PHONE_LINK, taka, titleOf, WA, type Product } from "@/lib/api";
import { useStore } from "./store";
import { Icon, Logo } from "./ui";
import { GlobalModals } from "./modals";

function Highlight({t,q}:{t:string;q:string}){
 if(!q.trim())return <>{t}</>;
 const i=t.toLowerCase().indexOf(q.trim().toLowerCase());
 if(i<0)return <>{t}</>;
 return <>{t.slice(0,i)}<mark>{t.slice(i,i+q.trim().length)}</mark>{t.slice(i+q.trim().length)}</>;
}
function SearchBox(){
 const [q,setQ]=useState("");const [items,setItems]=useState<Product[]>([]);const [open,setOpen]=useState(false);const [busy,setBusy]=useState(false);const router=useRouter();const ref=useRef<HTMLDivElement>(null);
 useEffect(()=>{const h=(e:MouseEvent)=>{if(!ref.current?.contains(e.target as Node))setOpen(false)};document.addEventListener("mousedown",h);return()=>document.removeEventListener("mousedown",h)},[]);
 useEffect(()=>{if(q.trim().length<1){setItems([]);return}setBusy(true);const t=setTimeout(()=>{api<any>(`/search/suggest?q=${encodeURIComponent(q.trim())}`).then(d=>{setItems(d.items||d||[]);setOpen(true)}).catch(()=>setItems([])).finally(()=>setBusy(false))},220);return()=>clearTimeout(t)},[q]);
 const go=()=>{if(q.trim()){setOpen(false);router.push(`/search?search=${encodeURIComponent(q.trim())}`)}};
 return <div ref={ref} className="relative flex-1 max-w-[620px] mx-auto w-full">
  <div className="flex bg-white rounded-full h-11 p-1 pl-5 items-center shadow-[0_4px_18px_#0003]">
   <input value={q} onChange={e=>setQ(e.target.value)} onFocus={()=>items.length&&setOpen(true)} onKeyDown={e=>e.key==="Enter"&&go()}
    placeholder="মধু, ঘি, খেজুর খুঁজুন…" className="bn flex-1 min-w-0 outline-none text-[14.5px] text-ink placeholder:text-ink/40 bg-transparent"/>
   <button onClick={go} aria-label="Search" className="w-11 h-9 rounded-full bg-deep text-white grid place-items-center hover:bg-bright transition shrink-0"><Icon n="search" s={18}/></button></div>
  {open&&q.trim()&&<div className="absolute top-[52px] left-0 right-0 bg-white rounded-2xl shadow-2xl border border-line overflow-hidden z-[80] anim-pop text-ink">
   <div className="max-h-[340px] overflow-auto">
   {busy?<p className="bn p-5 text-sm text-ink/55">খোঁজা হচ্ছে…</p>:items.length===0?<p className="bn p-5 text-sm text-ink/55">“{q}” এর জন্য কিছু পাওয়া যায়নি।</p>
   :items.map(p=><Link key={p.id} href={`/product/${p.slug}`} onClick={()=>setOpen(false)} className="flex gap-3 items-center px-4 py-2.5 hover:bg-cream border-b border-line/60 last:border-0">
     <img src={p.image} alt="" className="w-11 h-11 rounded-lg object-cover bg-mint shrink-0"/>
     <span className="flex-1 min-w-0"><span className="bn font-semibold text-[13.5px] clamp2 leading-snug block"><Highlight t={titleOf(p)} q={q}/></span>
     {p.category&&<span className="text-[11px] text-ink/45">{p.category.name}</span>}</span>
     <b className="text-sale text-sm shrink-0">{taka(p.price)}</b></Link>)}</div>
   {items.length>0&&<button onClick={go} className="bn w-full py-3 bg-cream font-bold text-deep text-sm hover:bg-mint">সব ফলাফল দেখুন ({items.length})</button>}
  </div>}</div>;
}
export function Header(){
 const {count,setDrawer,token}=useStore();const path=usePathname();const [more,setMore]=useState(false);const navRef=useRef<HTMLDivElement>(null);
 const scrollNav=(d:number)=>navRef.current?.scrollBy({left:d*360,behavior:"smooth"});
 const Item=({icon,label,href,onClick,badge}:{icon:string;label:string;href?:string;onClick?:()=>void;badge?:number})=>{
  const inner=<><span className="relative"><Icon n={icon} s={23}/>{badge!==undefined&&<span className="absolute -top-2 -right-3 bg-mustard text-[#231A00] text-[10px] font-extrabold min-w-[18px] h-[18px] px-1 rounded-full grid place-items-center">{badge}</span>}</span><span className="text-[11.5px] font-medium whitespace-nowrap">{label}</span></>;
  const cls="flex flex-col items-center gap-1 text-white/92 hover:text-mustard transition px-1";
  return href?<Link href={href} className={cls}>{inner}</Link>:<button onClick={onClick} className={cls}>{inner}</button>;};
 return <header className="sticky top-0 z-[70] bg-deep shadow-[0_6px_24px_#0b3d2e33]">
  <div className="wrap flex items-center gap-4 md:gap-7 pt-3.5 pb-3">
   <Logo/>
   <div className="hidden md:flex flex-1"><SearchBox/></div>
   <nav className="flex items-start gap-3 md:gap-6 ml-auto">
    <span className="hidden sm:block"><Item icon="truck" label="Order Track" href="/tracking"/></span>
    <Item icon="user" label={token?"My Account":"Sign In"} href="/my-account"/>
    <Item icon="cart" label="Cart" badge={count} onClick={()=>setDrawer(true)}/>
    <div className="relative"><Item icon="menu" label="More" onClick={()=>setMore(!more)}/>
     {more&&<div className="absolute right-0 top-[58px] w-64 bg-white rounded-2xl shadow-2xl border border-line p-2 z-[80] anim-pop text-ink" onMouseLeave={()=>setMore(false)}>
      {[["হাকিম পরামর্শ","/hakim-consultation"],["ব্লগ","/blog"],["সব পণ্য","/shop"],["আমাদের সম্পর্কে","/about-us"],["কীভাবে অর্ডার করবেন","/how-to-order"],["সাধারণ জিজ্ঞাসা","/faq"],["যোগাযোগ","/contact-us"],["অভিযোগ","/complaint"],["পণ্য ফেরত","/product-returns"]].map(([l,h])=>
       <Link key={h} href={h} onClick={()=>setMore(false)} className="bn block px-4 py-2.5 rounded-xl font-medium text-[14.5px] hover:bg-cream hover:text-deep">{l}</Link>)}
      <a href={PHONE_LINK} className="flex gap-2 items-center px-4 py-3 mt-1 rounded-xl bg-mint font-bold text-deep text-sm"><Icon n="phone" s={16}/>{PHONE}</a></div>}
    </div>
   </nav></div>
  <div className="md:hidden wrap pb-3"><SearchBox/></div>
  <div className="border-t border-white/10 relative">
   <div className="wrap relative flex items-center">
    <button onClick={()=>scrollNav(-1)} aria-label="Scroll categories left" className="hidden lg:grid absolute left-0 z-10 w-8 h-8 rounded-full bg-deeper text-mustard place-items-center shadow"><Icon n="chevL" s={16}/></button>
    <div ref={navRef} className="flex gap-8 overflow-x-auto no-scrollbar h-11 items-stretch lg:mx-9 w-full">
     {CATS.map(c=>{const active=path===`/category/${c.slug}`;return <Link key={c.slug} href={`/category/${c.slug}`}
      className={`relative flex items-center whitespace-nowrap text-[14.5px] font-semibold transition ${active?"text-mustard":"text-white hover:text-mustard"}`}>{c.name}
      {active&&<span className="absolute left-0 right-0 bottom-0 h-[3px] bg-mustard rounded-t"/>}</Link>})}
    </div>
    <div className="pointer-events-none absolute right-8 top-0 h-full w-14 bg-gradient-to-l from-deep to-transparent hidden lg:block"/>
    <button onClick={()=>scrollNav(1)} aria-label="Scroll categories right" className="hidden lg:grid absolute right-0 z-10 w-8 h-8 rounded-full bg-deeper text-mustard place-items-center shadow"><Icon n="chevR" s={16}/></button>
   </div></div></header>;
}
export function Footer(){
 const [email,setEmail]=useState("");const [ok,setOk]=useState(false);
 const col=(t:string,links:[string,string][])=><div><h4 className="text-white font-bold text-[15px] mb-4">{t}<span className="block w-8 h-[3px] bg-mustard rounded mt-2"/></h4>
  <ul className="space-y-2.5">{links.map(([l,h])=><li key={h}><Link href={h} className="text-white/70 hover:text-mustard text-[13.5px]">{l}</Link></li>)}</ul></div>;
 return <footer className="bg-deep text-white mt-20">
  <div className="wrap py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr]">
   <div><Logo/>
    <p className="bn text-white/68 text-[14px] leading-relaxed mt-5 max-w-xs">বাংলার খামার, বন আর মৌচাক থেকে সরাসরি — ল্যাব-পরীক্ষিত খাঁটি খাবার, কোনো ভেজাল ছাড়া।</p>
    <div className="flex gap-3 mt-6">
     <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="w-10 h-10 rounded-full bg-white/10 grid place-items-center font-extrabold hover:bg-mustard hover:text-deep transition">f</a>
     <a href={WA} target="_blank" rel="noreferrer" aria-label="WhatsApp" className="w-10 h-10 rounded-full bg-white/10 grid place-items-center hover:bg-wa transition"><Icon n="chat" s={18}/></a>
     <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube" className="w-10 h-10 rounded-full bg-white/10 grid place-items-center hover:bg-order transition"><Icon n="play" s={18}/></a></div>
    {ok?<p className="bn text-mustard font-semibold text-sm mt-6">ধন্যবাদ! আপনি তালিকায় আছেন।</p>:
    <form className="flex mt-6 max-w-xs" onSubmit={e=>{e.preventDefault();import("@/lib/api").then(({post})=>post("/leads",{type:"newsletter",email,message:"Newsletter signup"})).catch(()=>{});setOk(true)}}>
     <input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email for offers" className="flex-1 min-w-0 bg-white/10 border border-white/15 rounded-l-full px-4 py-2.5 text-sm outline-none placeholder:text-white/40"/>
     <button className="bg-mustard text-[#231A00] font-bold text-sm px-4 rounded-r-full">Join</button></form>}
   </div>
   {col("Quick Links",[["Shop All","/shop"],["Hakim Consultation","/hakim-consultation"],["Blog","/blog"],["About Us","/about-us"],["Contact Us","/contact-us"]])}
   {col("Useful Links",[["My Account","/my-account"],["Order Tracking","/tracking"],["How to Order","/how-to-order"],["FAQ","/faq"],["Complaint","/complaint"]])}
   {col("Help & Policy",[["Privacy Policy","/privacy-policy"],["Cookie Policy","/cookie-policy"],["Terms & Conditions","/terms-and-conditions"],["Return & Refund","/return-and-refund-policy"],["Product Returns","/product-returns"]])}
   <div><h4 className="text-white font-bold text-[15px] mb-4">Contact<span className="block w-8 h-[3px] bg-mustard rounded mt-2"/></h4>
    <ul className="space-y-3.5 text-[13.5px] text-white/72">
     <li className="flex gap-2.5"><span className="text-mustard mt-0.5"><Icon n="pin" s={16}/></span><span className="bn">প্রকৃতি হাউস, মিরপুর রোড,<br/>ঢাকা ১২০৫, বাংলাদেশ</span></li>
     <li className="flex gap-2.5 items-center"><span className="text-mustard"><Icon n="phone" s={16}/></span><a href={PHONE_LINK} className="font-semibold text-white">{PHONE}</a></li>
     <li className="flex gap-2.5 items-center"><span className="text-mustard"><Icon n="mail" s={16}/></span>care@prakriti.com.bd</li>
     <li className="flex gap-2.5 items-center"><span className="text-mustard"><Icon n="clock" s={16}/></span><span className="bn">প্রতিদিন সকাল ৯টা – রাত ১০টা</span></li></ul></div>
  </div>
  <div className="border-t border-white/10"><div className="wrap py-5 flex flex-wrap gap-4 items-center justify-between">
   <p className="text-white/55 text-[12.5px]">© {new Date().getFullYear()} Prakriti প্রকৃতি. All rights reserved.</p>
   <div className="flex gap-2 flex-wrap pr-16 md:pr-20">{["Cash on Delivery","bKash","Visa","Mastercard","Bank"].map(x=><span key={x} className="bg-white text-deep text-[10.5px] font-extrabold px-2.5 py-1.5 rounded-md">{x}</span>)}</div>
  </div></div></footer>;
}
export function Floating(){
 const {count,subtotal,setDrawer}=useStore();const [open,setOpen]=useState(false);const path=usePathname();
 // the right-edge cart tab and speed dial sit on top of order cards and totals
 if(["/my-account","/my-orders","/my-reorders","/my-coupons","/my-hakim-consultation","/my-reviews","/my-profile","/tracking"].includes(path||""))return null;
 return <>
  <button onClick={()=>setDrawer(true)} aria-label="Open cart" className="fixed right-0 top-1/2 -translate-y-1/2 z-[65] bg-mustard text-[#231A00] rounded-l-2xl shadow-[0_10px_30px_#0b3d2e40] w-[62px] sm:w-[74px] py-3.5 flex flex-col items-center gap-1 hover:w-[80px] transition-all">
   <Icon n="bag" s={24}/><span className="text-[11px] font-bold leading-none">{count} Items</span>
   <span className="bg-white rounded-md px-2 py-0.5 text-[12px] font-extrabold text-deep mt-1">{taka(subtotal)}</span></button>
  <div className="fixed right-5 bottom-5 z-[65] flex flex-col items-end gap-2.5">
   {open&&<div className="flex flex-col items-end gap-2.5 anim-pop">
    <p className="bn bg-white shadow-xl border border-line rounded-2xl px-4 py-2.5 text-[13px] font-semibold text-deep">কথা বলুন আমাদের সঙ্গে</p>
    {[{l:"Call করুন",i:"phone",h:PHONE_LINK,c:"bg-deep"},{l:"Messenger",i:"chat",h:"https://m.me/",c:"bg-[#0084FF]"},{l:"WhatsApp",i:"chat",h:WA,c:"bg-wa"}].map(x=>
     <a key={x.l} href={x.h} target={x.h.startsWith("http")?"_blank":undefined} rel="noreferrer" className="flex items-center gap-2.5 group">
      <span className="bn bg-white shadow-lg border border-line text-[12.5px] font-bold text-deep px-3 py-1.5 rounded-full">{x.l}</span>
      <span className={`${x.c} text-white w-12 h-12 rounded-full grid place-items-center shadow-xl group-hover:scale-110 transition`}><Icon n={x.i} s={21}/></span></a>)}
   </div>}
   <button onClick={()=>setOpen(!open)} aria-label="Contact options" className="w-[54px] h-[54px] rounded-full bg-bright text-white grid place-items-center shadow-[0_12px_30px_#3fa34d66] hover:scale-105 transition">
    <Icon n={open?"x":"chat"} s={25}/></button>
  </div></>;
}
export function Shell({children}:{children:React.ReactNode}){
 const path=usePathname();
 if(path?.startsWith("/admin"))return <>{children}<GlobalModals/></>;
 return <><Header/><main className="min-h-[60vh]">{children}</main><Footer/><Floating/><GlobalModals/></>;
}
