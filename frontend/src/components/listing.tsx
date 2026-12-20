"use client";
import { useEffect, useState } from "react";
import { api, taka, type Product } from "@/lib/api";
import { ApiDown, CardV, Crumbs, Empty, Icon, Skeletons } from "./ui";
const SORTS=[["recommended","Recommended"],["price_asc","Price: Low to High"],["price_desc","Price: High to Low"],["newest","Newest"],["name_asc","Name: A–Z"],["name_desc","Name: Z–A"]];
export function Listing({category,title,bn}:{category?:string;title:string;bn?:string}){
 const [d,setD]=useState<any>(null);const [err,setErr]=useState("");const [busy,setBusy]=useState(true);
 const [sort,setSort]=useState("recommended");const [weights,setWeights]=useState<string[]>([]);const [avail,setAvail]=useState("");
 const [min,setMin]=useState<number|null>(null);const [max,setMax]=useState<number|null>(null);const [bounds,setBounds]=useState<[number,number]>([0,4000]);
 const [page,setPage]=useState(1);const [facet,setFacet]=useState<any[]>([]);const [openF,setOpenF]=useState(false);const [n,setN]=useState(0);
 useEffect(()=>{let on=true;setBusy(true);setErr("");
  const q=new URLSearchParams({sort,page:String(page),per_page:"25"});
  if(category)q.set("category",category); if(weights.length)q.set("weights",weights.join(","));
  if(avail)q.set("availability",avail); if(min!==null)q.set("min_price",String(min)); if(max!==null)q.set("max_price",String(max));
  api<any>(`/products?${q}`).then(x=>{if(!on)return;setD(x);if(x.weights?.length&&!weights.length)setFacet(x.weights);
   if(x.price_min!==undefined&&min===null){setBounds([Math.floor(x.price_min),Math.ceil(x.price_max)])}}).catch(e=>on&&setErr(e.message)).finally(()=>on&&setBusy(false));
  return()=>{on=false}},[category,sort,weights,avail,min,max,page,n]); // eslint-disable-line
 const active=weights.length+(avail?1:0)+(min!==null||max!==null?1:0);
 const reset=()=>{setWeights([]);setAvail("");setMin(null);setMax(null);setPage(1)};
 const items:Product[]=d?.items||[];
 const filters=<div className="bg-white border border-line rounded-2xl p-6">
  <div className="flex items-center gap-2"><span className="text-deep"><Icon n="filter" s={18}/></span><h3 className="font-bold text-deep">Filter</h3>
   {active>0&&<span className="bg-mustard text-[11px] font-extrabold px-2 py-0.5 rounded-full">{active}</span>}
   <button onClick={reset} className="ml-auto text-[13px] font-semibold text-bright hover:underline">Reset</button></div>
  <div className="mt-7"><h4 className="text-[11.5px] font-extrabold tracking-[.14em] text-ink/50">WEIGHT · <span className="bn tracking-normal">ওজন</span></h4>
   <div className="flex flex-wrap gap-2 mt-3.5">{facet.map((w:any)=>{const on=weights.includes(w.weight);return <button key={w.weight}
    onClick={()=>{setPage(1);setWeights(on?weights.filter(x=>x!==w.weight):[...weights,w.weight])}}
    className={`bn px-3.5 h-9 rounded-full text-[13.5px] font-semibold border transition ${on?"bg-deep text-white border-deep":"bg-cream border-line hover:border-mustard"}`}>{w.weight_bn||w.weight} <span className={on?"text-mustard":"text-ink/40"}>({w.count})</span></button>})}
    {facet.length===0&&<p className="bn text-sm text-ink/45">—</p>}</div></div>
  <div className="mt-8 pt-6 border-t border-line"><h4 className="text-[11.5px] font-extrabold tracking-[.14em] text-ink/50">PRICE · <span className="bn tracking-normal">দাম</span></h4>
   <div className="mt-4 space-y-1">
    <input type="range" className="w-full" min={bounds[0]} max={bounds[1]} value={min??bounds[0]} onChange={e=>{setPage(1);setMin(Math.min(+e.target.value,(max??bounds[1])-10))}}/>
    <input type="range" className="w-full" min={bounds[0]} max={bounds[1]} value={max??bounds[1]} onChange={e=>{setPage(1);setMax(Math.max(+e.target.value,(min??bounds[0])+10))}}/></div>
   <div className="flex justify-between text-sm font-bold text-deep mt-2"><span className="bg-cream border border-line rounded-lg px-3 py-1.5">{taka(min??bounds[0])}</span><span className="text-ink/35 self-center">—</span><span className="bg-cream border border-line rounded-lg px-3 py-1.5">{taka(max??bounds[1])}</span></div></div>
  <div className="mt-8 pt-6 border-t border-line"><h4 className="text-[11.5px] font-extrabold tracking-[.14em] text-ink/50">AVAILABILITY</h4>
   <div className="space-y-2.5 mt-3.5">{[["in","স্টকে আছে · In stock"],["out","স্টক শেষ · Out of stock"]].map(([v,l])=>
    <label key={v} className="bn flex gap-2.5 items-center text-[14.5px] cursor-pointer"><input type="checkbox" checked={avail===v} onChange={e=>{setPage(1);setAvail(e.target.checked?v:"")}} className="accent-[#0B3D2E] w-4 h-4"/>{l}</label>)}</div></div>
 </div>;
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],...(category?[["সব পণ্য","/shop"] as [string,string]]:[]),[bn||title]]}/>
  <div className="text-center mt-7 mb-10"><h1 className="text-[30px] md:text-[36px] font-bold text-deep">{title}{bn&&<span className="bn text-ink/45 text-[22px] font-semibold"> · {bn}</span>}</h1>
   <div className="w-14 h-1 rounded-full bg-mustard mx-auto mt-3"/></div>
  {err?<ApiDown err={err} retry={()=>setN(x=>x+1)}/>:<div className="grid lg:grid-cols-[260px_1fr] gap-7 items-start">
   <aside className="hidden lg:block sticky top-[150px]">{filters}</aside>
   <div>
    <div className="flex items-center gap-3 mb-6 flex-wrap">
     <button onClick={()=>setOpenF(!openF)} className="lg:hidden flex gap-2 items-center bg-white border border-line rounded-full px-4 h-10 font-semibold text-sm"><Icon n="filter" s={16}/>Filter{active>0&&<span className="bg-mustard text-[11px] font-extrabold px-1.5 rounded-full">{active}</span>}</button>
     <p className="bn text-ink/60 text-[14.5px]"><b className="text-deep">{d?.total??"—"}</b> টি পণ্য</p>
     <label className="ml-auto flex items-center gap-2.5 text-sm"><span className="text-ink/55 font-medium hidden sm:block">Sort by</span>
      <select value={sort} onChange={e=>{setPage(1);setSort(e.target.value)}} className="bg-white border border-line rounded-[10px] h-11 px-3.5 font-semibold text-deep outline-none cursor-pointer">
       {SORTS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label></div>
    {openF&&<div className="lg:hidden mb-6">{filters}</div>}
    {busy&&!d?<Skeletons n={9}/>:items.length===0?<Empty t="এই ফিল্টারে কোনো পণ্য নেই" s="ফিল্টার কমিয়ে আবার দেখুন।" action={<button onClick={reset} className="btn-m bn px-7 h-11">ফিল্টার মুছুন</button>}/>
    :<div className={`grid grid-cols-2 md:grid-cols-3 ${category?"xl:grid-cols-3":"xl:grid-cols-4"} gap-5 ${busy?"opacity-60":""}`}>{items.map(p=><CardV key={p.id} p={p}/>)}</div>}
    {d&&d.pages>1&&<div className="flex items-center justify-center gap-3 mt-12">
     <button disabled={page<=1} onClick={()=>{setPage(page-1);scrollTo({top:0,behavior:"smooth"})}} className="h-11 px-5 rounded-[10px] bg-white border border-line font-bold text-deep disabled:opacity-40 flex gap-1 items-center"><Icon n="chevL" s={15}/>Prev</button>
     {Array.from({length:d.pages}).map((_,i)=><button key={i} onClick={()=>{setPage(i+1);scrollTo({top:0,behavior:"smooth"})}} className={`w-11 h-11 rounded-[10px] font-bold ${page===i+1?"bg-deep text-white":"bg-white border border-line text-deep"}`}>{i+1}</button>)}
     <span className="text-sm text-ink/50 hidden sm:block">Page {page} of {d.pages}</span>
     <button disabled={page>=d.pages} onClick={()=>{setPage(page+1);scrollTo({top:0,behavior:"smooth"})}} className="h-11 px-5 rounded-[10px] bg-white border border-line font-bold text-deep disabled:opacity-40 flex gap-1 items-center">Next<Icon n="chevR" s={15}/></button></div>}
   </div></div>}
 </div>;
}
