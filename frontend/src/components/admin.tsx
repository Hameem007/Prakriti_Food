"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api, patch, post, taka } from "@/lib/api";
import { Icon, Logo } from "./ui";
import { StatusPill } from "./pages1";

const NAV=[["","Dashboard","leaf"],["products","Products","bag"],["orders","Orders","truck"],["customers","Customers","user"],
 ["subscriptions","Subscriptions","ret"],["consultations","Consultations","chat"],["blog","Blog","menu"],["coupons","Coupons","check"],
 ["leads","Leads","mail"],["settings","Settings","filter"]];
const list=(d:any)=>Array.isArray(d)?d:[d?.items,d?.products,d?.orders].find(Array.isArray)||[];
export function Admin({section=""}:{section?:string}){
 const [token,setToken]=useState<string|null>(null);const [ready,setReady]=useState(false);
 const [email,setEmail]=useState("");const [pw,setPw]=useState("");const [err,setErr]=useState("");
 const [data,setData]=useState<any>(null);const [busy,setBusy]=useState(false);const [msg,setMsg]=useState("");const [n,setN]=useState(0);
 const [q,setQ]=useState("");const [form,setForm]=useState<any>(null);const [vals,setVals]=useState<Record<string,string>>({});
 useEffect(()=>{setToken(localStorage.getItem("prakriti_admin"));setReady(true)},[]);
 useEffect(()=>{if(!token)return;setBusy(true);setErr("");setData(null);
  const path=section===""?"/admin/stats":`/admin/${section}`;
  api<any>(path,undefined,token).then(d=>{setData(d);
   if(section==="settings"){const v:Record<string,string>={};(d.settings||[]).forEach((x:any)=>v[x.key]=x.value??"");setVals(v)}})
  .catch(e=>{if(e?.status===401||e?.status===403){localStorage.removeItem("prakriti_admin");setToken(null);setErr("Session expired — please sign in again.");return}setErr(e.message)})
  .finally(()=>setBusy(false))},[token,section,n]);
 if(!ready)return null;
 if(!token)return <div className="min-h-screen bg-deep grid place-items-center p-5 relative overflow-hidden">
  <img src="/images/story/story-1.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-25"/>
  <form className="relative bg-cream rounded-[22px] p-9 w-full max-w-[420px] shadow-2xl" onSubmit={async e=>{e.preventDefault();setErr("");
    try{const d=await post("/admin/login",{email,password:pw});localStorage.setItem("prakriti_admin",d.token);setToken(d.token)}catch(x:any){setErr(x.message)}}}>
   <Logo dark/><h1 className="text-[22px] font-bold text-deep mt-7">Admin sign in</h1>
   <p className="bn text-ink/55 text-sm mt-1">প্রকৃতি স্টোর পরিচালনা</p>
   <input required type="email" className="input mt-6" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)}/>
   <input required type="password" className="input mt-3" placeholder="Password" value={pw} onChange={e=>setPw(e.target.value)}/>
   {err&&<p className="bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-4">{err}</p>}
   <button className="btn-m w-full h-[52px] mt-5">Sign in</button>
   <Link href="/" className="block text-center text-sm font-semibold text-ink/50 mt-4 hover:text-deep">← Back to store</Link></form></div>;
 const rows=list(data).filter((r:any)=>!q||JSON.stringify(r).toLowerCase().includes(q.toLowerCase()));
 const act=async(fn:()=>Promise<any>,m="Saved.")=>{setErr("");setMsg("");try{await fn();setMsg(m);setN(x=>x+1);setForm(null)}catch(e:any){setErr(e.message)}};
 const T=({head,children}:{head:string[];children:React.ReactNode})=><div className="bg-white border border-line rounded-2xl overflow-auto">
  <table className="w-full text-[13.5px] min-w-[720px]"><thead><tr className="bg-cream text-left text-ink/50 text-[11px] uppercase tracking-wider">
   {head.map(h=><th key={h} className="px-5 py-3.5 font-extrabold">{h}</th>)}</tr></thead><tbody>{children}</tbody></table>
  {rows.length===0&&!busy&&<p className="bn text-center text-ink/50 py-12">এখনো কিছু নেই।</p>}</div>;
 const td="px-5 py-3.5 border-t border-line/70 align-middle";
 const field=(k:string,l:string,type="text")=><div><label className="font-semibold text-deep text-[13px] block mb-1.5">{l}</label>
  {type==="textarea"?<textarea rows={3} className="input" value={form?.[k]??""} onChange={e=>setForm({...form,[k]:e.target.value})}/>
  :<input type={type} className="input" value={form?.[k]??""} onChange={e=>setForm({...form,[k]:type==="number"?+e.target.value:e.target.value})}/>}</div>;
 let body:React.ReactNode=null;
 if(section===""){
  const st=data||{};const cards=[["Revenue",taka(st.revenue??st.total_revenue??0),"bag"],["Orders",st.orders??st.total_orders??0,"truck"],
   ["Products",st.products??st.total_products??0,"leaf"],["Customers",st.customers??st.total_customers??0,"user"],
   ["Pending orders",st.pending_orders??st.pending??0,"clock"],["Consultations",st.consultations??0,"chat"],
   ["Subscriptions",st.subscriptions??st.active_subscriptions??0,"ret"],["Low stock",st.low_stock??0,"shield"]];
  body=<><div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{cards.map(([l,v,i])=>
    <div key={l as string} className="bg-white border border-line rounded-2xl p-6"><span className="w-11 h-11 rounded-full bg-mint text-deep grid place-items-center"><Icon n={i as string} s={20}/></span>
     <b className="text-deep text-[24px] block mt-4">{v as any}</b><span className="text-ink/50 text-[13px] font-medium">{l as string}</span></div>)}</div>
   {!!(st.recent_orders||st.latest_orders)?.length&&<><h3 className="font-bold text-deep text-lg mt-9 mb-4">Recent orders</h3>
    <div className="bg-white border border-line rounded-2xl divide-y divide-line/70">{(st.recent_orders||st.latest_orders).map((o:any)=>
     <div key={o.id} className="flex gap-4 items-center px-6 py-4"><b className="text-deep">{o.order_number||o.id}</b>
      <span className="bn text-ink/60 flex-1 truncate">{o.name} · {o.mobile||o.phone}</span><StatusPill s={o.status}/><b>{taka(o.total)}</b></div>)}</div></>}
   <div className="flex gap-3 mt-8 flex-wrap">{NAV.slice(1,5).map(([s,l])=><Link key={s} href={`/admin/${s}`} className="bg-deep text-white font-bold text-sm px-6 h-11 rounded-full inline-flex items-center hover:bg-bright transition">{l} →</Link>)}</div></>;
 } else if(section==="products"){
  body=<><div className="flex gap-3 mb-5 flex-wrap"><input className="input !w-72" placeholder="Search products…" value={q} onChange={e=>setQ(e.target.value)}/>
    <button onClick={()=>setForm({title_bn:"",title_en:"",category_slug:"honey",image:"/images/products/honey-1.jpg",price:0,weight:"500g",stock:20})} className="btn-m px-6 h-11 text-sm ml-auto">+ New product</button></div>
   {form&&<div className="bg-white border-2 border-mustard/60 rounded-2xl p-6 mb-5 grid sm:grid-cols-3 gap-4">
     {field("title_bn","Title (Bengali)")}{field("title_en","Title (English)")}{field("category_slug","Category slug")}
     {field("image","Image path")}{field("price",form.id?"Price ৳ (default weight)":"Price ৳","number")}{field("stock",form.id?"Stock (default weight)":"Stock","number")}
     <div className="flex gap-2.5 items-end"><button className="btn-m px-6 h-11 text-sm" onClick={()=>act(()=>form.id?patch(`/admin/products/${form.id}`,form,token):post("/admin/products",form,token))}>Save product</button>
     <button className="px-5 h-11 rounded-[10px] border border-line font-bold text-sm" onClick={()=>setForm(null)}>Cancel</button></div></div>}
   <T head={["Product","Category","Variants","Price","Stock",""]}>{rows.map((p:any)=><tr key={p.id} className="hover:bg-cream/60">
    <td className={td}><span className="flex gap-3 items-center"><img src={p.image} alt="" className="w-11 h-11 rounded-lg object-cover bg-mint"/>
     <span className="bn font-semibold max-w-[320px] clamp2">{p.title}</span></span></td>
    <td className={td}>{p.category?.name||p.category_slug}</td>
    <td className={td}>{(p.variants||[]).map((v:any)=>v.weight).join(" · ")}</td>
    <td className={`${td} font-bold text-deep`}>{taka(p.price)}</td>
    <td className={td}>{(p.variants||[]).reduce((a:number,v:any)=>a+(v.stock||0),0)||p.stock||0}</td>
    <td className={td}><span className="flex gap-3"><button className="font-bold text-bright" onClick={()=>{const dv=(p.variants||[]).find((v:any)=>v.is_default)||(p.variants||[]).slice(-1)[0];setForm({id:p.id,title_bn:p.title_bn,title_en:p.title_en,category_slug:p.category?.slug,image:p.image,price:dv?.price??p.price,stock:dv?.stock??0})}}>Edit</button>
     <button className="font-bold text-order" onClick={()=>confirm("Delete this product?")&&act(()=>api(`/admin/products/${p.id}`,{method:"DELETE"},token),"Deleted.")}>Delete</button></span></td></tr>)}</T></>;
 } else if(section==="orders"){
  body=<><input className="input !w-72 mb-5" placeholder="Search orders…" value={q} onChange={e=>setQ(e.target.value)}/>
   <T head={["Order","Customer","Items","Payment","Total","Status"]}>{rows.map((o:any)=><tr key={o.id} className="hover:bg-cream/60">
    <td className={`${td} font-bold text-deep`}>{o.order_number||o.id}<span className="block text-[11px] text-ink/40 font-normal">{String(o.created_at||"").slice(0,10)}</span></td>
    <td className={td}><span className="bn font-medium">{o.name}</span><span className="block text-ink/45 text-xs">{o.mobile||o.phone}</span><span className="bn block text-ink/45 text-xs max-w-[220px] truncate">{o.address}</span></td>
    <td className={td}>{(o.items||[]).length} lines{o.subscription?<span className="block text-bright text-xs font-bold">Re-order every {o.subscription.months||o.subscription.interval_months}mo</span>:null}</td>
    <td className={td}>{(o.payment_method||"").toUpperCase()}{o.bkash_trxid&&<span className="block text-xs text-ink/45">{o.bkash_trxid}</span>}</td>
    <td className={`${td} font-bold`}>{taka(o.total)}</td>
    <td className={td}><select value={o.status} onChange={e=>act(()=>patch(`/admin/orders/${o.id}`,{status:e.target.value},token),"Order updated.")}
     className="border border-line rounded-lg px-2.5 py-2 font-semibold text-[13px] bg-cream">
     {["pending","on_hold","processing","shipped","delivered","cancelled"].map(s=><option key={s}>{s}</option>)}</select></td></tr>)}</T></>;
 } else if(section==="settings"){
  const groups:Record<string,any[]>={};(data?.settings||[]).forEach((x:any)=>{(groups[x.group||"General"] ||= []).push(x)});
  body=<div className="space-y-5 max-w-4xl">
   <p className="bn text-ink/60 text-[14px]">OTP, বিকাশ, অনলাইন পেমেন্ট, ডেলিভারি চার্জ — সব এখান থেকে সেট করুন। গোপন কী মাস্ক করা থাকে; বদলাতে চাইলে নতুন মান লিখুন।</p>
   {Object.entries(groups).sort((a,b)=>{const o=["store","shipping","otp","cod","bkash","online","subscription","hakim","smtp","social"];return (o.indexOf(a[0])+99)%99-((o.indexOf(b[0])+99)%99)}).map(([g,items])=><div key={g} className="bg-white border border-line rounded-2xl p-6 md:p-7">
    <h3 className="font-bold text-deep text-[17px] capitalize">{g.replace(/[_-]/g," ")}<span className="block w-9 h-1 bg-mustard rounded mt-2"/></h3>
    <div className="grid sm:grid-cols-2 gap-4 mt-5">{items.map((x:any)=><div key={x.key}>
     <label className="font-semibold text-deep text-[13px] block mb-1.5">{x.label||x.key}{x.is_secret&&<span className="text-ink/40 font-normal"> · secret</span>}</label>
     <input type={x.is_secret?"password":"text"} className="input" value={vals[x.key]??""} placeholder={x.is_secret?"••••••••":""}
      onChange={e=>setVals({...vals,[x.key]:e.target.value})}/></div>)}</div></div>)}
   <button onClick={()=>act(()=>patch("/admin/settings",{values:vals},token),"Settings saved.")} className="btn-m h-[52px] px-10">Save all settings</button></div>;
 } else if(section==="coupons"||section==="blog"){
  const isC=section==="coupons";
  body=<><div className="flex mb-5"><button onClick={()=>setForm(isC?{code:"",type:"percent",value:10,active:true}:{title_bn:"",title:"",category:"",image:"/images/blog/blog-1.jpg",excerpt:"",body_bn:""})} className="btn-m px-6 h-11 text-sm ml-auto">+ New {isC?"coupon":"article"}</button></div>
   {form&&<div className="bg-white border-2 border-mustard/60 rounded-2xl p-6 mb-5 grid sm:grid-cols-2 gap-4">
    {isC?<>{field("code","Code")}<div><label className="font-semibold text-deep text-[13px] block mb-1.5">Type</label>
     <select className="input" value={form?.type||"percent"} onChange={e=>setForm({...form,type:e.target.value})}><option value="percent">Percent (%)</option><option value="fixed">Fixed amount (৳)</option></select></div>
     {field("value",form?.type==="fixed"?"Value ৳":"Value %","number")}{field("min_subtotal","Minimum subtotal","number")}
     <label className="flex items-center gap-2.5 font-semibold text-deep text-[13px]"><input type="checkbox" checked={form?.active!==false} onChange={e=>setForm({...form,active:e.target.checked})}/>Active</label></>
    :<>{field("title_bn","Title (Bengali)")}{field("title","Title (English)")}{field("category","Category")}{field("image","Image path")}{field("excerpt","Excerpt","textarea")}{field("body_bn","Body (Bengali)","textarea")}</>}
    <div className="flex gap-2.5 items-end"><button className="btn-m px-6 h-11 text-sm" onClick={()=>act(()=>form.id?patch(`/admin/${section}/${form.id}`,form,token):post(`/admin/${section}`,form,token))}>Save</button>
    <button className="px-5 h-11 rounded-[10px] border border-line font-bold text-sm" onClick={()=>setForm(null)}>Cancel</button></div></div>}
   <T head={isC?["Code","Discount","Minimum","Status",""]:["Article","Category","Date",""]}>{rows.map((r:any)=><tr key={r.id}>
    {isC?<><td className={`${td} font-extrabold text-deep`}>{r.code}</td><td className={td}>{r.type==="percent"||r.percent?`${r.value??r.percent}%`:taka(r.value??r.amount)}</td>
     <td className={td}>{r.min_subtotal?taka(r.min_subtotal):"—"}</td><td className={td}><StatusPill s={r.expired?"expired":r.active===false?"paused":"active"}/></td></>
    :<><td className={td}><span className="flex gap-3 items-center"><img src={r.image} alt="" className="w-14 h-11 rounded-lg object-cover bg-mint"/><span className="bn font-semibold clamp2 max-w-[380px]">{r.title_bn||r.title}</span></span></td>
     <td className={`${td} bn`}>{r.category}</td><td className={td}>{String(r.created_at||"").slice(0,10)}</td></>}
    <td className={td}><span className="flex gap-3"><button className="font-bold text-bright" onClick={()=>setForm(isC?{id:r.id,code:r.code,type:r.type,value:r.value,min_subtotal:r.min_subtotal,active:r.active}:r)}>Edit</button>
     <button className="font-bold text-order" onClick={()=>confirm("Delete?")&&act(()=>api(`/admin/${section}/${r.id}`,{method:"DELETE"},token),"Deleted.")}>Delete</button></span></td></tr>)}</T></>;
 } else {
  const heads:Record<string,string[]>={customers:["Customer","Phone","Email","Orders","Joined"],subscriptions:["Customer","Interval","Next","Status"],
   consultations:["Patient","Condition","Problem","Preferred time","Status"],leads:["Type","From","Subject / message","Order","Date"]};
  body=<><input className="input !w-72 mb-5" placeholder="Search…" value={q} onChange={e=>setQ(e.target.value)}/>
   <T head={heads[section]||["Record"]}>{rows.map((r:any)=><tr key={r.id} className="hover:bg-cream/60">
    {section==="customers"&&<><td className={`${td} bn font-semibold`}>{r.name||"—"}</td><td className={td}>{r.phone||r.mobile}</td><td className={td}>{r.email||"—"}</td><td className={td}>{r.orders??r.order_count??"—"}</td><td className={td}>{String(r.created_at||"").slice(0,10)}</td></>}
    {section==="subscriptions"&&<><td className={`${td} bn font-semibold`}>{r.name||r.customer||r.phone||`#${r.id}`}<span className="block text-xs text-ink/45">{r.order_number||""}</span></td>
     <td className={td}>Every {r.interval_months||r.months||r.auto_reorder_months} month(s)</td><td className={td}>{String(r.next_date||r.next_order_date||"—").slice(0,10)}</td><td className={td}><select value={r.status||"active"} onChange={e=>act(()=>patch(`/admin/subscriptions/${r.id}`,{status:e.target.value},token),"Status updated.")} className="border border-line rounded-lg px-2.5 py-2 font-semibold text-[13px] bg-cream">{["active","paused","cancelled"].map(s=><option key={s} value={s}>{s}</option>)}</select></td></>}
    {section==="consultations"&&<><td className={td}><span className="bn font-semibold">{r.name}</span><span className="block text-xs text-ink/45">{r.phone}{r.age?` · age ${r.age}`:""}</span></td>
     <td className={`${td} bn`}>{r.condition_bn||r.condition}</td><td className={`${td} bn max-w-[340px]`}><span className="clamp3">{r.problem}</span></td>
     <td className={`${td} bn`}>{r.preferred_time}</td><td className={td}><select value={r.status||"new"} onChange={e=>act(()=>patch(`/admin/consultations/${r.id}`,{status:e.target.value},token),"Status updated.")} className="border border-line rounded-lg px-2.5 py-2 font-semibold text-[13px] bg-cream">{[...new Set([r.status||"new","new","contacted","done","cancelled"])].map(s=><option key={s} value={s}>{s}</option>)}</select></td></>}
    {section==="leads"&&<><td className={td}><span className="bg-mint text-deep text-[11.5px] font-extrabold px-3 py-1 rounded-full uppercase">{r.type}</span></td>
     <td className={td}><span className="bn font-semibold">{r.name||r.email}</span><span className="block text-xs text-ink/45">{r.phone||r.email}</span></td>
     <td className={`${td} bn max-w-[380px]`}><b>{r.subject}</b><span className="clamp2 text-ink/65">{r.message}</span></td>
     <td className={td}>{r.order_number||"—"}</td><td className={td}>{String(r.created_at||"").slice(0,10)}</td></>}
   </tr>)}</T></>;
 }
 return <div className="min-h-screen bg-cream lg:grid lg:grid-cols-[250px_1fr]">
  <aside className="bg-deep text-white p-6 lg:min-h-screen lg:sticky lg:top-0">
   <Logo/><p className="text-white/45 text-[11px] tracking-[.18em] font-bold mt-6">ADMIN</p>
   <nav className="mt-3 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">{NAV.map(([s,l,i])=>
    <Link key={s||"d"} href={s?`/admin/${s}`:"/admin"} className={`flex gap-3 items-center px-4 py-2.5 rounded-xl text-[14px] font-semibold whitespace-nowrap transition ${section===s?"bg-mustard text-[#231A00]":"text-white/75 hover:bg-white/10"}`}>
     <Icon n={i} s={17}/>{l}</Link>)}</nav>
   <div className="hidden lg:block mt-10 space-y-2">
    <Link href="/" className="block text-white/60 text-sm font-medium hover:text-mustard">← View store</Link>
    <button onClick={()=>{localStorage.removeItem("prakriti_admin");setToken(null)}} className="text-white/60 text-sm font-medium hover:text-mustard">Sign out</button></div>
  </aside>
  <div className="p-6 md:p-9 min-w-0">
   <h1 className="text-[27px] font-bold text-deep capitalize">{NAV.find(x=>x[0]===section)?.[1]||section}</h1>
   <div className="w-12 h-1 bg-mustard rounded mt-2.5 mb-7"/>
   {msg&&<p className="bg-mint text-deep font-semibold text-sm rounded-xl px-5 py-3.5 mb-5">✓ {msg}</p>}
   {err&&<p className="bg-red-50 border border-red-200 text-order font-semibold text-sm rounded-xl px-5 py-3.5 mb-5">{err} <button className="underline ml-2" onClick={()=>setN(x=>x+1)}>Retry</button></p>}
   {busy&&!data?<div className="grid grid-cols-2 xl:grid-cols-4 gap-4">{Array.from({length:8}).map((_,i)=><div key={i} className="bg-white border border-line rounded-2xl h-36 animate-pulse"/>)}</div>:body}
  </div></div>;
}
