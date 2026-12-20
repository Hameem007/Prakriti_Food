"use client";
import Link from "next/link";
import { useState } from "react";
import { post, PHONE, PHONE_LINK, WA } from "@/lib/api";
import { Crumbs, Heading, Icon } from "./ui";
import { Faqs } from "./pages2";

export function Doc({title,bn,children}:{title:string;bn:string;children:React.ReactNode}){
 return <div className="wrap pt-6 max-w-4xl">
  <Crumbs items={[["হোম","/"],[bn]]}/>
  <div className="mt-8"><Heading>{title}</Heading></div>
  <div className="bg-white border border-line rounded-[20px] p-7 md:p-12 prose-p bn">{children}</div></div>;
}
export const DOCS:Record<string,{t:string;bn:string;body:React.ReactNode}> = {
 "privacy-policy":{t:"Privacy Policy",bn:"গোপনীয়তা নীতি",body:<>
  <p>প্রকৃতিতে আপনার তথ্য আপনারই। অর্ডার পৌঁছে দিতে যতটুকু দরকার, শুধু ততটুকুই আমরা নিই — নাম, মোবাইল নম্বর, ঠিকানা, আর দিলে ইমেইল।</p>
  <h2>কী তথ্য নিই</h2><p>অর্ডারের তথ্য, OTP লগইনের মোবাইল নম্বর, হাকিম পরামর্শে আপনার দেওয়া স্বাস্থ্য বিবরণ, এবং সাইট ব্যবহারের সাধারণ পরিসংখ্যান। কার্ডের তথ্য আমরা কখনোই সংরক্ষণ করি না — অনলাইন পেমেন্ট নিরাপদ গেটওয়েতেই সম্পন্ন হয়।</p>
  <h2>কীভাবে ব্যবহার করি</h2><p>অর্ডার নিশ্চিত ও ডেলিভারি, রি-অর্ডারের স্মরণ, হাকিমের কল, এবং আপনি রাজি থাকলে অফারের খবর পাঠাতে। ডেলিভারি পার্টনার শুধু আপনার নাম, নম্বর ও ঠিকানা পায় — আর কিছু নয়।</p>
  <h2>স্বাস্থ্য তথ্য</h2><p>হাকিম পরামর্শের বিবরণ শুধু সংশ্লিষ্ট হাকিমই দেখেন। এটি বিজ্ঞাপন, প্রোফাইলিং বা তৃতীয় পক্ষের কাছে বিক্রির জন্য কখনোই ব্যবহার হয় না।</p>
  <h2>আপনার অধিকার</h2><p>যেকোনো সময় care@prakriti.com.bd-এ লিখে আপনার তথ্য দেখতে, ঠিক করতে বা মুছে ফেলতে বলতে পারেন। আইনি হিসাবের জন্য প্রয়োজনীয় অর্ডার রেকর্ড ছাড়া বাকি সব ৩০ দিনের মধ্যে মুছে ফেলা হয়।</p></>},
 "cookie-policy":{t:"Cookie Policy",bn:"কুকি নীতি",body:<>
  <p>এই সাইট খুব কম কুকি ও ব্রাউজার স্টোরেজ ব্যবহার করে — কার্ট মনে রাখা, লগইন ধরে রাখা আর সম্প্রতি দেখা পণ্য দেখানোর জন্য।</p>
  <h2>প্রয়োজনীয় স্টোরেজ</h2><p>কার্টের পণ্য, লগইন টোকেন এবং সম্প্রতি দেখা পণ্যের তালিকা আপনার ব্রাউজারেই থাকে। এগুলো বন্ধ করলে কার্ট ও লগইন কাজ করবে না।</p>
  <h2>পরিসংখ্যান</h2><p>কোন পেজ কতবার দেখা হলো — এই ধরনের বেনামি হিসাব সাইট উন্নত করতে ব্যবহার হতে পারে। ব্যক্তিগত প্রোফাইল তৈরি বা অন্য সাইটে অনুসরণ করা হয় না।</p>
  <h2>নিয়ন্ত্রণ</h2><p>ব্রাউজারের সেটিংস থেকে যেকোনো সময় কুকি ও সাইট ডেটা মুছে ফেলতে পারেন।</p></>},
 "terms-and-conditions":{t:"Terms & Conditions",bn:"শর্তাবলি",body:<>
  <p>প্রকৃতি থেকে অর্ডার করলে নিচের শর্তগুলো প্রযোজ্য হবে। আমরা এগুলো সহজ বাংলায় লিখেছি, যাতে পড়তে আইনজীবী না লাগে।</p>
  <h2>অর্ডার ও নিশ্চিতকরণ</h2><p>অর্ডারের পর আমাদের প্রতিনিধি কল করে নিশ্চিত করবেন। কল না ধরলে অর্ডার পাঠানো নাও হতে পারে। স্টক শেষ হয়ে গেলে আমরা জানিয়ে বিকল্প বা ফেরতের ব্যবস্থা করব।</p>
  <h2>দাম ও পেমেন্ট</h2><p>সব দাম টাকায়, ভ্যাটসহ। ডেলিভারি চার্জ এলাকা অনুযায়ী ৫০/৮০/১০০ টাকা। বিকাশে ১.৫% ও অনলাইন পেমেন্টে ২.৫% লেনদেন ফি যোগ হয়, যা চেকআউটেই স্পষ্ট দেখানো হয়। ক্যাশ অন ডেলিভারিতে কোনো ফি নেই।</p>
  <h2>ডেলিভারি</h2><p>ঢাকায় সাধারণত ২৪–৪৮ ঘণ্টা, সারাদেশে ২–৪ কর্মদিবস। আবহাওয়া বা অনিবার্য কারণে দেরি হলে আমরা আগেই জানাব।</p>
  <h2>পণ্য ও স্বাস্থ্য দাবি</h2><p>আমাদের পণ্য খাবার, ওষুধ নয়। হাকিমের পরামর্শ জীবনযাত্রা ও খাবারভিত্তিক; চলমান চিকিৎসার বিকল্প নয়। গর্ভাবস্থা বা জটিল রোগে নিজের চিকিৎসকের পরামর্শ নিন।</p>
  <h2>অটো রি-অর্ডার</h2><p>রি-অর্ডার প্রতিবার পাঠানোর আগে কল করে নিশ্চিত করা হয়। অ্যাকাউন্ট থেকে যেকোনো সময় বিরতি বা বাতিল করা যায়, কোনো চার্জ ছাড়া।</p></>},
 "return-and-refund-policy":{t:"Return & Refund Policy",bn:"রিটার্ন ও রিফান্ড",body:<>
  <p>পণ্য হাতে পেয়ে সন্তুষ্ট না হলে ৭ দিনের মধ্যে ফেরত দিন — প্রশ্ন ছাড়া। এটাই আমাদের সবচেয়ে বড় বিজ্ঞাপন।</p>
  <h2>কখন ফেরত হয়</h2><p>ভাঙা বা লিক হওয়া প্যাক, ভুল পণ্য, মেয়াদোত্তীর্ণ, অথবা স্বাদ-গন্ধে অসন্তুষ্টি — সব ক্ষেত্রেই ৭ দিনের মধ্যে জানান। খোলা পণ্যের ক্ষেত্রে অন্তত অর্ধেক অবশিষ্ট থাকতে হবে।</p>
  <h2>ভেজালের গ্যারান্টি</h2><p>স্বীকৃত ল্যাবে ভেজাল প্রমাণ হলে পণ্যের দাম ও পরীক্ষার খরচ — দুটোই ফেরত।</p>
  <h2>রিফান্ড কীভাবে</h2><p>পণ্য আমাদের কাছে পৌঁছানোর ৩ কর্মদিবসের মধ্যে বিকাশ বা ব্যাংকে টাকা ফেরত যায়। ক্যাশ অন ডেলিভারির অর্ডারেও একই নিয়ম। আমাদের ভুলে হলে ডেলিভারি চার্জও ফেরত।</p>
  <h2>শুরু করুন</h2><p><Link href="/product-returns" className="text-bright font-bold underline">রিটার্ন ফর্ম</Link> পূরণ করুন বা {PHONE} নম্বরে কল করুন।</p></>},
 "how-to-order":{t:"How to Order",bn:"কীভাবে অর্ডার করবেন",body:<>
  <h2>১. পণ্য বাছুন</h2><p>পছন্দের পণ্যে Buy now চাপুন, ওজন বেছে নিন। একাধিক পণ্য হলে Add to cart করে এগিয়ে যান।</p>
  <h2>২. তথ্য দিন</h2><p>নাম, মোবাইল নম্বর আর সম্পূর্ণ ঠিকানা — এই তিনটিই যথেষ্ট। অ্যাকাউন্ট খোলা বাধ্যতামূলক নয়।</p>
  <h2>৩. এলাকা ও পেমেন্ট</h2><p>ঢাকা সিটির ভিতরে ৫০, সিটির বাইরে ৮০, সারাদেশে ১০০ টাকা ডেলিভারি। ক্যাশ অন ডেলিভারি, বিকাশ (১.৫% ফি) বা অনলাইন (২.৫% ফি) — যেটি সুবিধা।</p>
  <h2>৪. নিশ্চিতকরণ কল</h2><p>আমাদের প্রতিনিধি কল করে অর্ডারটি মিলিয়ে নেবেন। তারপর ঢাকায় ২৪–৪৮ ঘণ্টায়, সারাদেশে ২–৪ দিনে পৌঁছে যাবে।</p>
  <h2>কল বা WhatsApp-এও হয়</h2><p>ওয়েবসাইটে ঝামেলা মনে হলে {PHONE} নম্বরে কল করুন, অথবা পণ্যের পেজ থেকে WhatsApp বোতাম চাপুন — বাকিটা আমরাই করব।</p></>},
};
export function FaqPage(){return <div className="wrap pt-6 max-w-3xl">
 <Crumbs items={[["হোম","/"],["সাধারণ জিজ্ঞাসা"]]}/><div className="mt-8"><Heading sub="উত্তর না পেলে কল করুন — বাংলায় কথা হবে">Frequently Asked Questions</Heading></div>
 <Faqs items={[
  ["মধু জমে গেছে, এটা কি ভেজাল?","না — খাঁটি মধু শীতে জমবেই, এটাই খাঁটির লক্ষণ। বোতলটি হালকা গরম পানিতে রাখলেই আবার তরল হবে। সরাসরি চুলায় গরম করবেন না।"],
  ["ডেলিভারি চার্জ কত?","ঢাকা সিটির ভিতরে ৫০ টাকা, সিটির বাইরে ৮০ টাকা, ঢাকা জেলার বাইরে সারাদেশে ১০০ টাকা। চেকআউটে এলাকা বাছলেই হিসাব দেখা যাবে।"],
  ["ক্যাশ অন ডেলিভারি আছে?","আছে, সারাদেশে। বিকাশে ১.৫% ও অনলাইন কার্ড/ব্যাংকিংয়ে ২.৫% লেনদেন ফি যোগ হয় — চেকআউটে আগেই দেখানো হয়, লুকানো কিছু নেই।"],
  ["ল্যাব রিপোর্ট দেখতে পারি?","অবশ্যই। অর্ডার নম্বর দিয়ে WhatsApp করলে আপনার ব্যাচের রিপোর্ট পাঠিয়ে দেব।"],
  ["অটো রি-অর্ডার কীভাবে বন্ধ করব?","অ্যাকাউন্টের 'অটো রি-অর্ডার' অংশ থেকে এক ক্লিকে বিরতি দেওয়া যায়। তাছাড়া প্রতিবার পাঠানোর আগে আমরাই কল করে জিজ্ঞেস করি।"],
  ["হাকিম পরামর্শে কি পণ্য কিনতেই হবে?","না। পরামর্শ ফ্রি এবং বাধ্যবাধকতাহীন। হাকিম খাবার ও অভ্যাসের পরিকল্পনা দেবেন; কেনা না কেনা আপনার সিদ্ধান্ত।"],
  ["ফেরত দিতে চাইলে?","৭ দিনের মধ্যে রিটার্ন ফর্ম বা কল করুন। পণ্য পৌঁছানোর ৩ কর্মদিবসে বিকাশ/ব্যাংকে টাকা ফেরত।"],
  ["OTP আসছে না কেন?","নম্বরটি ঠিক আছে কিনা দেখুন, ৫ মিনিট অপেক্ষা করে আবার পাঠান। তবু না এলে কল করুন — ফোনেই অর্ডার নিয়ে নেব।"]]}/>
 <div className="bg-deep rounded-[20px] p-8 text-center mt-10"><p className="bn text-white font-bold text-lg">আরো কিছু জানার আছে?</p>
  <a href={PHONE_LINK} className="btn-m !rounded-full h-12 px-8 inline-flex items-center gap-2 mt-4"><Icon n="phone" s={17}/>{PHONE}</a></div></div>;}

export function About(){return <div className="wrap pt-6">
 <Crumbs items={[["হোম","/"],["আমাদের সম্পর্কে"]]}/>
 <div className="relative rounded-[24px] overflow-hidden h-[380px] mt-5 shadow-xl">
  <img src="/images/story/story-1.jpg" alt="" className="absolute inset-0 w-full h-full object-cover"/>
  <div className="absolute inset-0 bg-gradient-to-r from-deeper/90 via-deeper/45 to-transparent"/>
  <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-14 max-w-2xl">
   <span className="bn text-mustard font-bold text-[13px]">আমাদের গল্প</span>
   <h1 className="bn text-white text-[32px] md:text-[42px] font-bold leading-tight mt-3">গ্রামের খাঁটি খাবার,<br/>শহরের দরজায়</h1>
   <p className="bn text-white/78 leading-relaxed mt-4">প্রকৃতি শুরু হয়েছিল একটি প্রশ্ন থেকে — দাদির হাতের ঘি আর বাজারের ঘিয়ের স্বাদ এত আলাদা কেন?</p></div></div>
 <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
  {[["৪০,০০০+","পরিবারের ভরসা"],["৩২০+","খামারি ও মৌয়াল"],["৬৪ জেলা","ডেলিভারি"],["১০০%","ব্যাচ ল্যাব-পরীক্ষিত"]].map(([n,l])=>
   <div key={l} className="card p-7 text-center"><b className="bn text-deep text-[26px] block">{n}</b><span className="bn text-ink/55 text-[13px]">{l}</span><span className="block w-9 h-1 bg-mustard rounded mx-auto mt-3"/></div>)}</div>
 <div className="grid lg:grid-cols-2 gap-10 mt-16 items-center">
  <div className="prose-p bn"><h2 className="!text-[26px] !mt-0">মাঝখানে কেউ নেই</h2>
   <p>আমরা সুন্দরবনের মৌয়াল, পাবনার খামারি, রাজশাহীর খেজুর চাষির কাছ থেকে সরাসরি কিনি — ন্যায্য দামে, আগাম টাকায়। মাঝখানে আড়তদার নেই বলেই ভেজাল মেশানোর সুযোগও নেই, আর খামারিও পান তার প্রাপ্য।</p>
   <p>প্রতিটি ব্যাচ স্বাধীন ল্যাবে পরীক্ষা হয়। রিপোর্টে সামান্য সন্দেহ থাকলেও সেই ব্যাচ বাজারে যায় না — এই একটা নিয়মে আমরা কখনো ছাড় দিইনি।</p>
   <p>আর হাকিম পরামর্শ? কারণ খাঁটি খাবার কেনার চেয়ে বড় কথা হলো সঠিক খাবারটা বাছা। তাই পরামর্শ ফ্রি, সবার জন্য।</p></div>
  <div className="grid grid-cols-2 gap-4">{[2,3,4,5].map(n=><img key={n} src={`/images/story/story-${n}.jpg`} alt="" className={`rounded-2xl h-52 w-full object-cover ${n%2?"mt-6":""}`}/>)}</div></div>
 <section className="mt-16"><Heading>আমাদের মূল্যবোধ</Heading>
  <div className="grid md:grid-cols-3 gap-5">{[["flask","প্রমাণ, প্রতিশ্রুতি নয়","'খাঁটি' বলা সহজ। আমরা ল্যাব রিপোর্ট দেখাই, ব্যাচ নম্বর দিই, ভেজালে টাকা ফেরত দিই।"],
   ["leaf","খামারির ন্যায্য দাম","আগাম পেমেন্ট আর বাজারের চেয়ে ভালো দাম — যাতে খাঁটি উৎপাদন টিকে থাকে।"],
   ["shield","সহজ বাংলা, লুকানো শর্ত নয়","ফি, চার্জ, শর্ত — সব চেকআউটেই স্পষ্ট। ছোট হরফে কিছু লুকাই না।"]].map(([i,t,b])=>
   <div key={t} className="card p-8 text-center"><span className="w-14 h-14 rounded-full bg-mint text-deep grid place-items-center mx-auto"><Icon n={i} s={26}/></span>
    <h3 className="bn font-bold text-deep text-[18px] mt-5">{t}</h3><p className="bn text-ink/62 text-[14.5px] leading-relaxed mt-2.5">{b}</p></div>)}</div></section>
 <div className="relative rounded-[24px] overflow-hidden h-[300px] mt-16">
  <img src="/images/store/flagship.jpg" alt="" className="absolute inset-0 w-full h-full object-cover"/>
  <div className="absolute inset-0 bg-gradient-to-r from-deeper/88 via-deeper/40 to-transparent"/>
  <div className="absolute inset-0 flex flex-col justify-center px-8 md:px-12"><h2 className="bn text-white text-[28px] font-bold">ঢাকার ফ্ল্যাগশিপ স্টোরে আসুন</h2>
   <p className="bn text-white/75 mt-2">প্রকৃতি হাউস, মিরপুর রোড, ঢাকা ১২০৫ · প্রতিদিন সকাল ৯টা – রাত ১০টা</p>
   <Link href="/contact-us" className="btn-m bn w-fit h-11 px-7 inline-flex items-center mt-5 text-sm">যোগাযোগ করুন</Link></div></div>
</div>;}

export function Contact(){return <div className="wrap pt-6 max-w-5xl">
 <Crumbs items={[["হোম","/"],["যোগাযোগ"]]}/><div className="mt-8"><Heading sub="ফর্মের ঝামেলা নেই — সরাসরি কথা বলুন">Contact Us</Heading></div>
 <div className="grid md:grid-cols-3 gap-5">
  {[{i:"phone",t:"কল করুন",b:PHONE,s:"প্রতিদিন সকাল ৯টা – রাত ১০টা",h:PHONE_LINK,c:"bg-deep"},
    {i:"chat",t:"WhatsApp",b:"ছবি পাঠিয়ে অর্ডার করুন",s:"সাধারণত কয়েক মিনিটেই উত্তর",h:WA,c:"bg-wa"},
    {i:"chat",t:"Messenger",b:"ফেসবুক পেজে মেসেজ দিন",s:"অর্ডার, প্রশ্ন, অভিযোগ — সবই",h:"https://m.me/",c:"bg-[#0084FF]"}].map(x=>
   <a key={x.t} href={x.h} target={x.h.startsWith("http")?"_blank":undefined} rel="noreferrer" className="card p-8 text-center hover:shadow-[0_14px_36px_#0b3d2e16] hover:-translate-y-1 transition block">
    <span className={`w-14 h-14 rounded-full ${x.c} text-white grid place-items-center mx-auto`}><Icon n={x.i} s={25}/></span>
    <h3 className="bn font-bold text-deep text-[18px] mt-5">{x.t}</h3><p className="bn font-semibold text-ink/80 mt-1.5">{x.b}</p>
    <p className="bn text-ink/52 text-[13px] mt-1">{x.s}</p></a>)}</div>
 <div className="grid lg:grid-cols-2 gap-5 mt-5">
  <div className="card p-8"><h3 className="bn font-bold text-deep text-lg mb-5">ঠিকানা ও সময়</h3>
   <ul className="space-y-4 bn text-[14.5px] text-ink/75">
    <li className="flex gap-3"><span className="text-mustard-d"><Icon n="pin" s={18}/></span>প্রকৃতি হাউস, মিরপুর রোড, ঢাকা ১২০৫, বাংলাদেশ</li>
    <li className="flex gap-3"><span className="text-mustard-d"><Icon n="mail" s={18}/></span>care@prakriti.com.bd</li>
    <li className="flex gap-3"><span className="text-mustard-d"><Icon n="clock" s={18}/></span>স্টোর ও হটলাইন: প্রতিদিন সকাল ৯টা – রাত ১০টা</li>
    <li className="flex gap-3"><span className="text-mustard-d"><Icon n="truck" s={18}/></span>ঢাকায় ২৪–৪৮ ঘণ্টা, সারাদেশে ২–৪ কর্মদিবসে ডেলিভারি</li></ul></div>
  <img src="/images/store/flagship.jpg" alt="Prakriti store" className="rounded-2xl h-full min-h-[260px] w-full object-cover"/></div>
</div>;}

export function LeadForm({type,title,bn,intro,order=true}:{type:string;title:string;bn:string;intro:string;order?:boolean}){
 const [f,setF]=useState({name:"",phone:"",email:"",subject:"",message:"",order_number:""});const [done,setDone]=useState(false);const [e,setE]=useState("");const [busy,setBusy]=useState(false);
 const submit=async(x:React.FormEvent)=>{x.preventDefault();setBusy(true);setE("");
  try{await post("/leads",{type,...f,email:f.email||null,order_number:f.order_number||null});setDone(true)}catch(y:any){setE(y.message)}finally{setBusy(false)}};
 return <div className="wrap pt-6 max-w-2xl">
  <Crumbs items={[["হোম","/"],[bn]]}/><div className="mt-8"><Heading sub={intro}>{title}</Heading></div>
  {done?<div className="card p-10 text-center"><span className="w-[72px] h-[72px] rounded-full bg-mint text-bright grid place-items-center mx-auto"><Icon n="check" s={34}/></span>
    <h3 className="bn text-2xl font-bold text-deep mt-6">আমরা পেয়েছি</h3>
    <p className="bn text-ink/65 mt-3">এক কর্মদিবসের মধ্যে {f.phone} নম্বরে কল করে সমাধান জানাব।</p>
    <Link href="/" className="btn-m bn px-8 h-12 inline-flex items-center mt-7">হোমে ফিরুন</Link></div>
  :<form onSubmit={submit} className="bg-white border border-line rounded-[20px] p-7 md:p-9">
   <div className="grid sm:grid-cols-2 gap-4">
    <div><label className="bn font-semibold text-deep text-sm block mb-1.5">আপনার নাম *</label><input required className="input bn" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></div>
    <div><label className="bn font-semibold text-deep text-sm block mb-1.5">মোবাইল নম্বর *</label><input required inputMode="tel" className="input" placeholder="01XXXXXXXXX" value={f.phone} onChange={e=>setF({...f,phone:e.target.value})}/></div>
    {order&&<div><label className="bn font-semibold text-deep text-sm block mb-1.5">অর্ডার নম্বর</label><input className="input" placeholder="PK-1001" value={f.order_number} onChange={e=>setF({...f,order_number:e.target.value})}/></div>}
    <div><label className="bn font-semibold text-deep text-sm block mb-1.5">ইমেইল (ঐচ্ছিক)</label><input type="email" className="input" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></div>
    <div className="sm:col-span-2"><label className="bn font-semibold text-deep text-sm block mb-1.5">বিষয়</label><input className="input bn" value={f.subject} onChange={e=>setF({...f,subject:e.target.value})}/></div>
    <div className="sm:col-span-2"><label className="bn font-semibold text-deep text-sm block mb-1.5">বিস্তারিত লিখুন *</label>
     <textarea required rows={5} className="input bn" value={f.message} onChange={e=>setF({...f,message:e.target.value})}/></div></div>
   {e&&<p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-4">{e}</p>}
   <button disabled={busy} className="btn-m bn w-full h-[54px] text-[16px] mt-6">{busy?"পাঠানো হচ্ছে…":"পাঠিয়ে দিন"}</button>
   <p className="bn text-center text-xs text-ink/45 mt-3.5">জরুরি হলে কল করুন: {PHONE}</p></form>}
 </div>;
}
