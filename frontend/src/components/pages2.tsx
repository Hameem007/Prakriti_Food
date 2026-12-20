"use client";
import Link from "next/link";
import { useState } from "react";
import { api, post } from "@/lib/api";
import { useFetch, useStore } from "./store";
import { ApiDown, Crumbs, Empty, Heading, Icon, Skeletons } from "./ui";

export const Faqs=({items}:{items:[string,string][]})=>{const [o,setO]=useState(0);
 return <div className="space-y-3">{items.map(([q,a],i)=><div key={i} className="bg-white border border-line rounded-2xl overflow-hidden">
  <button onClick={()=>setO(o===i?-1:i)} className="bn w-full flex gap-3 items-center text-left px-6 py-4.5 py-4 font-bold text-deep text-[15.5px]">{q}
   <span className={`ml-auto shrink-0 w-8 h-8 rounded-full grid place-items-center transition ${o===i?"bg-mustard rotate-45":"bg-cream"}`}><Icon n="plus" s={15}/></span></button>
  {o===i&&<p className="bn px-6 pb-5 text-ink/68 leading-relaxed text-[14.5px] anim-f">{a}</p>}</div>)}</div>};

export function Hakim(){
 const {data,err,loading,retry}=useFetch<any[]>(()=>api("/hakim/conditions"));
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],["হাকিম পরামর্শ"]]}/>
  <div className="bg-deep rounded-[24px] overflow-hidden grid lg:grid-cols-2 mt-5 shadow-xl">
   <div className="p-8 md:p-12 flex flex-col justify-center">
    <span className="bn w-fit bg-mustard text-[#231A00] text-[12px] font-extrabold px-3.5 py-1.5 rounded-full">সম্পূর্ণ ফ্রি · কোনো ফি নেই</span>
    <h1 className="bn text-white text-[30px] md:text-[38px] font-bold leading-tight mt-5">অভিজ্ঞ হাকিমের পরামর্শ,<br/>ঘরে বসেই</h1>
    <p className="bn text-white/72 leading-relaxed mt-4 max-w-md">ইউনানি চিকিৎসাবিদ্যায় ১৫ বছরের অভিজ্ঞ হাকিম আপনার সমস্যা শুনবেন, তারপর খাবার, অভ্যাস আর প্রাকৃতিক উপাদান দিয়ে একটি সহজ পরিকল্পনা সাজিয়ে দেবেন।</p>
    <div className="flex gap-9 mt-8">{[["১২,০০০+","পরামর্শ"],["১৫ বছর","অভিজ্ঞতা"],["৯৪%","আবার ফিরে আসেন"]].map(([n,l])=>
     <div key={l}><b className="bn text-mustard text-[21px] block">{n}</b><span className="bn text-white/55 text-xs">{l}</span></div>)}</div></div>
   <img src="/images/hero/hakim.jpg" alt="Hakim" className="h-[260px] lg:h-full w-full object-cover"/></div>
  <section className="mt-16"><Heading sub="আপনার সমস্যাটি বেছে নিন, বাকিটা আমরা দেখছি">কোন বিষয়ে পরামর্শ চান?</Heading>
   {loading?<Skeletons n={6}/>:err?<ApiDown err={err} retry={retry}/>:
   <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">{(data||[]).map((c:any)=>
    <Link key={c.id} href={`/hakim-consultation/${c.slug}`} className="card overflow-hidden group hover:shadow-[0_14px_36px_#0b3d2e16] hover:-translate-y-1 transition block">
     <img src={c.image||"/images/products/hakim-herbal.jpg"} alt="" className="h-40 w-full object-cover group-hover:scale-105 transition duration-500"/>
     <div className="p-5"><h3 className="bn font-bold text-deep text-[17px]">{c.name_bn||c.name}</h3>
      <p className="text-[12px] text-ink/45 font-medium">{c.name}</p>
      <p className="bn text-[13.5px] text-ink/62 leading-relaxed mt-2 clamp3">{c.description}</p>
      <span className="bn inline-flex gap-1.5 items-center font-bold text-bright text-sm mt-3.5">পরামর্শ নিন <Icon n="chevR" s={14}/></span></div></Link>)}</div>}
  </section>
  <section className="mt-16"><Heading>কীভাবে কাজ করে</Heading>
   <div className="grid md:grid-cols-3 gap-5">{[["১","ফর্মটি পূরণ করুন","নাম, মোবাইল আর সমস্যাটি লিখুন — দুই মিনিটের বেশি লাগবে না।"],
    ["২","হাকিম কল করবেন","আপনার পছন্দের সময়ে হাকিম নিজে কল করে বিস্তারিত শুনবেন।"],
    ["৩","পরিকল্পনা পান","খাবার, অভ্যাস আর দরকারি প্রাকৃতিক উপাদানের লিখিত পরিকল্পনা পাবেন।"]].map(([n,t,b])=>
    <div key={n} className="card p-8 relative"><span className="bn absolute top-5 right-7 text-[52px] font-extrabold text-mustard/25 leading-none">{n}</span>
     <h3 className="bn font-bold text-deep text-[18px] relative">{t}</h3><p className="bn text-ink/62 text-[14.5px] leading-relaxed mt-2.5 relative">{b}</p></div>)}</div></section>
  <section className="mt-16 max-w-3xl mx-auto"><Heading>সাধারণ জিজ্ঞাসা</Heading>
   <Faqs items={[["পরামর্শ কি সত্যিই ফ্রি?","হ্যাঁ, সম্পূর্ণ ফ্রি। পরামর্শের পর কোনো পণ্য কিনতেই হবে এমন বাধ্যবাধকতা নেই।"],
    ["হাকিম কি ওষুধ দেবেন?","হাকিম খাবার, জীবনযাত্রা ও ইউনানি প্রাকৃতিক উপাদানের পরামর্শ দেন। চলমান অ্যালোপ্যাথিক ওষুধ বন্ধ করার পরামর্শ কখনোই দেওয়া হয় না — সেটি আপনার চিকিৎসকের সিদ্ধান্ত।"],
    ["কতক্ষণ কথা বলা যাবে?","সাধারণত ১৫–২৫ মিনিট। জটিল সমস্যায় ফলো-আপ কলের ব্যবস্থাও থাকে।"],
    ["আমার তথ্য কি নিরাপদ?","আপনার স্বাস্থ্য তথ্য শুধু হাকিমই দেখেন, তৃতীয় কারো সঙ্গে ভাগ করা হয় না।"]]}/></section>
 </div>;
}
export function HakimForm({slug}:{slug:string}){
 const {data:c,err,loading,retry}=useFetch<any>(()=>api(`/hakim/conditions/${slug}`),[slug]);
 const s=useStore();const [f,setF]=useState({name:"",phone:"",age:"",problem:"",preferred_time:"সকাল ১০টা – দুপুর ১টা"});
 const [done,setDone]=useState(false);const [e,setE]=useState("");const [busy,setBusy]=useState(false);
 if(loading)return <div className="wrap pt-10"><Skeletons n={4}/></div>;
 if(err||!c)return <div className="wrap"><ApiDown err={err} retry={retry}/></div>;
 const submit=async(x:React.FormEvent)=>{x.preventDefault();setE("");
  if(!/^01[3-9]\d{8}$/.test(f.phone.replace(/\D/g,"")))return setE("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
  setBusy(true);try{await post("/hakim/consultations",{name:f.name,phone:f.phone.replace(/\D/g,""),age:f.age?+f.age:null,condition:c.slug||slug,problem:f.problem,preferred_time:f.preferred_time},s.token);setDone(true)}
  catch(y:any){setE(y.message)}finally{setBusy(false)}};
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],["হাকিম পরামর্শ","/hakim-consultation"],[c.name_bn||c.name]]}/>
  <div className="grid lg:grid-cols-2 gap-8 mt-6 items-start">
   <div><div className="relative rounded-[20px] overflow-hidden h-[320px]">
     <img src={c.image||"/images/products/hakim-herbal.jpg"} alt="" className="absolute inset-0 w-full h-full object-cover"/>
     <div className="absolute inset-0 bg-gradient-to-t from-deeper/90 via-transparent"/>
     <div className="absolute bottom-0 p-7"><span className="bn bg-mustard text-[#231A00] text-[11.5px] font-extrabold px-3 py-1 rounded-full">ফ্রি পরামর্শ</span>
      <h1 className="bn text-white text-[30px] font-bold mt-3">{c.name_bn||c.name}</h1><p className="text-white/65 text-sm">{c.name}</p></div></div>
    <div className="card p-7 mt-5"><div className="prose-p bn">{String(c.description||"").split(/\n+/).map((x,i)=><p key={i}>{x}</p>)}</div>
     <ul className="space-y-2.5 mt-2">{["১৫–২৫ মিনিটের ব্যক্তিগত কল","লিখিত খাবার ও অভ্যাসের পরিকল্পনা","চলমান ওষুধের সঙ্গে মিলিয়ে নিরাপদ পরামর্শ"].map(x=>
      <li key={x} className="bn flex gap-2.5 text-[14.5px]"><span className="text-bright mt-0.5"><Icon n="check" s={16}/></span>{x}</li>)}</ul></div></div>
   {done?<div className="card p-10 text-center"><span className="w-[72px] h-[72px] rounded-full bg-mint text-bright grid place-items-center mx-auto"><Icon n="check" s={34}/></span>
     <h3 className="bn text-2xl font-bold text-deep mt-6">অ্যাপয়েন্টমেন্ট গৃহীত হয়েছে</h3>
     <p className="bn text-ink/65 mt-3 leading-relaxed">হাকিম আপনার পছন্দের সময়ে <b>{f.phone}</b> নম্বরে কল করবেন।<br/>কলটি ধরতে ভুলবেন না।</p>
     <Link href="/shop" className="btn-m bn px-8 h-12 inline-flex items-center mt-7">পণ্য দেখুন</Link></div>
   :<form onSubmit={submit} className="bg-white border border-line rounded-[20px] p-7 md:p-8 shadow-[0_12px_40px_#0b3d2e0d]">
     <h2 className="bn font-bold text-deep text-[21px]">অ্যাপয়েন্টমেন্ট ফর্ম</h2>
     <p className="bn text-ink/55 text-[13.5px] mt-1.5">{s.token?"আপনি লগইন আছেন — তথ্য নিরাপদে সংরক্ষিত হবে।":"লগইন ছাড়াই আবেদন করতে পারবেন; হাকিম কল করে যাচাই করবেন।"}</p>
     <div className="grid sm:grid-cols-2 gap-4 mt-6">
      <div><label className="bn font-semibold text-deep text-sm block mb-1.5">আপনার নাম *</label><input required className="input bn" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></div>
      <div><label className="bn font-semibold text-deep text-sm block mb-1.5">মোবাইল নম্বর *</label><input required inputMode="tel" className="input" placeholder="01XXXXXXXXX" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></div>
      <div><label className="bn font-semibold text-deep text-sm block mb-1.5">বয়স</label><input type="number" min={1} max={120} className="input" value={f.age} onChange={e=>setF({...f,age:e.target.value})}/></div>
      <div><label className="bn font-semibold text-deep text-sm block mb-1.5">কলের পছন্দের সময়</label>
       <select className="input bn" value={f.preferred_time} onChange={e=>setF({...f,preferred_time:e.target.value})}>
        {["সকাল ১০টা – দুপুর ১টা","দুপুর ১টা – বিকেল ৫টা","বিকেল ৫টা – রাত ৯টা"].map(x=><option key={x}>{x}</option>)}</select></div>
      <div className="sm:col-span-2"><label className="bn font-semibold text-deep text-sm block mb-1.5">সমস্যাটি সংক্ষেপে লিখুন *</label>
       <textarea required rows={4} className="input bn" placeholder="কতদিন ধরে, কী ওষুধ খাচ্ছেন, কীসে বাড়ে-কমে…" value={f.problem} onChange={e=>setF({...f,problem:e.target.value})}/></div>
     </div>
     {e&&<p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-4">{e}</p>}
     <button disabled={busy} className="btn-m bn w-full h-[54px] text-[16px] mt-6">{busy?"পাঠানো হচ্ছে…":"ফ্রি অ্যাপয়েন্টমেন্ট নিশ্চিত করুন"}</button>
     <p className="bn text-center text-xs text-ink/45 mt-3.5">আপনার স্বাস্থ্য তথ্য শুধু হাকিমই দেখবেন।</p></form>}
  </div></div>;
}

export const BlogCard=({p}:{p:any})=><Link href={`/blog/${p.slug}`} className="card overflow-hidden group hover:shadow-[0_14px_36px_#0b3d2e16] hover:-translate-y-1 transition block">
 <div className="relative"><img src={p.image} alt="" className="h-48 w-full object-cover group-hover:scale-105 transition duration-500"/>
  {p.category&&<span className="bn absolute top-3.5 left-3.5 bg-deep text-white text-[11.5px] font-bold px-3.5 py-1.5 rounded-full">{p.category}</span>}</div>
 <div className="p-5.5 p-5"><h3 className="bn font-bold text-deep text-[17px] leading-snug clamp2">{p.title_bn||p.title}</h3>
  <p className="bn text-[13.5px] text-ink/62 leading-relaxed mt-2 clamp3">{p.excerpt}</p>
  <p className="text-[12px] text-ink/45 mt-4 flex gap-2 items-center"><Icon n="clock" s={13}/>{p.read_minutes||5} min read · {p.created_at?new Date(p.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}):""}</p></div></Link>;
export function Blog(){
 const [q,setQ]=useState("");const [cat,setCat]=useState("");const [page,setPage]=useState(1);const [term,setTerm]=useState("");
 const {data,err,loading,retry}=useFetch<any>(()=>api(`/blog?page=${page}${term?`&search=${encodeURIComponent(term)}`:""}${cat?`&category=${encodeURIComponent(cat)}`:""}`),[page,term,cat]);
 const items=data?.items||[];const cats=[...new Set(items.map((x:any)=>x.category).filter(Boolean))] as string[];
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],["ব্লগ"]]}/>
  <div className="mt-8"><Heading sub="খাবার, শরীর আর প্রকৃতি নিয়ে সহজ বাংলায় লেখা">Latest Articles</Heading></div>
  <form onSubmit={e=>{e.preventDefault();setPage(1);setTerm(q)}} className="max-w-xl mx-auto flex bg-white border border-line rounded-full p-1.5 pl-6 shadow-sm">
   <input value={q} onChange={e=>setQ(e.target.value)} placeholder="লেখা খুঁজুন — মধু, ডায়াবেটিস, ঘি…" className="bn flex-1 min-w-0 outline-none text-[14.5px] bg-transparent"/>
   <button className="w-12 h-10 rounded-full bg-deep text-white grid place-items-center shrink-0" aria-label="Search articles"><Icon n="search" s={17}/></button></form>
  {cats.length>1&&<div className="flex gap-2.5 justify-center flex-wrap mt-6">
   <button onClick={()=>{setCat("");setPage(1)}} className={`bn px-5 h-10 rounded-full font-semibold text-sm border ${!cat?"bg-deep text-white border-deep":"bg-white border-line"}`}>সব লেখা</button>
   {cats.map(c=><button key={c} onClick={()=>{setCat(c);setPage(1)}} className={`bn px-5 h-10 rounded-full font-semibold text-sm border ${cat===c?"bg-deep text-white border-deep":"bg-white border-line"}`}>{c}</button>)}</div>}
  <div className="mt-10">{loading?<Skeletons n={8}/>:err?<ApiDown err={err} retry={retry}/>:items.length===0?<Empty t="কোনো লেখা পাওয়া যায়নি" action={<button onClick={()=>{setTerm("");setQ("");setCat("")}} className="btn-m bn px-7 h-11">সব লেখা দেখুন</button>}/>
  :<div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">{items.slice(0,12).map((p:any)=><BlogCard key={p.id} p={p}/>)}</div>}</div>
  {data&&data.pages>1&&<div className="flex justify-center gap-2.5 mt-12">{Array.from({length:data.pages}).map((_,i)=>
   <button key={i} onClick={()=>setPage(i+1)} className={`w-11 h-11 rounded-[10px] font-bold ${page===i+1?"bg-deep text-white":"bg-white border border-line text-deep"}`}>{i+1}</button>)}</div>}
 </div>;
}
export function Article({slug}:{slug:string}){
 const {data:p,err,loading,retry}=useFetch<any>(()=>api(`/blog/${slug}`),[slug]);
 if(loading)return <div className="wrap pt-10"><Skeletons n={4}/></div>;
 if(err||!p)return <div className="wrap"><ApiDown err={err} retry={retry}/></div>;
 const body=(t:string,bn:boolean)=>String(t||"").split(/\n+/).filter(Boolean).map((x,i)=>
  x.startsWith("##")?<h2 key={i} className={bn?"bn":""}>{x.replace(/^#+\s*/,"")}</h2>:<p key={i}>{x}</p>);
 return <div className="wrap pt-6">
  <Crumbs items={[["হোম","/"],["ব্লগ","/blog"],[p.title_bn||p.title]]}/>
  <div className="relative rounded-[24px] overflow-hidden h-[360px] md:h-[440px] mt-5 shadow-xl">
   <img src={p.image} alt="" className="absolute inset-0 w-full h-full object-cover"/>
   <div className="absolute inset-0 bg-gradient-to-t from-deeper/94 via-deeper/35 to-transparent"/>
   <div className="absolute bottom-0 p-7 md:p-12 max-w-3xl">
    {p.category&&<span className="bn bg-mustard text-[#231A00] text-[12px] font-extrabold px-3.5 py-1.5 rounded-full">{p.category}</span>}
    <h1 className="bn text-white text-[28px] md:text-[40px] font-bold leading-tight mt-4">{p.title_bn||p.title}</h1>
    <p className="text-white/70 text-[13.5px] mt-3.5 flex gap-4 flex-wrap"><span>{p.author||"Prakriti Team"}</span>
     <span>{p.created_at?new Date(p.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):""}</span><span>{p.read_minutes||5} min read</span></p></div></div>
  <article className="max-w-3xl mx-auto bg-white border border-line rounded-[20px] p-7 md:p-12 mt-8">
   {p.excerpt&&<p className="bn text-[17px] leading-relaxed text-deep font-medium border-l-4 border-mustard pl-5 mb-8">{p.excerpt}</p>}
   <div className="prose-p bn">{body(p.body_bn,true)}</div>
   {p.body_en&&<div className="prose-p mt-10 pt-8 border-t border-dashed border-line">{body(p.body_en,false)}</div>}
   <div className="bg-mint/70 rounded-2xl p-6 mt-10 flex flex-wrap gap-4 items-center">
    <p className="bn font-bold text-deep flex-1 min-w-[200px]">আপনার শরীরের জন্য কোনটা ঠিক, হাকিমের কাছে জেনে নিন — ফ্রি।</p>
    <Link href="/hakim-consultation" className="btn-m bn h-11 px-6 inline-flex items-center text-sm">ফ্রি পরামর্শ</Link></div>
  </article>
  {!!p.related?.length&&<section className="mt-16"><Heading>আরো পড়ুন</Heading>
   <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{p.related.slice(0,4).map((x:any)=><BlogCard key={x.id} p={x}/>)}</div></section>}
 </div>;
}
