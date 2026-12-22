"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { api, patch, post, taka } from "@/lib/api";
import { useFetch, useStore } from "./store";
import { ApiDown, Crumbs, Empty, Heading, Icon } from "./ui";

export const StatusPill=({s}:{s:string})=>{const m:Record<string,[string,string]>={pending:["অপেক্ষমাণ","bg-mustard/20 text-mustard-d"],confirmed:["নিশ্চিত","bg-mint text-deep"],on_hold:["স্থগিত","bg-slate-200 text-slate-700"],processing:["প্রস্তুত হচ্ছে","bg-blue-50 text-blue-700"],shipped:["পথে আছে","bg-purple-50 text-purple-700"],delivered:["ডেলিভারি হয়েছে","bg-bright/15 text-bright"],cancelled:["বাতিল","bg-red-50 text-order"],active:["চালু","bg-bright/15 text-bright"],paused:["বিরত","bg-mustard/20 text-mustard-d"],expired:["মেয়াদ শেষ","bg-red-50 text-order"],new:["নতুন","bg-mustard/20 text-mustard-d"],contacted:["যোগাযোগ হয়েছে","bg-blue-50 text-blue-700"],done:["সম্পন্ন","bg-bright/15 text-bright"]};
 const [l,c]=m[s?.toLowerCase()]||[s,"bg-cream text-ink/70"];return <span className={`bn text-[12px] font-bold px-3 py-1 rounded-full ${c}`}>{l}</span>};
export function OrderCard({o}:{o:any}){
 const steps=["pending","confirmed","processing","shipped","delivered"];const at=Math.max(0,steps.indexOf((o.status||"pending").toLowerCase()));
 return <div className="card p-6">
  <div className="flex flex-wrap gap-3 items-center"><div><p className="font-extrabold text-deep">{o.order_number||`#${o.id}`}</p>
   <p className="text-xs text-ink/45">{o.created_at?new Date(o.created_at).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"}):""}</p></div>
   <span className="ml-auto"><StatusPill s={o.status}/></span></div>
  {o.status!=="cancelled"&&<div className="flex items-center mt-6 mb-2">{steps.map((x,i)=><div key={x} className="flex items-center flex-1 last:flex-none">
    <span className={`w-8 h-8 rounded-full grid place-items-center shrink-0 ${i<=at?"bg-deep text-mustard":"bg-cream border border-line text-ink/35"}`}><Icon n={i===4?"check":i===3?"truck":i===0?"bag":"leaf"} s={14}/></span>
    {i<4&&<span className={`h-1 flex-1 mx-1.5 rounded ${i<at?"bg-bright":"bg-line"}`}/>}</div>)}</div>}
  <div className="space-y-2.5 mt-5">{(o.items||[]).map((i:any,x:number)=><div key={x} className="flex gap-3 items-center">
    {i.image&&<img src={i.image} alt="" className="w-12 h-12 rounded-lg object-cover bg-mint"/>}
    <p className="bn flex-1 text-[14px] font-medium clamp2">{i.title} <span className="text-ink/45">· {i.weight_bn||i.weight} × {i.qty}</span></p>
    <b className="text-deep text-sm">{taka(i.line_total??i.price*i.qty)}</b></div>)}</div>
  <dl className="bn text-[13.5px] space-y-1.5 mt-5 pt-4 border-t border-dashed border-line text-ink/65">
   <div className="flex justify-between"><dt>সাবটোটাল</dt><dd>{taka(o.subtotal)}</dd></div>
   {!!o.discount&&<div className="flex justify-between text-bright"><dt>ছাড়</dt><dd>− {taka(o.discount)}</dd></div>}
   <div className="flex justify-between"><dt>ডেলিভারি</dt><dd>{taka(o.shipping)}</dd></div>
   {!!o.fee&&<div className="flex justify-between"><dt>লেনদেন ফি</dt><dd>{taka(o.fee)}</dd></div>}
   <div className="flex justify-between text-[16px] pt-2"><dt className="font-bold text-deep">সর্বমোট ({(o.payment_method||"").toUpperCase()})</dt><dd className="font-extrabold text-deep">{taka(o.total)}</dd></div></dl>
 </div>;
}

export function Account(){
 const s=useStore();const [phone,setPhone]=useState("");const [step,setStep]=useState(1);const [code,setCode]=useState(["","","",""]);
 const [err,setErr]=useState("");const [busy,setBusy]=useState(false);const [secs,setSecs]=useState(0);const [demo,setDemo]=useState("");const refs=useRef<(HTMLInputElement|null)[]>([]);
 const [tab,setTab]=useState("orders");const [me,setMe]=useState<any>(null);const [orders,setOrders]=useState<any[]>([]);const [subs,setSubs]=useState<any[]>([]);const [prof,setProf]=useState({name:"",email:"",address:""});
 useEffect(()=>{if(secs<=0)return;const t=setInterval(()=>setSecs(x=>x-1),1000);return()=>clearInterval(t)},[secs>0]); // eslint-disable-line
 const load=()=>{if(!s.token)return;api<any>("/me",undefined,s.token).then(d=>{setMe(d);setProf({name:d.name||"",email:d.email||"",address:d.address||""})}).catch(()=>s.setToken(null));
  api<any>("/me/orders",undefined,s.token).then(d=>setOrders(d.items||d||[])).catch(()=>{});
  api<any>("/me/subscriptions",undefined,s.token).then(d=>setSubs(d.items||d||[])).catch(()=>{})};
 useEffect(load,[s.token]); // eslint-disable-line
 const send=async()=>{setErr("");const ph=phone.replace(/\D/g,"");
  if(!/^01[3-9]\d{8}$/.test(ph))return setErr("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
  setBusy(true);try{const d=await post("/auth/otp/request",{phone:ph});setStep(2);setSecs(d.expires_in||300);if(d.demo_code)setDemo(String(d.demo_code));setTimeout(()=>refs.current[0]?.focus(),80)}
  catch(e:any){setErr(e.message)}finally{setBusy(false)}};
 const verify=async(c=code.join(""))=>{if(c.length<4)return;setBusy(true);setErr("");
  try{const d=await post("/auth/otp/verify",{phone:phone.replace(/\D/g,""),code:c});s.setToken(d.token);s.showToast("স্বাগতম! লগইন হয়েছে।")}
  catch(e:any){setErr(e.message||"ভুল কোড। আবার চেষ্টা করুন।")}finally{setBusy(false)}};
 if(s.token&&me)return <div className="wrap pt-8">
  <div className="bg-deep rounded-[20px] p-7 md:p-9 text-white flex flex-wrap gap-5 items-center">
   <span className="w-16 h-16 rounded-full bg-mustard text-deep grid place-items-center"><Icon n="user" s={30}/></span>
   <div><h1 className="bn text-[24px] font-bold">{me.name||"আমার অ্যাকাউন্ট"}</h1><p className="text-white/65 text-sm">{me.phone}</p></div>
   <button onClick={()=>{s.setToken(null);setMe(null)}} className="bn ml-auto h-11 px-6 rounded-[10px] border-2 border-white/40 font-bold hover:bg-white hover:text-deep transition">লগআউট</button></div>
  <div className="flex gap-2.5 mt-7 flex-wrap">{[["orders","আমার অর্ডার"],["subs","অটো রি-অর্ডার"],["profile","প্রোফাইল"]].map(([v,l])=>
   <button key={v} onClick={()=>setTab(v)} className={`bn px-6 h-11 rounded-full font-bold text-[14.5px] border ${tab===v?"bg-deep text-white border-deep":"bg-white border-line"}`}>{l}</button>)}
   <Link href="/tracking" className="bn px-6 h-11 rounded-full font-bold text-[14.5px] border bg-white border-line inline-flex items-center">অর্ডার ট্র্যাক</Link></div>
  <div className="mt-7 max-w-3xl">
   {tab==="orders"&&(orders.length?<div className="space-y-5">{orders.map(o=><OrderCard key={o.id} o={o}/>)}</div>
    :<Empty t="এখনো কোনো অর্ডার নেই" s="প্রথম অর্ডারেই WELCOME10 কুপনে ১০% ছাড়।" action={<Link href="/shop" className="btn-m bn px-7 h-11 inline-flex items-center">কেনাকাটা করুন</Link>}/>)}
   {tab==="subs"&&(subs.length?<div className="space-y-4">{subs.map((x:any)=><div key={x.id} className="card p-6 flex flex-wrap gap-4 items-center">
     <span className="w-12 h-12 rounded-full bg-mint text-deep grid place-items-center"><Icon n="ret" s={22}/></span>
     <div className="flex-1"><p className="bn font-bold text-deep">প্রতি {x.interval_months||x.months||x.auto_reorder_months} মাসে রি-অর্ডার</p>
      <p className="bn text-[13px] text-ink/55">{x.order_number?`অর্ডার ${x.order_number} · `:""}{x.next_date||x.next_order_date?`পরের ডেলিভারি: ${String(x.next_date||x.next_order_date).slice(0,10)}`:"পাঠানোর আগে কল করে নিশ্চিত করব।"}</p></div>
     <StatusPill s={x.status}/>
     <button onClick={async()=>{await patch(`/me/subscriptions/${x.id}`,{status:x.status==="active"?"paused":"active"},s.token).catch(()=>{});load()}}
      className="bn h-10 px-5 rounded-[10px] border-2 border-deep font-bold text-deep text-sm bg-white">{x.status==="active"?"বিরতি দিন":"আবার চালু করুন"}</button></div>)}</div>
    :<Empty t="কোনো অটো রি-অর্ডার নেই" s="চেকআউটে ১, ২ বা ৩ মাসের রি-অর্ডার বেছে নিলে এখানে দেখা যাবে।"/>)}
   {tab==="profile"&&<form className="card p-7 space-y-4" onSubmit={async e=>{e.preventDefault();await patch("/me",prof,s.token).catch(()=>{});s.showToast("প্রোফাইল সংরক্ষিত হয়েছে।");load()}}>
    <h3 className="bn font-bold text-deep text-lg">প্রোফাইল তথ্য</h3>
    {[["name","নাম"],["email","ইমেইল"],["address","ঠিকানা"]].map(([k,l])=><div key={k}><label className="bn font-semibold text-deep text-sm block mb-1.5">{l}</label>
     <input className="input bn" value={(prof as any)[k]} onChange={e=>setProf({...prof,[k]:e.target.value})}/></div>)}
    <p className="text-sm text-ink/50">{me.phone} <span className="bn">(মোবাইল পরিবর্তন করা যায় না)</span></p>
    <button className="btn-m bn h-12 px-8">সংরক্ষণ করুন</button></form>}
  </div></div>;
 return <div className="wrap pt-10 pb-6"><div className="max-w-[480px] mx-auto">
  <div className="bg-deep rounded-t-[20px] px-8 py-8 text-center text-white relative overflow-hidden">
   <span className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-mustard/15"/>
   <span className="relative w-14 h-14 rounded-full bg-white ring-2 ring-mustard text-bright grid place-items-center mx-auto"><Icon n="leaf" s={27}/></span>
   <h1 className="bn relative text-[24px] font-bold mt-4">আমার অ্যাকাউন্ট</h1>
   <p className="bn relative text-white/65 text-[13.5px] mt-1">পাসওয়ার্ড ছাড়াই — শুধু মোবাইল নম্বর আর একটি কোড</p></div>
  <div className="bg-white border border-line border-t-0 rounded-b-[20px] p-8 shadow-[0_16px_44px_#0b3d2e12]">
   <div className="flex items-center gap-3 mb-8">{[[1,"Phone"],[2,"OTP"]].map(([n,l],i)=><div key={n as number} className="flex items-center gap-3 flex-1 last:flex-none">
    <span className={`w-9 h-9 rounded-full grid place-items-center font-extrabold text-sm ${step>=(n as number)?"bg-mustard text-[#231A00]":"bg-cream border border-line text-ink/40"}`}>{step>(n as number)?"✓":n}</span>
    <span className={`font-bold text-sm ${step>=(n as number)?"text-deep":"text-ink/40"}`}>{l}</span>{i===0&&<span className={`h-1 flex-1 rounded mx-1 ${step===2?"bg-mustard":"bg-line"}`}/>}</div>)}</div>
   {step===1?<>
    <label className="bn font-semibold text-deep text-sm block mb-2">মোবাইল নম্বর</label>
    <div className="flex"><span className="grid place-items-center px-4 bg-mint border border-r-0 border-[#DDD5BE] rounded-l-[10px] font-bold text-deep">+88</span>
     <input autoFocus inputMode="tel" value={phone} onChange={e=>setPhone(e.target.value.replace(/\D/g,"").slice(0,11))} onKeyDown={e=>e.key==="Enter"&&send()}
      placeholder="01XXXXXXXXX" className="input !rounded-l-none !text-[17px] tracking-wider font-semibold"/></div>
    <p className="text-right text-xs text-ink/40 mt-1.5">{phone.length}/11</p>
    {err&&<p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-3">{err}</p>}
    <button disabled={busy||phone.length<11} onClick={send} className="btn-m bn w-full h-[54px] text-[16px] mt-4">{busy?"পাঠানো হচ্ছে…":"OTP পাঠান · Send OTP"}</button>
    <p className="bn text-center text-xs text-ink/45 mt-4">৪ ডিজিটের কোড SMS-এ যাবে, ৫ মিনিট পর্যন্ত কার্যকর।</p></>
   :<>
    <p className="bn text-[14.5px] text-ink/65 text-center"><b className="text-deep">+88{phone}</b> নম্বরে কোড পাঠানো হয়েছে</p>
    {demo&&<p className="text-center mt-3"><button onClick={()=>{setCode(demo.split(""));verify(demo)}} className="bg-mint text-deep font-bold text-sm px-4 py-2 rounded-full">Code: {demo} — tap to verify</button></p>}
    <div className="flex gap-3 justify-center mt-6">{code.map((c,i)=><input key={i} ref={e=>{refs.current[i]=e}} inputMode="numeric" maxLength={1} value={c}
      onChange={e=>{const v=e.target.value.replace(/\D/g,"");const n=[...code];n[i]=v;setCode(n);if(v&&i<3)refs.current[i+1]?.focus();if(v&&n.join("").length===4)verify(n.join(""))}}
      onKeyDown={e=>{if(e.key==="Backspace"&&!code[i]&&i>0)refs.current[i-1]?.focus()}}
      className="w-[62px] h-[70px] text-center text-[26px] font-extrabold text-deep bg-cream border-2 border-line rounded-2xl outline-none focus:border-mustard"/>)}</div>
    {err&&<p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-5 text-center">{err}</p>}
    <button disabled={busy||code.join("").length<4} onClick={()=>verify()} className="btn-m bn w-full h-[54px] text-[16px] mt-6">{busy?"যাচাই হচ্ছে…":"যাচাই করে ঢুকুন"}</button>
    <div className="flex justify-between mt-5 text-sm">
     <button onClick={()=>{setStep(1);setCode(["","","",""]);setErr("")}} className="bn font-semibold text-ink/55 hover:text-deep">নম্বর বদলান</button>
     {secs>0?<span className="bn text-ink/45">আবার পাঠাতে {Math.floor(secs/60)}:{String(secs%60).padStart(2,"0")}</span>
     :<button onClick={send} className="bn font-bold text-bright">আবার কোড পাঠান</button>}</div></>}
  </div></div></div>;
}

export function Tracking({initial=""}:{initial?:string}){
 const s=useStore();const [num,setNum]=useState(initial);const [phone,setPhone]=useState("");const [o,setO]=useState<any>(null);const [err,setErr]=useState("");const [mine,setMine]=useState<any[]>([]);
 useEffect(()=>{if(s.token)api<any>("/me/orders",undefined,s.token).then(d=>setMine(d.items||d||[])).catch(()=>{})},[s.token]);
 const go=async(e?:React.FormEvent)=>{e?.preventDefault();setErr("");setO(null);
  try{setO(await api(`/orders/track?order_number=${encodeURIComponent(num.trim())}${phone?`&phone=${encodeURIComponent(phone.trim())}`:""}`))}
  catch(x:any){setErr(x.message||"অর্ডার পাওয়া যায়নি। নম্বরটি মিলিয়ে দেখুন।")}};
 return <div className="wrap pt-6 max-w-3xl">
  <Crumbs items={[["হোম","/"],["অর্ডার ট্র্যাকিং"]]}/>
  <div className="mt-8"><Heading sub="অর্ডার নম্বর আর মোবাইল নম্বর দিলেই অবস্থা দেখতে পাবেন">Order Tracking</Heading></div>
  <form onSubmit={go} className="card p-7 grid sm:grid-cols-[1fr_1fr_auto] gap-3.5">
   <input required className="input" value={num} onChange={e=>setNum(e.target.value)} placeholder="Order number (e.g. PK-1001)"/>
   <input className="input" inputMode="tel" value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Mobile number"/>
   <button className="btn-m bn h-[48px] px-8">ট্র্যাক করুন</button></form>
  {err&&<p className="bn bg-red-50 border border-red-200 text-order font-semibold rounded-xl px-5 py-3.5 mt-5 text-sm">{err}</p>}
  {o&&<div className="mt-7"><OrderCard o={o}/></div>}
  {!s.token&&<p className="bn text-center text-ink/60 mt-8 text-[14.5px]">লগইন করলে সব অর্ডার এক জায়গায় দেখবেন — <Link href="/my-account" className="font-bold text-bright underline">OTP দিয়ে ঢুকুন</Link></p>}
  {mine.length>0&&<div className="mt-12"><h3 className="bn font-bold text-deep text-xl mb-5">আমার সাম্প্রতিক অর্ডার</h3>
   <div className="space-y-5">{mine.slice(0,5).map(x=><OrderCard key={x.id} o={x}/>)}</div></div>}
 </div>;
}
