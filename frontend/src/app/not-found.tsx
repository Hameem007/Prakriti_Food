import Link from "next/link";
export default function NotFound(){return <div className="wrap pt-14 pb-10 max-w-3xl text-center">
 <div className="relative rounded-[24px] overflow-hidden h-[320px] shadow-xl">
  <img src="/images/story/story-3.jpg" alt="" className="absolute inset-0 w-full h-full object-cover"/>
  <div className="absolute inset-0 bg-deeper/55"/>
  <div className="absolute inset-0 grid place-items-center"><span className="text-white text-[92px] font-extrabold tracking-tight drop-shadow-2xl">4<span className="text-mustard">0</span>4</span></div></div>
 <h1 className="bn text-[27px] font-bold text-deep mt-9">এই পথটা বনে হারিয়ে গেছে</h1>
 <p className="bn text-ink/60 mt-2.5">পেজটি নেই, কিন্তু খাঁটি মধু ঠিকই আছে।</p>
 <div className="flex gap-3 justify-center mt-8 flex-wrap">
  <Link href="/" className="btn-m bn px-8 h-12 inline-flex items-center">হোমে ফিরুন</Link>
  <Link href="/shop" className="bn px-8 h-12 inline-flex items-center rounded-[10px] border-2 border-deep font-bold text-deep bg-white">সব পণ্য দেখুন</Link></div>
</div>}
