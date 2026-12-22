"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, PHONE_LINK, taka, titleOf, WA, type Product, type Variant } from "@/lib/api";
import { useFetch, useStore } from "./store";
import { ApiDown, CardV, Crumbs, Heading, Icon, Skeletons } from "./ui";

export function PDP({slug}:{slug:string}){
 const {data:p,err,loading,retry}=useFetch<Product>(()=>api(`/products/${slug}`),[slug]);
 const [sel,setSel]=useState<Variant|null>(null);const [qty,setQty]=useState(1);const [img,setImg]=useState(0);const [full,setFull]=useState(false);
 const [recent,setRecent]=useState<Product[]>([]);const s=useStore();
 useEffect(()=>{if(!p)return;const want=p.variants?.find(x=>x.is_default)||p.variants?.[p.variants.length-1];
  const v=want&&want.stock<=0?([...(p.variants||[])].reverse().find(x=>x.stock>0)||want):want;setSel(v||null);setImg(0);setQty(1);
  try{const prev:string[]=JSON.parse(localStorage.getItem("prakriti_recent")||"[]");
   localStorage.setItem("prakriti_recent",JSON.stringify([p.slug,...prev.filter(x=>x!==p.slug)].slice(0,10)));
   const others=prev.filter(x=>x!==p.slug).slice(0,5);
   if(others.length)Promise.all(others.map(x=>api<Product>(`/products/${x}`).catch(()=>null))).then(r=>setRecent(r.filter(Boolean) as Product[]));
   else if(p.recently?.length)setRecent(p.recently.slice(0,5));
  }catch{}},[p?.slug]); // eslint-disable-line
 if(loading)return <div className="wrap pt-10"><Skeletons n={4}/></div>;
 if(err||!p)return <div className="wrap"><ApiDown err={err} retry={retry}/></div>;
 const images=(p.images?.length?p.images:[p.image]).filter(Boolean);
 const v=sel||p.variants?.[0];
 const price=v?.price??p.price, cmp=v?.compare_at??p.compare_at, out=!p.in_stock||(v?v.stock<=0:false);
 const act=(buy:boolean)=>{if(!v)return;s.add(p,v,qty);buy?s.setCheckout(true):s.setDrawer(true)};
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],...(p.category?[[p.category.name,`/category/${p.category.slug}`] as [string,string]]:[]),[p.title_bn||titleOf(p)]]}/>
  <div className="bg-white border border-line rounded-[20px] mt-5 p-5 md:p-9 shadow-[0_10px_40px_#0b3d2e0d]">
   <div className="grid lg:grid-cols-2 gap-8 xl:gap-14">
    <div className="flex gap-4">
     <div className="hidden sm:flex flex-col gap-3 w-[94px] shrink-0">{images.map((x,i)=>
      <button key={i} onClick={()=>setImg(i)} className={`rounded-xl overflow-hidden border-2 transition ${img===i?"border-mustard":"border-line opacity-70 hover:opacity-100"}`}>
       <img src={x} alt="" className="w-full h-[94px] object-cover bg-mint"/></button>)}</div>
     <div className="flex-1 min-w-0">
      <div className="relative rounded-2xl overflow-hidden bg-mint">
       <img src={images[img]} alt={titleOf(p)} className="w-full aspect-square max-h-[520px] object-cover"/>
       {images.length>1&&<><button aria-label="Previous image" onClick={()=>setImg((img-1+images.length)%images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 shadow grid place-items-center text-deep"><Icon n="chevL" s={18}/></button>
       <button aria-label="Next image" onClick={()=>setImg((img+1)%images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/92 shadow grid place-items-center text-deep"><Icon n="chevR" s={18}/></button></>}
       <button aria-label="Fullscreen" onClick={()=>setFull(true)} className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/92 shadow grid place-items-center text-deep"><Icon n="expand" s={17}/></button>
      </div>
      <div className="flex sm:hidden gap-2.5 mt-3">{images.map((x,i)=><button key={i} onClick={()=>setImg(i)} className={`rounded-lg overflow-hidden border-2 ${img===i?"border-mustard":"border-line"}`}><img src={x} alt="" className="w-16 h-16 object-cover"/></button>)}</div>
      <a href="https://youtube.com" target="_blank" rel="noreferrer" className="bn inline-flex items-center gap-2.5 mt-5 font-semibold text-deep hover:text-order transition">
       <span className="w-9 h-9 rounded-full bg-order text-white grid place-items-center"><Icon n="play" s={17}/></span>ভিডিওতে দেখুন — কীভাবে সংগ্রহ ও প্যাক করা হয়</a>
     </div></div>
    <div>
     <h1 className="bn text-[28px] md:text-[32px] font-bold text-deep leading-[1.25]">{titleOf(p)}</h1>
     {(p.short_bn||p.short_en)&&<p className="bn text-ink/62 leading-relaxed mt-3.5">{p.short_bn||p.short_en}</p>}
     <div className="flex items-baseline gap-3 mt-5 flex-wrap">
      <span className="text-[32px] font-extrabold text-sale">{taka(price)}</span>
      {!!cmp&&cmp>price&&<><span className="text-ink/42 line-through text-[17px]">{taka(cmp)}</span>
      <span className="bn bg-sale/10 text-sale text-[12.5px] font-bold px-2.5 py-1 rounded-full">{taka(cmp-price)} সাশ্রয়</span></>}
      {out&&<span className="bn bg-ink/8 text-ink/60 text-[12.5px] font-bold px-3 py-1 rounded-full">স্টক শেষ</span>}</div>
     {p.variants?.length>0&&<div className="mt-7">
      <p className="font-bold text-deep text-[15px]">Select Weight <span className="bn text-ink/45 font-medium">· ওজন বাছুন</span></p>
      <div className="flex flex-wrap gap-2.5 mt-3.5">{p.variants.map(x=><button key={x.id} disabled={x.stock<=0} onClick={()=>{setSel(x);setQty(q=>Math.max(1,Math.min(q,x.stock)))}}
       className={`bn px-5 py-3 rounded-[10px] border-2 font-semibold text-[14.5px] transition disabled:opacity-40 disabled:line-through ${v?.id===x.id?"border-bright bg-mint text-deep shadow-[0_0_0_3px_#3fa34d1c]":"border-line bg-white hover:border-mustard"}`}>
       {x.weight_bn||x.weight}<span className="block text-[11.5px] font-bold text-sale mt-0.5">{taka(x.price)}</span></button>)}</div></div>}
     <div className="mt-7"><p className="font-bold text-deep text-[15px] mb-3">Quantity <span className="bn text-ink/45 font-medium">· পরিমাণ</span></p>
      <div className="flex gap-2">
       <button onClick={()=>setQty(Math.max(1,qty-1))} className="w-12 h-12 border-2 border-line rounded-[10px] font-bold text-lg bg-white hover:border-mustard">−</button>
       <span className="w-16 h-12 border-2 border-line rounded-[10px] grid place-items-center font-extrabold text-deep bg-cream">{qty}</span>
       <button disabled={!!v&&qty>=v.stock} onClick={()=>setQty(qty+1)} className="disabled:opacity-40 w-12 h-12 border-2 border-line rounded-[10px] font-bold text-lg bg-white hover:border-mustard">+</button>
       <span className="bn self-center text-sm text-ink/55 ml-2">মোট <b className="text-deep">{taka(price*qty)}</b></span></div></div>
     <div className="grid sm:grid-cols-2 gap-3 mt-8">
      <button disabled={out} onClick={()=>act(false)} className="h-14 rounded-[10px] bg-white border-2 border-ink font-bold text-ink flex items-center justify-center gap-2.5 hover:bg-cream disabled:opacity-40"><Icon n="cart" s={19}/>Add to Cart</button>
      <button disabled={out} onClick={()=>act(true)} className="bn h-14 rounded-[10px] bg-order text-white font-bold text-[16px] flex items-center justify-center gap-2.5 hover:brightness-110 shadow-[0_10px_24px_#e6394633] disabled:opacity-40"><Icon n="bag" s={19}/>অর্ডার করুন · Order Now</button>
      <a href={`${WA}?text=${encodeURIComponent("আসসালামু আলাইকুম, আমি এই পণ্যটি অর্ডার করতে চাই: "+titleOf(p)+" ("+(v?.weight_bn||v?.weight||"")+")")}`} target="_blank" rel="noreferrer" className="h-14 rounded-[10px] bg-wa text-white font-bold flex items-center justify-center gap-2.5 hover:brightness-105"><Icon n="chat" s={19}/>WhatsApp Order</a>
      <a href={PHONE_LINK} className="bn h-14 rounded-[10px] bg-white border-2 border-ink font-bold text-ink flex items-center justify-center gap-2.5 hover:bg-cream"><Icon n="phone" s={18}/>কল করে অর্ডার করুন</a>
     </div>
     <div className="grid grid-cols-3 gap-3 mt-8 text-center">
      {[["flask","ল্যাব-পরীক্ষিত"],["truck","২৪–৪৮ ঘণ্টায় ডেলিভারি"],["ret","৭ দিনের রিটার্ন"]].map(([i,l])=>
       <div key={l} className="bg-cream border border-line rounded-xl py-3.5 px-2"><span className="text-mustard-d grid place-items-center"><Icon n={i} s={20}/></span><p className="bn text-[12px] font-semibold text-deep mt-1.5 leading-tight">{l}</p></div>)}
     </div>
     {p.category&&<p className="text-sm text-ink/55 mt-6">Category: <Link href={`/category/${p.category.slug}`} className="font-bold text-bright hover:underline">{p.category.name}</Link></p>}
    </div>
   </div>
   <div className="mt-12 pt-10 border-t border-line grid lg:grid-cols-[1fr_340px] gap-12">
    <article>
     <h2 className="text-[23px] font-bold text-deep">Product Details</h2><div className="w-12 h-1 bg-mustard rounded mt-2.5 mb-6"/>
     <div className="prose-p bn">{(p.description_bn||"").split(/\n+/).filter(Boolean).map((x,i)=><p key={i}>{x}</p>)}</div>
     {p.description_en&&<div className="prose-p mt-6 pt-6 border-t border-dashed border-line">{p.description_en.split(/\n+/).filter(Boolean).map((x,i)=><p key={i}>{x}</p>)}</div>}
     <div className="grid sm:grid-cols-2 gap-4 mt-8">{images.slice(1,3).map((x,i)=><img key={i} src={x} alt="" className="rounded-2xl h-56 w-full object-cover"/>)}</div>
    </article>
    <aside>
     {!!p.benefits?.length&&<div className="bg-mint/70 border border-bright/15 rounded-2xl p-6">
      <h3 className="bn font-bold text-deep text-[17px]">উপকারিতা</h3>
      <ul className="space-y-3 mt-4">{p.benefits.map((b,i)=><li key={i} className="bn flex gap-2.5 text-[14.5px] leading-relaxed text-ink/80"><span className="text-bright mt-0.5 shrink-0"><Icon n="check" s={16}/></span>{b}</li>)}</ul></div>}
     <div className="bg-deep rounded-2xl p-6 mt-5 text-white">
      <h3 className="bn font-bold text-[17px]">কোনটা আপনার জন্য?</h3>
      <p className="bn text-white/70 text-[13.5px] leading-relaxed mt-2">দ্বিধা থাকলে হাকিমের ফ্রি পরামর্শ নিন — শরীর অনুযায়ী সঠিক খাবার বেছে দেবেন।</p>
      <Link href="/hakim-consultation" className="btn-m bn inline-flex h-11 px-6 items-center mt-4 text-sm">ফ্রি পরামর্শ</Link></div>
    </aside>
   </div>
  </div>
  {!!p.related?.length&&<section className="mt-16"><Heading>Related Products</Heading>
   <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5">{p.related.slice(0,20).map(x=><CardV key={x.id} p={x}/>)}</div></section>}
  {recent.length>0&&<section className="mt-16"><Heading>Recently Viewed</Heading>
   <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-5">{recent.map(x=><CardV key={x.id} p={x}/>)}</div></section>}
  {full&&<div className="fixed inset-0 z-[110] bg-deeper/95 grid place-items-center p-5" onClick={()=>setFull(false)}>
   <img src={images[img]} alt={titleOf(p)} className="max-h-[92vh] max-w-full rounded-2xl object-contain"/>
   <button className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white grid place-items-center" aria-label="Close"><Icon n="x" s={19}/></button></div>}
 </div>;
}
