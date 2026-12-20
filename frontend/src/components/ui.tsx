"use client";
import Link from "next/link";
import { imgOf, taka, titleOf, type Product } from "@/lib/api";
import { useStore } from "./store";
const P:Record<string,React.ReactNode>={
 cart:<><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.5a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21.5 7H6"/></>,
 search:<><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></>,
 user:<><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/></>,
 truck:<><path d="M2 6h12v11H2zM14 10h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></>,
 menu:<path d="M4 7h16M4 12h16M4 17h16"/>,
 leaf:<><path d="M5 20C5 11 10 4 20 4c0 10-6 16-14 16"/><path d="M5 20C8 14 12 10 17 7"/></>,
 phone:<path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>,
 chat:<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12Z"/>,
 shield:<><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-4"/></>,
 flask:<><path d="M10 3h4M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 15h9"/></>,
 ret:<><path d="M4 9a8 8 0 1 1-1 6"/><path d="M4 4v5h5"/></>,
 x:<path d="M6 6l12 12M18 6L6 18"/>, check:<path d="m4 12 5 5L20 6"/>,
 chevL:<path d="m15 5-7 7 7 7"/>, chevR:<path d="m9 5 7 7-7 7"/>,
 bag:<><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></>,
 pin:<><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></>,
 mail:<><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
 play:<><circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/></>,
 expand:<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/>,
 filter:<path d="M4 6h16M7 12h10M10 18h4"/>,
 plus:<path d="M12 5v14M5 12h14"/>,
};
export const Icon=({n,s=20,c=""}:{n:string;s?:number;c?:string})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={c} aria-hidden>{P[n]||P.leaf}</svg>;
export const Logo=({dark=false}:{dark?:boolean})=><Link href="/" className="flex items-center gap-3 shrink-0">
 <span className="w-[52px] h-[52px] rounded-full bg-white ring-2 ring-mustard/90 grid place-items-center relative overflow-hidden">
  <span className="absolute inset-[5px] rounded-full border border-deep/15"/><span className="text-bright"><Icon n="leaf" s={28}/></span>
  <span className="absolute bottom-[7px] w-5 h-[3px] rounded bg-mustard"/></span>
 <span className="leading-none">
  <span className={`block text-[21px] font-extrabold tracking-[.14em] ${dark?"text-deep":"text-white"}`}>PRAKRITI <span className="bn tracking-normal text-mustard text-[17px] font-bold hidden min-[430px]:inline">প্রকৃতি</span></span>
  <span className={`block text-[6.5px] tracking-[.15em] whitespace-nowrap mt-1.5 font-semibold ${dark?"text-deep/60":"text-white/70"}`}>NATURE, AS IT WAS MEANT TO BE</span>
 </span></Link>;
export const Heading=({children,sub}:{children:React.ReactNode;sub?:string})=><div className="text-center mb-8">
 <h2 className="text-[26px] md:text-[31px] font-bold text-deep bn leading-tight">{children}</h2>
 <div className="w-14 h-1 rounded-full bg-mustard mx-auto mt-3"/>{sub&&<p className="bn text-ink/60 mt-3 text-[15px]">{sub}</p>}</div>;
export const Price=({p,large=false}:{p:Product;large?:boolean})=><div className="flex items-baseline gap-2 flex-wrap">
 <span className={`${large?"text-[28px]":"text-[20px]"} font-bold text-sale`}>{taka(p.price)}</span>
 {!!p.compare_at&&p.compare_at>p.price&&<span className="text-ink/45 line-through text-[14px]">{taka(p.compare_at)}</span>}</div>;
export function BuyBtn({p,full=false}:{p:Product;full?:boolean}){
 const {setVariantFor}=useStore();
 return <button disabled={!p.in_stock} onClick={()=>setVariantFor(p)} className={`btn-m h-11 inline-flex items-center justify-center gap-2 text-[14.5px] ${full?"w-full":"w-[160px] max-w-full"}`}>
  <Icon n="cart" s={18}/>{p.in_stock?"Buy now":"Out of stock"}</button>;
}
export const CardH=({p}:{p:Product})=><article className="card p-4 md:p-5 flex gap-4 min-h-[172px] hover:shadow-[0_10px_30px_#0b3d2e14] hover:-translate-y-0.5 transition">
 <Link href={`/product/${p.slug}`} className="w-[35%] shrink-0"><img src={imgOf(p)} alt={titleOf(p)} loading="lazy" className="w-full h-full min-h-[132px] object-cover rounded-xl bg-mint"/></Link>
 <div className="flex-1 min-w-0 flex flex-col">
  <Link href={`/product/${p.slug}`} className="bn font-semibold text-[16.5px] leading-snug clamp2 hover:text-bright">{titleOf(p)}</Link>
  <div className="mt-2"><Price p={p}/></div><div className="mt-auto pt-3"><BuyBtn p={p}/></div>
 </div></article>;
export const CardV=({p}:{p:Product})=><article className="card overflow-hidden flex flex-col hover:shadow-[0_12px_32px_#0b3d2e16] hover:-translate-y-1 transition">
 <Link href={`/product/${p.slug}`}><img src={imgOf(p)} alt={titleOf(p)} loading="lazy" className="w-full aspect-[1/1.05] object-cover bg-mint"/></Link>
 <div className="p-4 flex flex-col flex-1">
  <Link href={`/product/${p.slug}`} className="bn font-semibold text-[15.5px] leading-snug clamp2 min-h-[44px] hover:text-bright">{titleOf(p)}</Link>
  <div className="mt-2 mb-3"><Price p={p}/></div><div className="mt-auto"><BuyBtn p={p} full/></div>
 </div></article>;
export const Skeletons=({n=6,h=false}:{n?:number;h?:boolean})=><div className={`grid gap-5 ${h?"md:grid-cols-2 xl:grid-cols-3":"grid-cols-2 md:grid-cols-3 xl:grid-cols-5"}`}>
 {Array.from({length:n}).map((_,i)=><div key={i} className="card p-4 animate-pulse"><div className={`${h?"h-[132px]":"aspect-square"} bg-mint rounded-xl`}/><div className="h-4 bg-line rounded mt-4"/><div className="h-4 bg-line rounded mt-2 w-2/3"/><div className="h-11 bg-mustard/30 rounded-[10px] mt-4"/></div>)}</div>;
export const ApiDown=({err,retry}:{err?:string;retry?:()=>void})=><div className="card max-w-xl mx-auto text-center p-10 my-10">
 <span className="w-16 h-16 rounded-full bg-mint text-deep grid place-items-center mx-auto"><Icon n="leaf" s={30}/></span>
 <h3 className="bn text-xl font-bold text-deep mt-5">সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না</h3>
 <p className="bn text-ink/60 mt-2 leading-relaxed">একটু পর আবার চেষ্টা করুন। অর্ডার করতে সরাসরি কল করুন — আমরা সাহায্য করব।</p>
 {err&&<p className="text-xs text-ink/40 mt-3">{err}</p>}
 {retry&&<button onClick={retry} className="btn-m px-7 h-11 mt-6 bn">আবার চেষ্টা করুন</button>}</div>;
export const Empty=({t="কিছু পাওয়া যায়নি",s="",action}:{t?:string;s?:string;action?:React.ReactNode})=><div className="text-center py-16">
 <img src="/images/story/story-2.jpg" alt="" className="w-40 h-28 object-cover rounded-2xl mx-auto opacity-90"/>
 <h3 className="bn text-xl font-bold text-deep mt-6">{t}</h3>{s&&<p className="bn text-ink/60 mt-2">{s}</p>}{action&&<div className="mt-6">{action}</div>}</div>;
export const Crumbs=({items}:{items:[string,string?][]})=><nav className="text-[13px] text-ink/55 flex flex-wrap gap-1.5 items-center bn">
 {items.map(([l,h],i)=><span key={i} className="flex gap-1.5 items-center">{i>0&&<span className="text-ink/30">/</span>}{h?<Link className="hover:text-bright" href={h}>{l}</Link>:<span className="text-deep font-semibold">{l}</span>}</span>)}</nav>;
