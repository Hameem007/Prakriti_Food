"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { api, post, taka, titleOf, type Product, type Variant } from "@/lib/api";
import { useStore } from "./store";
import { Icon } from "./ui";

export function VariantPicker({p,onClose,onDone,nested=false}:{p:Product;onClose:()=>void;onDone?:(v:Variant)=>void;nested?:boolean}){
 const {add,setDrawer,setCheckout}=useStore();
 const vars=p.variants?.length?p.variants:[{id:p.id,weight:"Standard",price:p.price,compare_at:p.compare_at,stock:p.in_stock?10:0} as Variant];
 const want=p.matched_variant||vars.find(v=>v.is_default)||vars[vars.length-1];
 // never preselect a sold-out weight when another one is in stock
 const def=want.stock>0?want:([...vars].reverse().find(v=>v.stock>0)||want);
 const [sel,setSel]=useState<Variant>(def);
 const soldOut=sel.stock<=0;
 const act=(buy:boolean)=>{ if(soldOut)return; if(onDone){onDone(sel);return;} add(p,sel,1); onClose(); buy?setCheckout(true):setDrawer(true); };
 return <div className="fixed inset-0 z-[100] bg-deeper/60 backdrop-blur-[2px] grid place-items-center p-4" onClick={onClose}>
  <div className="bg-cream w-full max-w-[520px] rounded-[20px] p-6 md:p-7 anim-pop shadow-2xl max-h-[92vh] overflow-auto" onClick={e=>e.stopPropagation()}>
   <div className="flex gap-4">
    <img src={p.image} alt="" className="w-[92px] h-[92px] rounded-2xl object-cover bg-mint shrink-0"/>
    <div className="min-w-0 flex-1"><h3 className="bn font-bold text-deep text-[18px] leading-snug clamp3">{titleOf(p)}</h3>
     <div className="flex gap-2 items-baseline mt-2"><span className="text-sale font-bold text-[22px]">{taka(sel.price)}</span>{!!sel.compare_at&&sel.compare_at>sel.price&&<span className="line-through text-ink/45">{taka(sel.compare_at)}</span>}</div></div>
    <button onClick={onClose} aria-label="Close" className="w-9 h-9 shrink-0 rounded-full bg-white border border-line grid place-items-center hover:bg-mint"><Icon n="x" s={17}/></button>
   </div>
   <p className="bn font-semibold text-deep mt-6 mb-3">ওজন নির্বাচন করুন <span className="text-ink/45 font-normal text-sm">/ Select weight</span></p>
   <div className="space-y-2.5">{vars.map(v=>{const out=v.stock<=0;return <label key={v.id} className={`flex items-center gap-3 bg-white border-2 rounded-xl px-4 py-3.5 cursor-pointer transition ${sel.id===v.id?"border-mustard shadow-[0_0_0_3px_#f2a90022]":"border-line hover:border-mustard/50"} ${out?"opacity-45 pointer-events-none":""}`}>
    <input type="radio" name={`v-${p.id}-${nested}`} checked={sel.id===v.id} onChange={()=>setSel(v)} className="accent-[#F2A900] w-4.5 h-4.5"/>
    <span className="bn font-semibold flex-1">{v.weight_bn||v.weight}{v.weight_bn&&v.weight!==v.weight_bn&&<span className="text-ink/45 font-normal text-sm"> · {v.weight}</span>}{out&&<span className="text-order text-xs ml-2">স্টক শেষ</span>}</span>
    {!!v.compare_at&&v.compare_at>v.price&&<span className="line-through text-ink/40 text-sm">{taka(v.compare_at)}</span>}
    <span className="font-bold text-deep">{taka(v.price)}</span></label>})}</div>
   <div className="grid grid-cols-2 gap-3 mt-6">
    <button disabled={soldOut} onClick={()=>act(false)} className="h-[52px] rounded-[10px] border-2 border-deep text-deep font-bold bg-white hover:bg-mint bn disabled:opacity-40">{nested?"যোগ করুন":"Add to cart"}</button>
    <button disabled={soldOut} onClick={()=>act(true)} className="btn-m h-[52px] text-[15px] disabled:opacity-40">{soldOut?"স্টক শেষ":nested?"নিশ্চিত করুন":"Buy now"}</button>
   </div>
  </div></div>;
}

export function CartDrawer(){
 const {drawer,setDrawer,cart,count,subtotal,setQty,remove,setCheckout,setVariantFor}=useStore();
 const [love,setLove]=useState<Product[]>([]);
 useEffect(()=>{if(drawer)api<any>("/home").then(d=>setLove((d.best_selling||[]).filter((p:Product)=>!cart.some(c=>c.slug===p.slug)).slice(0,3))).catch(()=>setLove([]))},[drawer]); // eslint-disable-line
 if(!drawer)return null;
 return <div className="fixed inset-0 z-[90] bg-deeper/55" onClick={()=>setDrawer(false)}>
  <aside className="absolute right-0 top-0 h-full w-full max-w-[430px] bg-cream shadow-2xl anim-r flex flex-col" onClick={e=>e.stopPropagation()}>
   <div className="flex items-center gap-3 px-6 py-5 border-b border-line bg-white">
    <h3 className="text-[20px] font-bold text-deep">Your Cart</h3><span className="bg-mustard text-[#231A00] text-xs font-extrabold px-2.5 py-1 rounded-full">{count} {count===1?"item":"items"}</span>
    <button onClick={()=>setDrawer(false)} className="ml-auto w-9 h-9 rounded-full border border-line grid place-items-center" aria-label="Close cart"><Icon n="x" s={17}/></button></div>
   <div className="flex-1 overflow-auto p-5 space-y-3">
    {cart.length===0?<div className="text-center py-14"><span className="w-16 h-16 bg-mint text-deep rounded-full grid place-items-center mx-auto"><Icon n="bag" s={28}/></span>
      <p className="bn font-bold text-deep text-lg mt-5">আপনার কার্ট খালি</p><p className="bn text-ink/55 mt-1">প্রকৃতির সেরা পণ্য দিয়ে শুরু করুন।</p>
      <Link href="/shop" onClick={()=>setDrawer(false)} className="btn-m inline-flex px-7 h-11 items-center mt-6 bn">কেনাকাটা করুন</Link></div>
    :cart.map(i=><div key={i.variant_id} className="bg-white border border-line rounded-2xl p-3.5 flex gap-3.5">
      <img src={i.image} alt="" className="w-[76px] h-[76px] rounded-xl object-cover bg-mint"/>
      <div className="flex-1 min-w-0"><Link href={`/product/${i.slug}`} onClick={()=>setDrawer(false)} className="bn font-semibold text-[14.5px] leading-snug clamp2">{i.title}</Link>
       <p className="text-xs text-ink/50 bn mt-0.5">{i.weight_bn||i.weight}</p>
       <div className="flex items-center gap-3 mt-2.5">
        <span className="flex border border-line rounded-lg overflow-hidden bg-cream">
         <button className="w-8 h-8 font-bold" onClick={()=>setQty(i.variant_id,i.qty-1)}>−</button><span className="w-8 grid place-items-center text-sm font-bold bg-white">{i.qty}</span><button className="w-8 h-8 font-bold" onClick={()=>setQty(i.variant_id,i.qty+1)}>+</button></span>
        <span className="font-bold text-sale">{taka(i.price*i.qty)}</span>
        <button onClick={()=>remove(i.variant_id)} className="ml-auto text-ink/40 hover:text-order text-xs bn">মুছুন</button></div></div></div>)}
    {cart.length>0&&love.length>0&&<><h4 className="font-bold text-deep pt-5 pb-1">You&apos;ll also love</h4>
     {love.map(p=><div key={p.id} className="bg-white border border-line rounded-2xl p-3 flex gap-3 items-center">
      <img src={p.image} alt="" className="w-14 h-14 rounded-lg object-cover bg-mint"/>
      <div className="flex-1 min-w-0"><p className="bn font-semibold text-[13.5px] clamp2 leading-snug">{titleOf(p)}</p><p className="text-sale font-bold text-sm">{taka(p.price)}</p></div>
      <button onClick={()=>setVariantFor(p)} className="btn-m px-4 h-9 text-[13px] shrink-0">Add</button></div>)}</>}
   </div>
   {cart.length>0&&<div className="bg-white border-t border-line p-6">
    <div className="flex justify-between text-[17px] mb-1"><span className="font-semibold text-deep">Total</span><span className="font-extrabold text-deep">{taka(subtotal)}</span></div>
    <p className="bn text-xs text-ink/50 mb-4">ডেলিভারি চার্জ চেকআউটে যোগ হবে।</p>
    <button onClick={()=>{setDrawer(false);setCheckout(true)}} className="btn-m w-full h-[54px] bn text-[16px]">অর্ডার করুন · {taka(subtotal)}</button>
    <Link href="/cart" onClick={()=>setDrawer(false)} className="block text-center bn text-sm font-semibold text-deep mt-3 hover:text-bright">কার্ট দেখুন</Link></div>}
  </aside></div>;
}

const SHIP0=[{id:"inside_dhaka_city",bn:"ঢাকা সিটির ভিতরে",en:"Inside Dhaka City",fee:50},{id:"outside_dhaka_city",bn:"ঢাকা সিটির বাইরে",en:"Outside Dhaka City",fee:80},{id:"outside_district",bn:"ঢাকা জেলার বাইরে (সারাদেশ)",en:"Outside District",fee:100}];
const PAY0=[{id:"cod",bn:"ক্যাশ অন ডেলিভারি",en:"Cash on Delivery",pct:0},{id:"bkash",bn:"বিকাশ",en:"bKash",pct:1.5},{id:"online",bn:"অনলাইন ব্যাংকিং / কার্ড",en:"Online Banking",pct:2.5}];

export function CheckoutModal(){
 const s=useStore(); const {cart,subtotal}=s;
 const [f,setF]=useState({name:"",mobile:"",address:"",email:"",note:"",bkash_trxid:""});
 const [ship,setShip]=useState<string|null>(null); const [pay,setPay]=useState<string|null>(null);
 const [coupon,setCoupon]=useState(""); const [applied,setApplied]=useState(""); const [showCoupon,setShowCoupon]=useState(false);
 const [reorder,setReorder]=useState<number|null>(null); const [terms,setTerms]=useState(true);
 const [fbt,setFbt]=useState<Product[]>([]); const [nested,setNested]=useState<Product|null>(null);
 const [q,setQ]=useState<any>(null); const [err,setErr]=useState(""); const [busy,setBusy]=useState(false); const [done,setDone]=useState<any>(null);
 const [pub,setPub]=useState<any>(null); const [autoCode,setAutoCode]=useState(""); const autoTried=useRef(false);
 // Logged in? Apply the best claimed coupon automatically (GET /me/coupons/auto).
 // Once per checkout open, never over a code the customer typed themselves; if the
 // quote rejects it (e.g. minimum spend) it is dropped silently below.
 useEffect(()=>{ if(!s.checkout){autoTried.current=false;return;}
  if(autoTried.current||!s.token||applied||done||!cart.length)return; autoTried.current=true;
  // pass the subtotal so the server only picks a coupon this cart qualifies for
  api<any>(`/me/coupons/auto?subtotal=${encodeURIComponent(String(subtotal))}`,undefined,s.token).then(d=>{const c=d?.code; if(c){setCoupon(c);setApplied(c);setAutoCode(c);setShowCoupon(true);}}).catch(()=>{});
 },[s.checkout,s.token,cart.length]); // eslint-disable-line
 // Signed in? Prefill name, mobile and the default delivery address (never over typed text).
 useEffect(()=>{if(!s.checkout||!s.token||done)return;
  api<any>("/me",undefined,s.token).then(me=>setF(x=>({...x,name:x.name||me.name||"",mobile:x.mobile||String(me.phone||"").replace(/^0/,""),
   address:x.address||me.address||"",email:x.email||me.email||""}))).catch(()=>{});
 },[s.checkout,s.token]); // eslint-disable-line
 useEffect(()=>{if(s.checkout)api<any>("/settings/public").then(setPub).catch(()=>{})},[s.checkout]);
 // Shipping tiers, fee % and the bKash number come from Admin > Settings
 // (GET /settings/public); the constants above are only an offline fallback.
 const SHIP=SHIP0.map(x=>{const t=(pub?.shipping_tiers||[]).find((y:any)=>y.zone===x.id);return t?{...x,fee:Number(t.fee),bn:t.label_bn||x.bn}:x});
 const PAY=PAY0.filter(x=>pub?.payments?.[x.id]?.enabled!==false).map(x=>({...x,pct:pub?.fees?.[x.id]!==undefined?Number(pub.fees[x.id]):x.pct}));
 const bkashNumber=pub?.payments?.bkash?.number||"01700-000000";
 useEffect(()=>{if(!s.checkout||done||!cart.length)return;const inCart=new Set(cart.map(i=>i.slug));
  // real frequently-bought-together for the first cart product, never the cart itself
  api<any>(`/products/${cart[0].slug}`).then(d=>setFbt((d.fbt||[]).filter((x:Product)=>!inCart.has(x.slug)).slice(0,5)))
  .catch(()=>api<any>("/home").then(d=>setFbt((d.best_selling||[]).filter((x:Product)=>!inCart.has(x.slug)).slice(0,5))).catch(()=>{}))},[s.checkout]); // eslint-disable-line
 const shipFee=SHIP.find(x=>x.id===ship)?.fee||0; const pct=PAY.find(x=>x.id===pay)?.pct||0;
 const localFee=ship&&pay?Math.ceil((subtotal-(q?.discount||0)+shipFee)*pct/100):0;
 // The server quote is what the order will charge (live prices, real coupon);
 // the local numbers only fill the gap while a new quote is on its way.
 const fresh=!!q&&q.payment_method===(pay||null)&&q.shipping_zone===(ship||null);
 const discount=q?.discount||0, fee=fresh?q.fee:localFee;
 const shownSubtotal=fresh?q.subtotal:subtotal;
 const total=fresh?q.total:subtotal-discount+shipFee+fee;
 useEffect(()=>{if(!s.checkout||!cart.length)return;let on=true;
  post("/checkout/quote",{items:cart.map(i=>({variant_id:i.variant_id,qty:i.qty})),shipping_zone:ship,payment_method:pay,coupon:applied||null})
   .then(d=>{if(!on)return;setQ(d);
    // a coupon the quote rejects (unknown, expired, minimum not met) is dropped
    // here, so the customer sees why now and the order is not refused later
    if(applied&&d?.coupon_error){if(applied===autoCode){setAutoCode("");}else setErr(`কুপন প্রয়োগ হয়নি: ${d.coupon_error}`);setApplied("");}})
   .catch(e=>{if(on){setQ(null);setErr(e.message)}});return()=>{on=false}},[s.checkout,cart,ship,pay,applied]); // eslint-disable-line
 if(!s.checkout)return null;
 const close=()=>{s.setCheckout(false);setDone(null);setErr("");setApplied("");setCoupon("");setAutoCode("");setShowCoupon(false);};
 const submit=async()=>{ setErr("");
  if(!f.name.trim())return setErr("আপনার নাম লিখুন।");
  const mob=(()=>{const d=f.mobile.replace(/[\s-]/g,"").replace(/^\+?880/,"0");return /^1\d{9}$/.test(d)?"0"+d:d})();
  if(!/^01[3-9]\d{8}$/.test(mob))return setErr("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
  if(!f.address.trim())return setErr("সম্পূর্ণ ঠিকানা লিখুন।");
  if(!ship)return setErr("ডেলিভারি এলাকা নির্বাচন করুন।");
  if(!pay)return setErr("পেমেন্ট মাধ্যম নির্বাচন করুন।");
  if(pay==="bkash"&&!f.bkash_trxid.trim())return setErr("বিকাশ TrxID লিখুন।");
  if(!terms)return setErr("শর্তাবলিতে সম্মতি দিন।");
  setBusy(true);
  try{const o=await post("/orders",{...f,mobile:mob,email:f.email||null,note:f.note||null,bkash_trxid:f.bkash_trxid||null,shipping_zone:ship,payment_method:pay,coupon:applied||null,auto_reorder_months:reorder,items:cart.map(i=>({variant_id:i.variant_id,qty:i.qty}))},s.token);
   setDone(o);s.clear();}catch(e:any){setErr(e.message)}finally{setBusy(false)}};
 const L="bn font-semibold text-deep text-[14px] block mb-1.5";
 return <div className="fixed inset-0 z-[95] bg-deeper/65 backdrop-blur-[2px] overflow-auto p-3 md:p-6" onClick={close}>
  <div className="bg-cream max-w-[1060px] mx-auto rounded-[20px] shadow-2xl anim-pop overflow-hidden my-2" onClick={e=>e.stopPropagation()}>
   <div className="bg-deep text-white px-6 md:px-8 py-5 flex items-center gap-4">
    <span className="w-11 h-11 rounded-full bg-white/10 ring-1 ring-mustard grid place-items-center text-mustard"><Icon n="leaf" s={22}/></span>
    <div><h3 className="bn text-[21px] font-bold leading-tight">{done?"অর্ডার সম্পন্ন হয়েছে":"অর্ডার সম্পূর্ণ করুন"}</h3><p className="bn text-white/65 text-[13px]">প্রকৃতি · খাঁটি খাবার, আপনার দরজায়</p></div>
    <button onClick={close} className="ml-auto w-9 h-9 rounded-full bg-white/10 grid place-items-center" aria-label="Close checkout"><Icon n="x" s={17}/></button></div>
   {done?<div className="p-8 md:p-12 text-center">
     <span className="w-[72px] h-[72px] rounded-full bg-mint text-bright grid place-items-center mx-auto"><Icon n="check" s={34}/></span>
     <h4 className="bn text-2xl font-bold text-deep mt-6">ধন্যবাদ! আপনার অর্ডার গ্রহণ করা হয়েছে</h4>
     <p className="bn text-ink/65 mt-3 leading-relaxed">অর্ডার নম্বর <b className="text-deep">{done.order_number||done.id}</b> · সর্বমোট <b className="text-sale">{taka(done.total)}</b><br/>আমাদের একজন প্রতিনিধি শীঘ্রই কল করে অর্ডারটি নিশ্চিত করবেন।</p>
     {done.subscription&&<p className="bn bg-mint text-deep rounded-xl px-5 py-3.5 mt-5 max-w-md mx-auto font-semibold">অটো রি-অর্ডার চালু হয়েছে — যেকোনো সময় অ্যাকাউন্ট থেকে বন্ধ করতে পারবেন।</p>}
     <div className="flex gap-3 justify-center mt-8 flex-wrap"><Link href={`/tracking?order=${done.order_number||""}`} onClick={close} className="btn-m px-7 h-12 inline-flex items-center bn">অর্ডার ট্র্যাক করুন</Link>
     <button onClick={close} className="h-12 px-7 rounded-[10px] border-2 border-deep font-bold text-deep bn bg-white">কেনাকাটা চালিয়ে যান</button></div></div>
   :cart.length===0?<div className="p-12 text-center bn"><p className="text-lg font-bold text-deep">আপনার কার্ট খালি</p><button onClick={close} className="btn-m px-7 h-11 mt-5">কেনাকাটা করুন</button></div>
   :<div className="grid lg:grid-cols-[1.15fr_.85fr]">
    <div className="p-6 md:p-8 space-y-7">
     <section><h4 className="bn font-bold text-deep text-[17px] mb-4 flex gap-2.5 items-center"><span className="w-7 h-7 rounded-full bg-mustard grid place-items-center text-[13px] font-extrabold">১</span>আপনার তথ্য</h4>
      <div className="grid sm:grid-cols-2 gap-4">
       <div><label className={L}>আপনার নাম *</label><input className="input bn" value={f.name} onChange={e=>setF({...f,name:e.target.value})} placeholder="সম্পূর্ণ নাম"/></div>
       <div><label className={L}>মোবাইল নম্বর *</label><div className="flex"><span className="grid place-items-center px-3 bg-mint border border-r-0 border-[#DDD5BE] rounded-l-[10px] text-sm font-bold text-deep">+880</span><input className="input !rounded-l-none" inputMode="tel" value={f.mobile} onChange={e=>setF({...f,mobile:e.target.value})} placeholder="1XXXXXXXXX"/></div></div>
       <div className="sm:col-span-2"><label className={L}>সম্পূর্ণ ঠিকানা *</label><textarea rows={2} className="input bn" value={f.address} onChange={e=>setF({...f,address:e.target.value})} placeholder="বাসা / রোড / এলাকা / শহর"/></div>
       <div><label className={L}>ইমেইল <span className="text-ink/40 font-normal">(ঐচ্ছিক)</span></label><input type="email" className="input" value={f.email} onChange={e=>setF({...f,email:e.target.value})} placeholder="you@example.com"/></div>
       <div><label className={L}>নোট <span className="text-ink/40 font-normal">(ঐচ্ছিক)</span></label><input className="input bn" value={f.note} onChange={e=>setF({...f,note:e.target.value})} placeholder="বিশেষ কোনো নির্দেশনা"/></div>
      </div></section>
     <section><h4 className="bn font-bold text-deep text-[17px] mb-4 flex gap-2.5 items-center"><span className="w-7 h-7 rounded-full bg-mustard grid place-items-center text-[13px] font-extrabold">২</span>ডেলিভারি এলাকা নির্বাচন করুন *</h4>
      <div className="space-y-2.5">{SHIP.map(x=><label key={x.id} className={`flex items-center gap-3 bg-white border-2 rounded-xl px-4 py-3.5 cursor-pointer ${ship===x.id?"border-mustard shadow-[0_0_0_3px_#f2a90022]":"border-line"}`}>
       <input type="radio" name="ship" checked={ship===x.id} onChange={()=>setShip(x.id)} className="accent-[#F2A900]"/>
       <span className="bn font-semibold flex-1">{x.bn} <span className="text-ink/45 font-normal text-[13px]">· {x.en}</span></span><b className="text-deep">{taka(x.fee)}</b></label>)}</div></section>
     {ship&&<section className="anim-f"><h4 className="bn font-bold text-deep text-[17px] mb-4 flex gap-2.5 items-center"><span className="w-7 h-7 rounded-full bg-mustard grid place-items-center text-[13px] font-extrabold">৩</span>পেমেন্ট মাধ্যম *</h4>
      <div className="space-y-2.5">{PAY.map(x=>{const xf=Math.ceil((subtotal-discount+shipFee)*x.pct/100);return <label key={x.id} className={`flex items-center gap-3 bg-white border-2 rounded-xl px-4 py-3.5 cursor-pointer ${pay===x.id?"border-mustard shadow-[0_0_0_3px_#f2a90022]":"border-line"}`}>
       <input type="radio" name="pay" checked={pay===x.id} onChange={()=>setPay(x.id)} className="accent-[#F2A900]"/>
       <span className="bn font-semibold flex-1">{x.bn} <span className="text-ink/45 font-normal text-[13px]">· {x.en}</span>
       {x.pct>0&&<span className="block text-[12.5px] text-sale font-semibold">লেনদেন ফি {x.pct}% — {taka(xf)} যোগ হবে</span>}</span>
       {x.id==="bkash"&&<span className="font-extrabold text-[#E2136E] text-sm">bKash</span>}{x.id==="cod"&&<span className="text-bright"><Icon n="truck" s={22}/></span>}</label>})}</div>
      {pay==="bkash"&&<div className="bg-white border border-line rounded-xl p-4 mt-3 bn text-[14px] leading-relaxed">
       বিকাশ পার্সোনাল নম্বরে <b>Send Money</b> করুন: <b className="text-deep">{bkashNumber}</b> — তারপর TrxID দিন।
       <input className="input mt-3" value={f.bkash_trxid} onChange={e=>setF({...f,bkash_trxid:e.target.value})} placeholder="TrxID (e.g. 9HX7K2LMNP)"/></div>}
      {pay==="online"&&<p className="bn text-[13.5px] text-ink/60 bg-white border border-line rounded-xl p-4 mt-3">অর্ডার নিশ্চিত হওয়ার পর নিরাপদ পেমেন্ট লিংক পাঠানো হবে। {PAY.find(x=>x.id==="online")?.pct??2.5}% গেটওয়ে ফি মোটের সঙ্গে যোগ হয়েছে।</p>}</section>}
     <section className="bg-mint/70 border border-bright/20 rounded-2xl p-5">
      <h4 className="bn font-bold text-deep">অটো রি-অর্ডার <span className="text-ink/50 font-normal text-sm">— শেষ হওয়ার আগেই আবার পৌঁছে যাবে</span></h4>
      <div className="flex flex-wrap gap-2.5 mt-3.5">{[1,2,3].map(m=><button key={m} onClick={()=>setReorder(reorder===m?null:m)} className={`bn px-4.5 px-4 py-2.5 rounded-full border-2 font-semibold text-[14px] bg-white ${reorder===m?"border-mustard shadow-[0_0_0_3px_#f2a90022]":"border-line"}`}>প্রতি {"১২৩"[m-1]} মাসে</button>)}
      {reorder&&<button onClick={()=>setReorder(null)} className="bn text-sm text-ink/55 underline px-2">বাতিল</button>}</div>
      <p className="bn text-xs text-ink/55 mt-2.5">প্রতিবার পাঠানোর আগে আমরা কল করে নিশ্চিত করব। যেকোনো সময় বন্ধ করা যাবে।</p></section>
    </div>
    <div className="bg-white border-l border-line p-6 md:p-8">
     <h4 className="bn font-bold text-deep text-[17px] mb-4">আপনার অর্ডার</h4>
     <div className="space-y-3 max-h-[260px] overflow-auto pr-1">{cart.map(i=><div key={i.variant_id} className="flex gap-3 items-center">
      <img src={i.image} alt="" className="w-14 h-14 rounded-lg object-cover bg-mint"/>
      <div className="flex-1 min-w-0"><p className="bn font-semibold text-[13.5px] clamp2 leading-snug">{i.title}</p><p className="text-xs text-ink/50 bn">{i.weight_bn||i.weight}</p>
       <span className="inline-flex border border-line rounded-md mt-1 text-sm"><button className="w-7 h-7 font-bold" onClick={()=>s.setQty(i.variant_id,i.qty-1)}>−</button><span className="w-7 grid place-items-center font-bold text-[13px]">{i.qty}</span><button className="w-7 h-7 font-bold" onClick={()=>s.setQty(i.variant_id,i.qty+1)}>+</button></span></div>
      <b className="text-deep text-[14.5px]">{taka(i.price*i.qty)}</b></div>)}</div>
     {fbt.length>0&&<div className="mt-6"><h5 className="bn font-bold text-deep text-[15px] mb-3">একসাথে প্রায়ই কেনা হয়</h5>
      <div className="space-y-2">{fbt.map(p=>{const inCart=cart.some(c=>c.slug===p.slug);return <label key={p.id} className={`flex gap-3 items-center border rounded-xl p-2.5 cursor-pointer ${inCart?"border-mustard bg-cream":"border-line"}`}>
       <input type="checkbox" checked={inCart} className="accent-[#F2A900] w-4 h-4 shrink-0" onChange={e=>{if(e.target.checked)setNested(p);else cart.filter(c=>c.slug===p.slug).forEach(c=>s.remove(c.variant_id))}}/>
       <img src={p.image} alt="" className="w-11 h-11 rounded-lg object-cover bg-mint"/>
       <span className="flex-1 min-w-0"><span className="bn font-semibold text-[13px] clamp2 leading-snug block">{titleOf(p)}</span><span className="text-sale font-bold text-[13px]">{taka(p.price)}</span></span></label>})}</div></div>}
     <div className="mt-6">{!showCoupon?<button onClick={()=>setShowCoupon(true)} className="bn text-sm font-semibold text-bright underline">কুপন কোড আছে?</button>
      :<div className="flex gap-2"><input className="input uppercase" value={coupon} onChange={e=>setCoupon(e.target.value)} placeholder="Coupon code"/>
       <button onClick={()=>{setApplied(coupon.trim());setAutoCode("");setErr("")}} className="px-5 rounded-[10px] bg-deep text-white font-bold text-sm shrink-0 bn">প্রয়োগ</button></div>}
      {applied&&discount>0&&<p className="bn text-sm text-[#15803D] font-semibold mt-2.5 bg-[#e8f7ef] border border-[#cfe8d8] rounded-xl px-3.5 py-2.5">✓ {applied} — {taka(discount)} ছাড় প্রয়োগ হয়েছে{applied===autoCode?" (আপনার ক্লেইম করা কুপন, অটো-অ্যাপ্লাই)":""}
        <button onClick={()=>{setApplied("");setCoupon("");setAutoCode("")}} className="underline text-ink/55 ml-2">সরান</button></p>}</div>
     <dl className="bn text-[14.5px] space-y-2.5 mt-6 pt-5 border-t border-dashed border-line">
      <div className="flex justify-between"><dt className="text-ink/65">সাবটোটাল</dt><dd className="font-semibold">{taka(shownSubtotal)}</dd></div>
      {discount>0&&<div className="flex justify-between text-bright"><dt>ছাড়</dt><dd className="font-semibold">− {taka(discount)}</dd></div>}
      <div className="flex justify-between"><dt className="text-ink/65">ডেলিভারি চার্জ</dt><dd className="font-semibold">{ship?taka(shipFee):<span className="text-ink/40 text-[13px]">এলাকা বাছুন</span>}</dd></div>
      {fee>0&&<div className="flex justify-between"><dt className="text-ink/65">লেনদেন ফি ({pct}%)</dt><dd className="font-semibold">{taka(fee)}</dd></div>}
      <div className="flex justify-between text-[18px] pt-3 border-t border-line"><dt className="font-bold text-deep">সর্বমোট</dt><dd className="font-extrabold text-deep">{taka(total)}</dd></div></dl>
     <label className="flex gap-2.5 bn text-[13px] text-ink/65 mt-5 leading-relaxed cursor-pointer"><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} className="accent-[#0B3D2E] mt-1"/>
      <span>আমি <Link href="/terms-and-conditions" target="_blank" className="underline font-semibold text-deep">শর্তাবলি</Link> ও <Link href="/return-and-refund-policy" target="_blank" className="underline font-semibold text-deep">রিটার্ন নীতি</Link> মেনে নিচ্ছি।</span></label>
     {err&&<p className="bn bg-red-50 border border-red-200 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-4">{err}</p>}
     <button disabled={busy} onClick={submit} className="btn-m w-full h-[56px] bn text-[16.5px] mt-5">{busy?"অর্ডার হচ্ছে…":`অর্ডার নিশ্চিত করুন · ${taka(total)}`}</button>
     <p className="bn text-center text-xs text-ink/50 mt-3 flex items-center justify-center gap-1.5"><Icon n="phone" s={13}/> অর্ডারের পর আমাদের প্রতিনিধি কল করে নিশ্চিত করবেন।</p>
    </div></div>}
  </div>
  {nested&&<VariantPicker p={nested} nested onClose={()=>setNested(null)} onDone={v=>{s.add(nested,v,1);setNested(null)}}/>}
 </div>;
}
export function GlobalModals(){const {variantFor,setVariantFor}=useStore();
 return <>{variantFor&&<VariantPicker p={variantFor} onClose={()=>setVariantFor(null)}/>}<CartDrawer/><CheckoutModal/></>;}
