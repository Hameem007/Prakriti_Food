"use client";
/* Account v2 — sidebar dashboard, orders, reorder, coupons, hakim, reviews,
   profile/addresses and order tracking. Consumes ACCOUNT_CONTRACT.md exactly.
   All account dates are formatted in Asia/Dhaka, whatever the viewer's zone. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { api, patch, post, taka, PHONE, PHONE_LINK, WA } from "@/lib/api";
import { useFetch, useStore } from "./store";
import { Crumbs } from "./ui";

/* ---------------- icons (inline SVG) ---------------- */
const P: Record<string, React.ReactNode> = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/></>,
  cube: <><path d="M12 2.5 3.5 7v10L12 21.5 20.5 17V7Z"/><path d="m3.5 7 8.5 4.5L20.5 7M12 11.5v10"/></>,
  repeat: <><path d="m17 2.5 3.5 3.5L17 9.5"/><path d="M3.5 11.5v-1a4.5 4.5 0 0 1 4.5-4.5h12.5"/><path d="m7 21.5-3.5-3.5L7 14.5"/><path d="M20.5 12.5v1a4.5 4.5 0 0 1-4.5 4.5H3.5"/></>,
  ticket: <><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2.5 2.5 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2.5 2.5 0 0 0 0-4Z"/><path d="M14 6.5v11" strokeDasharray="2 2.4"/></>,
  hakim: <><path d="M5 3v5.5a4 4 0 0 0 8 0V3"/><path d="M3.5 3h3M11.5 3h3"/><path d="M9 12.5V15a5 5 0 0 0 5 5h.5a4 4 0 0 0 4-4v-1"/><circle cx="18.5" cy="12" r="2.3"/></>,
  star: <path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8Z"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5"/></>,
  logout: <><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3"/><path d="m16 17 5-5-5-5M21 12H9"/></>,
  wallet: <><path d="M3 7a2 2 0 0 1 2-2h13a1 1 0 0 1 1 1v2"/><rect x="3" y="7" width="18" height="12" rx="2.5"/><circle cx="16.5" cy="13" r="1.3" fill="currentColor" stroke="none"/></>,
  cart: <><circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.5a1.5 1.5 0 0 0 1.5 1.2h8.9a1.5 1.5 0 0 0 1.5-1.2L21.5 7H6"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></>,
  pause: <><circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/></>,
  cog: <><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v3M12 18.2v3M2.8 12h3M18.2 12h3M5.5 5.5l2.1 2.1M16.4 16.4l2.1 2.1M18.5 5.5l-2.1 2.1M7.6 16.4l-2.1 2.1"/></>,
  truck: <><path d="M2 6h12v11H2zM14 10h4l3 3v4h-7"/><circle cx="6.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/></>,
  checkC: <><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-5.5"/></>,
  xC: <><circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></>,
  chevR: <path d="m9 5 7 7-7 7"/>, chevL: <path d="m15 5-7 7 7 7"/>,
  phone: <path d="M5 4h4l2 5-2.5 1.5a12 12 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>,
  chat: <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-5A8 8 0 1 1 21 12Z"/>,
  pin: <><path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></>,
  edit: <><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4.2 1.2L5 15Z"/><path d="m14.5 5.5 3 3"/></>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  cal: <><rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/></>,
  shield: <><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="m9 12 2 2 4-4"/></>,
  alert: <><path d="M12 3 2.5 20h19Z"/><path d="M12 10v4.5"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/></>,
  x: <path d="M6 6l12 12M18 6L6 18"/>, check: <path d="m4 12 5 5L20 6"/>,
  leaf: <><path d="M5 20C5 11 10 4 20 4c0 10-6 16-14 16"/><path d="M5 20C8 14 12 10 17 7"/></>,
  home: <><path d="m3 10.5 9-7.5 9 7.5"/><path d="M5.5 9.5V21h13V9.5"/><path d="M9.5 21v-6h5v6"/></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
  bag: <><path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></>,
  copy: <><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>,
};
export const AI = ({ n, s = 20, c = "" }: { n: string; s?: number; c?: string }) =>
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={c} aria-hidden>{P[n] || P.leaf}</svg>;
const Star = ({ on, s = 18 }: { on: boolean; s?: number }) =>
  <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden><path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-3-5.4 3 1.1-6L3.2 9.4l6.1-.8Z"
    fill={on ? "#F2A900" : "#E3EAE3"} stroke={on ? "#D89400" : "#CBD8CC"} strokeWidth="1.2" strokeLinejoin="round"/></svg>;
export const Stars = ({ n, s = 17 }: { n: number; s?: number }) =>
  <span className="inline-flex gap-0.5">{[1,2,3,4,5].map(i => <Star key={i} on={i <= Math.round(n || 0)} s={s}/>)}</span>;

/* ---------------- shared bits ---------------- */
export const DARK = "inline-flex items-center justify-center gap-2 bg-deep text-white font-semibold rounded-xl h-11 px-5 text-[14px] hover:bg-deeper transition cursor-pointer disabled:opacity-50";
const IN = "w-full border border-[#d9e2da] rounded-xl px-3.5 py-3 bg-white text-[14px] outline-none focus:border-bright focus:shadow-[0_0_0_3px_#3fa34d22] disabled:bg-[#f1f4f1] disabled:text-ink/50";
const LB = "block text-[13px] font-semibold text-deep mb-1.5 bn";
const CARD = "bg-white border border-[#e3eae3] rounded-[18px] shadow-[0_2px_14px_#0b3d2e0a]";

const dhaka = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", ...opts });
export const fmtDT = (v?: string | null) => !v ? "—" : dhaka({ day: "numeric", month: "short", year: "numeric" }).format(new Date(v))
  + ", " + dhaka({ hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(v)).toUpperCase();
export const fmtD = (v?: string | null) => !v ? "—" : dhaka({ day: "numeric", month: "short", year: "numeric" }).format(new Date(String(v).length === 10 ? v + "T12:00:00+06:00" : v));
export const rel = (v?: string | null) => {
  if (!v) return "";
  const m = Math.floor((Date.now() - new Date(v).getTime()) / 60000);
  if (m < 2) return "just now"; if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h} hour${h > 1 ? "s" : ""} ago`;
  const d = Math.floor(h / 24); if (d < 30) return `${d} day${d > 1 ? "s" : ""} ago`;
  const mo = Math.floor(d / 30); return mo < 12 ? `${mo} month${mo > 1 ? "s" : ""} ago` : `${Math.floor(mo / 12)} year${mo >= 24 ? "s" : ""} ago`;
};
export const norm = (s?: string) => ({ confirmed: "processing", completed: "delivered", canceled: "cancelled", "on-hold": "on_hold" } as any)[(s || "pending").toLowerCase()] || (s || "pending").toLowerCase();
export const ST: Record<string, { l: string; bn: string; c: string; bg: string; bar: string; i: string }> = {
  pending:    { l: "Pending",    bn: "অপেক্ষমাণ",      c: "#B45309", bg: "#FEF3C7", bar: "#F59E0B", i: "clock" },
  on_hold:    { l: "On Hold",    bn: "স্থগিত",          c: "#475569", bg: "#E2E8F0", bar: "#94A3B8", i: "pause" },
  processing: { l: "Processing", bn: "প্রস্তুত হচ্ছে",  c: "#6D28D9", bg: "#EDE9FE", bar: "#8B5CF6", i: "cog" },
  shipped:    { l: "Shipped",    bn: "পথে আছে",        c: "#1D4ED8", bg: "#DBEAFE", bar: "#3B82F6", i: "truck" },
  delivered:  { l: "Delivered",  bn: "ডেলিভারি হয়েছে", c: "#15803D", bg: "#DCFCE7", bar: "#22C55E", i: "checkC" },
  cancelled:  { l: "Cancelled",  bn: "বাতিল",           c: "#B91C1C", bg: "#FEE2E2", bar: "#EF4444", i: "xC" },
  active:     { l: "Active",     bn: "চালু",            c: "#15803D", bg: "#DCFCE7", bar: "#22C55E", i: "checkC" },
  paused:     { l: "Paused",     bn: "বিরত",            c: "#B45309", bg: "#FEF3C7", bar: "#F59E0B", i: "pause" },
};
export const STATUSES = ["pending", "on_hold", "processing", "shipped", "delivered", "cancelled"];
export const Pill = ({ s }: { s: string }) => {
  const m = ST[norm(s)] || { l: String(s || "—").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase()), c: "#475569", bg: "#E2E8F0", i: "clock" };
  return <span className="inline-flex items-center gap-1.5 text-[12px] font-bold px-3 py-1 rounded-full whitespace-nowrap" style={{ color: m.c, background: m.bg }}>
    <span className="w-1.5 h-1.5 rounded-full" style={{ background: m.c }}/>{m.l}</span>;
};
const PAYL: Record<string, string> = { cod: "Cash on Delivery", bkash: "bKash", online: "Online Banking / Card", card: "Online Banking / Card" };
const ZONEL: Record<string, string> = { inside_dhaka_city: "Inside Dhaka City", outside_dhaka_city: "Outside Dhaka City", outside_district: "Outside District (nationwide)" };
const numOf = (o: any) => o?.order_number || String(o?.id ?? "");

export function SectionHead({ icon, title, sub, right }: { icon: string; title: string; sub?: string; right?: React.ReactNode }) {
  return <div className="flex flex-wrap items-center gap-4 mb-6">
    <span className="w-12 h-12 rounded-[14px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0"><AI n={icon} s={24}/></span>
    <div className="min-w-0"><h1 className="text-[24px] md:text-[27px] font-bold text-deep leading-tight">{title}</h1>
      {sub && <p className="text-ink/55 text-[13.5px] bn mt-0.5">{sub}</p>}</div>
    {right && <div className="ml-auto flex gap-2.5 flex-wrap w-full sm:w-auto sm:justify-end">{right}</div>}</div>;
}
export const EmptyState = ({ icon, t, s, cta, href, action }: { icon: string; t: string; s?: string; cta?: string; href?: string; action?: React.ReactNode }) =>
  <div className="border-2 border-dashed border-[#cfe0d2] rounded-[20px] bg-white/60 text-center px-6 py-14">
    <span className="w-16 h-16 rounded-full bg-[#e8f7ef] text-deep grid place-items-center mx-auto"><AI n={icon} s={29}/></span>
    <h3 className="font-bold text-deep text-[17px] mt-5 bn">{t}</h3>
    {s && <p className="text-ink/55 text-[13.5px] bn mt-1.5 max-w-sm mx-auto leading-relaxed">{s}</p>}
    {cta && href && <Link href={href} className={`${DARK} mt-6 px-7 h-12 bn`}>{cta}</Link>}{action && <div className="mt-6">{action}</div>}</div>;
export const Skel = ({ n = 3, h = 150, cols = "" }: { n?: number; h?: number; cols?: string }) =>
  <div className={cols ? `grid gap-4 ${cols}` : "space-y-4"} aria-busy>{Array.from({ length: n }).map((_, i) =>
    <div key={i} className={`${CARD} p-6 animate-pulse`} style={{ minHeight: h }}>
      <div className="flex gap-4 items-center"><div className="w-12 h-12 rounded-[14px] bg-[#e8f7ef]"/>
        <div className="flex-1"><div className="h-4 bg-[#e3eae3] rounded w-1/3"/><div className="h-3 bg-[#edf2ed] rounded w-1/4 mt-2.5"/></div>
        <div className="h-6 w-20 bg-[#e8f7ef] rounded-full"/></div>
      <div className="h-3 bg-[#edf2ed] rounded mt-6"/><div className="h-11 bg-[#e8f7ef] rounded-xl mt-4"/></div>)}</div>;
export const LoadErr = ({ err, retry }: { err: string; retry: () => void }) =>
  <div className={`${CARD} text-center px-6 py-12`}>
    <span className="w-16 h-16 rounded-full bg-red-50 text-order grid place-items-center mx-auto"><AI n="alert" s={28}/></span>
    <h3 className="bn font-bold text-deep text-[17px] mt-5">তথ্য লোড করা যায়নি</h3>
    <p className="text-ink/50 text-[13px] mt-1.5">{err}</p>
    <button onClick={retry} className={`${DARK} mt-6 bn`}>আবার চেষ্টা করুন</button></div>;
export const HelpCard = () =>
  <section className="relative overflow-hidden rounded-[20px] bg-deep text-white p-6 md:p-7 mt-7">
    <span className="absolute -right-10 -top-14 w-44 h-44 rounded-full bg-bright/25"/>
    <span className="absolute right-24 -bottom-16 w-32 h-32 rounded-full bg-mustard/15"/>
    <div className="relative flex flex-wrap items-center gap-5">
      <span className="w-14 h-14 rounded-full bg-white/10 ring-1 ring-mustard/70 text-mustard grid place-items-center shrink-0"><AI n="phone" s={25}/></span>
      <div className="flex-1 min-w-[200px]">
        <h3 className="bn font-bold text-[19px]">কোনো সাহায্য দরকার?</h3>
        <p className="bn text-white/70 text-[13.5px] mt-1 leading-relaxed">অর্ডার, ডেলিভারি বা পণ্য নিয়ে যেকোনো প্রশ্নে কল করুন বা হোয়াটসঅ্যাপে লিখুন — প্রতিদিন সকাল ৯টা থেকে রাত ১০টা।</p></div>
      <div className="flex gap-2.5 flex-wrap">
        <a href={PHONE_LINK} className="inline-flex items-center gap-2 h-12 px-5 rounded-xl bg-mustard text-[#231A00] font-bold text-[14px] hover:bg-mustard-d transition"><AI n="phone" s={17}/>{PHONE}</a>
        <a href={WA} target="_blank" rel="noreferrer" className="bn inline-flex items-center gap-2 h-12 px-5 rounded-xl border-2 border-white/35 font-bold text-[14px] hover:bg-wa hover:border-wa transition"><AI n="chat" s={17}/>হোয়াটসঅ্যাপ</a>
      </div></div></section>;

export function Modal({ onClose, w = 520, children, flush = false }: { onClose: () => void; w?: number; children: React.ReactNode; flush?: boolean }) {
  useEffect(() => { const h = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", h);
    document.body.style.overflow = "hidden"; return () => { document.removeEventListener("keydown", h); document.body.style.overflow = ""; }; }, [onClose]);
  return <div className="fixed inset-0 z-[110] bg-deeper/60 backdrop-blur-[2px] overflow-auto p-3 sm:p-5 grid place-items-center" onClick={onClose}>
    <div className={`bg-white w-full rounded-[24px] shadow-2xl anim-pop my-auto ${flush ? "overflow-hidden" : "p-6 md:p-7"}`}
      style={{ maxWidth: w }} onClick={e => e.stopPropagation()}>{children}</div></div>;
}
const ModalHead = ({ icon, t, s, onClose }: { icon: string; t: string; s?: string; onClose: () => void }) =>
  <div className="flex items-start gap-3.5 mb-5">
    <span className="w-11 h-11 rounded-[13px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0"><AI n={icon} s={21}/></span>
    <div className="min-w-0 flex-1"><h3 className="font-bold text-deep text-[18px] leading-tight bn">{t}</h3>
      {s && <p className="text-ink/55 text-[13px] bn mt-0.5">{s}</p>}</div>
    <button onClick={onClose} aria-label="Close" className="w-9 h-9 shrink-0 rounded-full bg-[#f1f5f1] grid place-items-center hover:bg-[#e8f7ef]"><AI n="x" s={16}/></button></div>;

/* ---------------- auth + shell ---------------- */
const Ctx = createContext<any>(null);
export const useAcct = () => useContext(Ctx);
function useReady() {
  const s = useStore(); const [checked, setChecked] = useState(false);
  useEffect(() => { if (!localStorage.getItem("prakriti_token")) setChecked(true);
    else { const t = setTimeout(() => setChecked(true), 700); return () => clearTimeout(t); } }, []);
  return { s, ready: !!s.token || checked };
}

export function Login() {
  const s = useStore(); const [phone, setPhone] = useState(""); const [step, setStep] = useState(1);
  const [code, setCode] = useState(["", "", "", ""]); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const [secs, setSecs] = useState(0); const [sent, setSent] = useState(""); const refs = useRef<(HTMLInputElement | null)[]>([]);
  useEffect(() => { if (secs <= 0) return; const t = setInterval(() => setSecs(x => x - 1), 1000); return () => clearInterval(t); }, [secs > 0]); // eslint-disable-line
  const send = async () => { setErr(""); const ph = phone.replace(/\D/g, "");
    if (!/^01[3-9]\d{8}$/.test(ph)) return setErr("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
    setBusy(true); try { const d = await post("/auth/otp/request", { phone: ph }); setStep(2); setSecs(d.expires_in || 300);
      if (d.demo_code) setSent(String(d.demo_code)); setTimeout(() => refs.current[0]?.focus(), 80); }
    catch (e: any) { setErr(e.message); } finally { setBusy(false); } };
  const verify = async (c = code.join("")) => { if (c.length < 4) return; setBusy(true); setErr("");
    try { const d = await post("/auth/otp/verify", { phone: phone.replace(/\D/g, ""), code: c }); s.setToken(d.token); s.showToast("স্বাগতম! লগইন হয়েছে।"); }
    catch (e: any) { setErr(e.message || "ভুল কোড। আবার চেষ্টা করুন।"); } finally { setBusy(false); } };
  return <div className="bg-[#f7faf7] -mb-20 pb-24 pt-10 px-4"><div className="max-w-[480px] mx-auto">
    <div className="bg-deep rounded-t-[20px] px-8 py-8 text-center text-white relative overflow-hidden">
      <span className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-mustard/15"/>
      <span className="relative w-14 h-14 rounded-full bg-white ring-2 ring-mustard text-bright grid place-items-center mx-auto"><AI n="leaf" s={27}/></span>
      <h1 className="bn relative text-[24px] font-bold mt-4">আমার অ্যাকাউন্ট</h1>
      <p className="bn relative text-white/65 text-[13.5px] mt-1">পাসওয়ার্ড ছাড়াই — শুধু মোবাইল নম্বর আর একটি কোড</p></div>
    <div className="bg-white border border-[#e3eae3] border-t-0 rounded-b-[20px] p-8 shadow-[0_16px_44px_#0b3d2e12]">
      <div className="flex items-center gap-3 mb-8">{([[1, "Phone"], [2, "OTP"]] as [number, string][]).map(([n, l], i) =>
        <div key={n} className="flex items-center gap-3 flex-1 last:flex-none">
          <span className={`w-9 h-9 rounded-full grid place-items-center font-extrabold text-sm ${step >= n ? "bg-mustard text-[#231A00]" : "bg-[#f1f5f1] border border-[#e3eae3] text-ink/40"}`}>{step > n ? "✓" : n}</span>
          <span className={`font-bold text-sm ${step >= n ? "text-deep" : "text-ink/40"}`}>{l}</span>
          {i === 0 && <span className={`h-1 flex-1 rounded mx-1 ${step === 2 ? "bg-mustard" : "bg-[#e3eae3]"}`}/>}</div>)}</div>
      {step === 1 ? <>
        <label className="bn font-semibold text-deep text-sm block mb-2">মোবাইল নম্বর</label>
        <div className="flex"><span className="grid place-items-center px-4 bg-[#e8f7ef] border border-r-0 border-[#d9e2da] rounded-l-xl font-bold text-deep">+88</span>
          <input autoFocus inputMode="tel" value={phone} onChange={e => setPhone(e.target.value.replace(/\D/g, "").slice(0, 11))}
            onKeyDown={e => e.key === "Enter" && send()} placeholder="01XXXXXXXXX"
            className={`${IN} !rounded-l-none !text-[17px] tracking-wider font-semibold`}/></div>
        <p className="text-right text-xs text-ink/40 mt-1.5">{phone.length}/11</p>
        {err && <p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-3">{err}</p>}
        <button disabled={busy || phone.length < 11} onClick={send} className="btn-m bn w-full h-[54px] text-[16px] mt-4">{busy ? "পাঠানো হচ্ছে…" : "OTP পাঠান · Send OTP"}</button>
        <p className="bn text-center text-xs text-ink/45 mt-4">৪ ডিজিটের কোড SMS-এ যাবে, ৫ মিনিট পর্যন্ত কার্যকর।</p></>
      : <>
        <p className="bn text-[14.5px] text-ink/65 text-center"><b className="text-deep">+88{phone}</b> নম্বরে কোড পাঠানো হয়েছে</p>
        {sent && <p className="text-center mt-3"><button onClick={() => { setCode(sent.split("")); verify(sent); }}
          className="bg-[#e8f7ef] text-deep font-bold text-sm px-4 py-2 rounded-full">Code: {sent} — tap to verify</button></p>}
        <div className="flex gap-3 justify-center mt-6">{code.map((c, i) =>
          <input key={i} ref={e => { refs.current[i] = e; }} inputMode="numeric" maxLength={1} value={c}
            onChange={e => { const v = e.target.value.replace(/\D/g, ""); const n = [...code]; n[i] = v; setCode(n);
              if (v && i < 3) refs.current[i + 1]?.focus(); if (v && n.join("").length === 4) verify(n.join("")); }}
            onKeyDown={e => { if (e.key === "Backspace" && !code[i] && i > 0) refs.current[i - 1]?.focus(); }}
            className="w-[62px] h-[70px] text-center text-[26px] font-extrabold text-deep bg-[#f7faf7] border-2 border-[#e3eae3] rounded-2xl outline-none focus:border-mustard"/>)}</div>
        {err && <p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3 mt-5 text-center">{err}</p>}
        <button disabled={busy || code.join("").length < 4} onClick={() => verify()} className="btn-m bn w-full h-[54px] text-[16px] mt-6">{busy ? "যাচাই হচ্ছে…" : "যাচাই করে ঢুকুন"}</button>
        <div className="flex justify-between mt-5 text-sm">
          <button onClick={() => { setStep(1); setCode(["", "", "", ""]); setErr(""); }} className="bn font-semibold text-ink/55 hover:text-deep">নম্বর বদলান</button>
          {secs > 0 ? <span className="bn text-ink/45">আবার পাঠাতে {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")}</span>
            : <button onClick={send} className="bn font-bold text-bright">আবার কোড পাঠান</button>}</div></>}
    </div></div></div>;
}

const NAV = [
  ["/my-account", "Dashboard", "grid"], ["/my-orders", "Orders", "cube"], ["/my-reorders", "Reorder", "repeat"],
  ["/my-coupons", "Coupons", "ticket"], ["/my-hakim-consultation", "Hakim Consultation", "hakim"],
  ["/my-reviews", "Reviews", "star"], ["/my-profile", "Profile", "user"],
] as const;
export const ACCOUNT_ROUTES = [...NAV.map(n => n[0]), "/tracking"];

export function AccountShell({ children }: { children: React.ReactNode }) {
  const { s, ready } = useReady(); const path = usePathname(); const router = useRouter();
  const [me, setMe] = useState<any>(null); const [err, setErr] = useState(""); const [n, setN] = useState(0);
  useEffect(() => { if (!s.token) { setMe(null); return; } let on = true; setErr("");
    api<any>("/me", undefined, s.token).then(d => on && setMe(d)).catch(e => { if (!on) return;
      /401|403|unauthor|invalid|expired|credentials/i.test(e.message || "") ? s.setToken(null) : setErr(e.message || "Session expired"); });
    return () => { on = false; }; }, [s.token, n]); // eslint-disable-line
  if (!ready) return <div className="bg-[#f7faf7] -mb-20 pb-24"><div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8"><Skel n={2} h={220}/></div></div>;
  if (!s.token) return <Login/>;
  if (err && !me) return <div className="bg-[#f7faf7] -mb-20 pb-24 pt-10 px-4"><div className="max-w-xl mx-auto">
    <LoadErr err={err} retry={() => setN(x => x + 1)}/>
    <button onClick={() => s.setToken(null)} className="bn block mx-auto mt-5 text-sm font-bold text-order underline">লগআউট করে আবার ঢুকুন</button></div></div>;
  if (!me) return <div className="bg-[#f7faf7] -mb-20 pb-24"><div className="max-w-[1280px] mx-auto px-4 md:px-6 py-8 grid lg:grid-cols-[260px_1fr] gap-7">
    <Skel n={1} h={420}/><Skel n={3} h={140}/></div></div>;
  const initial = (me.name || me.phone || "P").trim().charAt(0).toUpperCase();
  const logout = () => { s.setToken(null); s.showToast("লগআউট হয়েছে।"); router.push("/my-account"); };
  return <Ctx.Provider value={{ me, token: s.token, reloadMe: () => setN(x => x + 1) }}>
    <div className="bg-[#f7faf7] -mb-20 pb-16">
      <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-6 md:py-8 grid grid-cols-[minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)] gap-6 xl:gap-8 items-start">
        {/* sidebar */}
        <aside className={`${CARD} !rounded-[20px] p-4 min-w-0 lg:sticky lg:top-[140px] lg:flex lg:flex-col lg:min-h-[560px] lg:max-h-[calc(100vh-164px)] lg:overflow-auto no-scrollbar`}>
          <div className="flex items-center gap-3.5 px-2 pt-2 pb-4">
            <span className="w-12 h-12 rounded-full bg-deep text-mustard grid place-items-center font-extrabold text-[19px] bn shrink-0 ring-4 ring-[#e8f7ef]">{initial}</span>
            <div className="min-w-0">
              <p className="font-bold text-deep text-[15.5px] leading-tight truncate bn">{me.name || "My Account"}</p>
              <p className="text-ink/50 text-[12.5px] truncate mt-0.5">{me.phone}</p></div>
            <button onClick={logout} aria-label="Log out" className="lg:hidden ml-auto w-10 h-10 rounded-xl bg-red-50 text-order grid place-items-center shrink-0"><AI n="logout" s={18}/></button>
          </div>
          <p className="hidden lg:block text-[10.5px] font-extrabold tracking-[.18em] text-ink/40 px-2 pb-2">MY ACCOUNT</p>
          <nav className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1 lg:mx-0 lg:px-0 lg:pb-0">
            {NAV.map(([href, label, icon]) => { const on = path === href; return (
              <Link key={href} href={href} aria-current={on ? "page" : undefined}
                className={`flex items-center gap-3 h-11 pl-1.5 pr-4 lg:pr-3 rounded-xl text-[14px] whitespace-nowrap transition shrink-0 ${on ? "bg-[#e8f7ef] text-deep font-bold" : "text-ink/70 font-medium hover:bg-[#f1f6f1] hover:text-deep"}`}>
                <span className={`w-9 h-9 rounded-[10px] grid place-items-center shrink-0 ${on ? "bg-deep text-mustard" : "bg-[#eef4ee] text-deep/70"}`}><AI n={icon} s={18}/></span>
                {label}{on && <span className="hidden lg:block ml-auto w-1.5 h-1.5 rounded-full bg-bright"/>}</Link>); })}
          </nav>
          <div className="hidden lg:block mt-auto pt-6">
            <Link href="/tracking" className="flex items-center gap-3 h-11 pl-1.5 pr-3 rounded-xl text-[14px] font-medium text-ink/70 hover:bg-[#f1f6f1] hover:text-deep transition">
              <span className="w-9 h-9 rounded-[10px] bg-[#eef4ee] text-deep/70 grid place-items-center"><AI n="truck" s={18}/></span>Track Order</Link>
            <button onClick={logout} className="w-full flex items-center gap-3 h-11 pl-1.5 pr-3 rounded-xl text-[14px] font-semibold text-order hover:bg-red-50 transition mt-1.5 cursor-pointer">
              <span className="w-9 h-9 rounded-[10px] bg-red-50 grid place-items-center"><AI n="logout" s={18}/></span>Log out</button>
          </div>
        </aside>
        <main className="min-w-0">{children}</main>
      </div></div></Ctx.Provider>;
}

/* ---------------- order card + modals ---------------- */
const itemsCount = (o: any) => (o.items || []).reduce((a: number, i: any) => a + (i.qty || 1), 0);
function useReorder() {
  const s = useStore();
  return async (o: any) => {
    try { const d = await post(`/me/orders/${encodeURIComponent(numOf(o))}/reorder`, {}, s.token);
      (d.items || []).forEach((i: any) => s.addItem({ variant_id: i.variant_id, slug: i.product_slug || i.slug || "", title: i.title,
        image: i.image || "/images/products/honey-1.jpg", weight: i.weight || "", price: i.price, qty: i.qty || 1 }));
      if (!(d.items || []).length) { s.showToast("এই অর্ডারের পণ্য এখন স্টকে নেই।"); return false; }
      s.showToast(d.unavailable?.length ? "স্টকে থাকা পণ্যগুলো কার্টে যোগ হয়েছে।" : "সব পণ্য কার্টে যোগ হয়েছে।");
      s.setDrawer(true); return true;
    } catch (e: any) { s.showToast(e.message || "রি-অর্ডার করা যায়নি।"); return false; }
  };
}

export function OrderCardA({ o, onDetail, onReview, onReport }: any) {
  const st = norm(o.status);
  return <article className={`${CARD} p-5 md:p-6 hover:shadow-[0_10px_30px_#0b3d2e14] transition`}>
    <div className="flex items-center gap-3.5">
      <span className="w-12 h-12 rounded-[14px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0"><AI n="cube" s={23}/></span>
      <div className="min-w-0">
        <h3 className="font-bold text-deep text-[16.5px] leading-tight">Order #{numOf(o)}</h3>
        <p className="text-ink/50 text-[12.5px] mt-0.5">{fmtDT(o.created_at)}{o.created_at && <span className="text-ink/40"> · {rel(o.created_at)}</span>}</p></div>
      <span className="ml-auto shrink-0"><Pill s={st}/></span></div>
    <button onClick={() => onDetail(o)} className="w-full flex items-center gap-3.5 mt-5 pt-5 border-t border-[#e8efe8] text-left group cursor-pointer">
      <span className="flex -space-x-2.5 shrink-0">{(o.items || []).slice(0, 3).map((i: any, x: number) =>
        <img key={x} src={i.image || "/images/products/honey-1.jpg"} alt="" className="w-11 h-11 rounded-xl object-cover bg-[#e8f7ef] ring-2 ring-white"/>)}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14px] font-semibold text-ink/80">{itemsCount(o)} item{itemsCount(o) !== 1 ? "s" : ""}</span>
        <span className="bn block text-[12.5px] text-ink/45 truncate">{(o.items || []).map((i: any) => i.title).join(", ")}</span></span>
      <span className="text-right shrink-0"><span className="block text-[11px] font-semibold tracking-wide text-ink/40">TOTAL</span>
        <span className="block font-extrabold text-deep text-[17px] leading-tight">{taka(o.total)}</span></span>
      <span className="w-8 h-8 rounded-full bg-[#f1f6f1] text-deep grid place-items-center shrink-0 group-hover:bg-deep group-hover:text-mustard transition"><AI n="chevR" s={16}/></span>
    </button>
    <Link href={`/tracking?order=${encodeURIComponent(numOf(o))}`} className={`${DARK} w-full h-12 mt-5 !text-[14.5px]`}>
      <AI n="truck" s={19}/>Track this order</Link>
    <div className="grid grid-cols-2 gap-3 mt-3">
      <button onClick={() => onReview(o)}
        className="bn h-11 rounded-xl border-[1.5px] border-bright/60 text-[#1d6b2a] font-bold text-[13.5px] inline-flex items-center justify-center gap-2 hover:bg-[#e8f7ef] transition cursor-pointer px-2">
        <AI n={o.reviewed ? "checkC" : "star"} s={17}/>{o.reviewed ? "রিভিউ দেওয়া হয়েছে" : "রিভিউ দিন"}</button>
      <button onClick={() => onReport(o)}
        className="bn h-11 rounded-xl border-[1.5px] border-order/50 text-order font-bold text-[13.5px] inline-flex items-center justify-center gap-2 hover:bg-red-50 transition cursor-pointer px-2">
        <AI n="alert" s={17}/>সমস্যা জানান</button>
    </div></article>;
}

export function OrderDetailModal({ o, onClose }: { o: any; onClose: () => void }) {
  const reorder = useReorder(); const [busy, setBusy] = useState(false); const st = norm(o.status);
  const info = (t: string, icon: string, rows: [string, React.ReactNode][]) =>
    <section className="bg-[#f7faf7] border border-[#e8efe8] rounded-2xl p-5">
      <h4 className="flex items-center gap-2 font-bold text-deep text-[14px] mb-3.5"><span className="text-bright"><AI n={icon} s={17}/></span>{t}</h4>
      <dl className="space-y-2.5">{rows.filter(([, v]) => v !== "" && v != null).map(([k, v]) =>
        <div key={k} className="flex gap-3 text-[13px]"><dt className="text-ink/45 w-[74px] shrink-0 font-medium">{k}</dt>
          <dd className="font-semibold text-ink/85 bn min-w-0">{v}</dd></div>)}</dl></section>;
  return <Modal onClose={onClose} w={680} flush>
    <div className="flex flex-col max-h-[92vh]">
      <div className="flex items-center gap-3.5 px-6 md:px-7 pt-6 pb-5 border-b border-[#e8efe8]">
        <span className="w-12 h-12 rounded-[14px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0"><AI n="cube" s={23}/></span>
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap"><h3 className="font-bold text-deep text-[18px] leading-tight">Order #{numOf(o)}</h3><Pill s={st}/></div>
          <p className="text-ink/50 text-[12.5px] mt-1">{fmtDT(o.created_at)} <span className="text-ink/35">(Dhaka)</span>{o.created_at && <> · {rel(o.created_at)}</>}</p></div>
        <span className="ml-auto hidden sm:inline-flex bg-deep text-white font-extrabold text-[14px] px-4 py-2 rounded-full shrink-0">{taka(o.total)}</span>
        <button onClick={onClose} aria-label="Close" className="w-9 h-9 shrink-0 rounded-full bg-[#f1f5f1] grid place-items-center hover:bg-[#e8f7ef]"><AI n="x" s={16}/></button>
      </div>
      <div className="overflow-auto px-6 md:px-7 py-6">
        <div className="grid sm:grid-cols-2 gap-4">
          {info("Customer Information", "user", [["Name", o.name], ["Phone", o.mobile || o.phone], ["Email", o.email || ""], ["Address", o.address], ["Note", o.note || ""]])}
          {info("Order Information", "cube", [["Payment", PAYL[(o.payment_method || "").toLowerCase()] || o.payment_method || "—"],
            ["Delivery", ZONEL[o.shipping_zone] || o.shipping_zone || "—"],
            ["Tracking", o.tracking_number || o.courier_tracking || (ST[st]?.l || st)],
            ["Coupon", o.coupon || ""], ["Placed", fmtDT(o.created_at)]])}
        </div>
        <h4 className="font-bold text-deep text-[15px] mt-7 mb-3">Items <span className="text-ink/40 font-semibold text-[13px]">({itemsCount(o)})</span></h4>
        <div className="border border-[#e8efe8] rounded-2xl overflow-hidden">
          <div className="grid grid-cols-[1fr_54px_72px] sm:grid-cols-[1fr_76px_84px] gap-3 px-4 py-2.5 bg-[#f7faf7] text-[10.5px] font-extrabold tracking-[.12em] text-ink/45">
            <span>PRODUCT</span><span className="text-center">QUANTITY</span><span className="text-right">PRICE</span></div>
          {(o.items || []).map((i: any, x: number) =>
            <div key={x} className="grid grid-cols-[1fr_54px_72px] sm:grid-cols-[1fr_76px_84px] gap-3 items-center px-4 py-3 border-t border-[#eef3ee]">
              <div className="flex gap-3 items-center min-w-0">
                <img src={i.image || "/images/products/honey-1.jpg"} alt="" className="w-12 h-12 rounded-xl object-cover bg-[#e8f7ef] shrink-0"/>
                <div className="min-w-0">{i.product_slug
                  ? <Link href={`/product/${i.product_slug}`} className="bn font-semibold text-[13.5px] leading-snug clamp2 hover:text-bright">{i.title}</Link>
                  : <p className="bn font-semibold text-[13.5px] leading-snug clamp2">{i.title}</p>}
                  <p className="text-[12px] text-ink/45 bn">{i.weight_bn || i.weight} · {taka(i.price)} each</p></div></div>
              <span className="text-center"><span className="inline-grid place-items-center min-w-8 h-8 px-2 rounded-lg bg-[#e8f7ef] text-deep font-bold text-[13px]">×{i.qty}</span></span>
              <b className="text-right text-deep text-[14px]">{taka(i.line_total ?? i.price * i.qty)}</b></div>)}
        </div>
        <dl className="text-[14px] space-y-2.5 mt-6 sm:ml-auto sm:max-w-[320px]">
          <div className="flex justify-between"><dt className="text-ink/55">Subtotal</dt><dd className="font-semibold">{taka(o.subtotal)}</dd></div>
          {!!o.discount && <div className="flex justify-between text-[#15803D]"><dt>Discount{o.coupon ? ` (${o.coupon})` : ""}</dt><dd className="font-semibold">− {taka(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink/55">Delivery charge</dt><dd className="font-semibold">{taka(o.shipping)}</dd></div>
          {!!o.fee && <div className="flex justify-between"><dt className="text-ink/55">Transaction fee</dt><dd className="font-semibold">{taka(o.fee)}</dd></div>}
          <div className="flex justify-between text-[17px] pt-3.5 border-t border-dashed border-[#d9e2da]">
            <dt className="font-bold text-deep">Total</dt><dd className="font-extrabold text-deep">{taka(o.total)}</dd></div>
        </dl>
      </div>
      <div className="sticky bottom-0 bg-white/95 backdrop-blur border-t border-[#e8efe8] px-6 md:px-7 py-4 flex gap-3">
        <button disabled={busy} onClick={async () => { setBusy(true); if (await reorder(o)) onClose(); setBusy(false); }}
          className="h-12 px-5 rounded-xl border-[1.5px] border-deep text-deep font-bold text-[14px] inline-flex items-center gap-2 hover:bg-[#e8f7ef] transition cursor-pointer disabled:opacity-50">
          <AI n="repeat" s={18}/><span className="hidden sm:inline">Reorder</span></button>
        <Link href={`/tracking?order=${encodeURIComponent(numOf(o))}`} className={`${DARK} flex-1 h-12 !text-[14.5px]`}><AI n="truck" s={19}/>Track this order</Link>
      </div>
    </div></Modal>;
}

export function ReviewModal({ o, onClose, onDone }: { o: any; onClose: () => void; onDone?: () => void }) {
  const s = useStore(); const items = o.items || [];
  const [rating, setRating] = useState(5); const [hover, setHover] = useState(0);
  const [slug, setSlug] = useState(items[0]?.product_slug || ""); const [title, setTitle] = useState("");
  const [body, setBody] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const labels = ["", "খুব খারাপ", "খারাপ", "মোটামুটি", "ভালো", "অসাধারণ!"];
  const [mine, setMine] = useState<any[]>([]);
  useEffect(() => { if (o.reviewed && s.token) api<any>("/me/reviews", undefined, s.token).then(d => setMine(Array.isArray(d) ? d : d.items || [])).catch(() => {}); }, []); // eslint-disable-line
  useEffect(() => { const r = mine.find((x: any) => x.order_number === numOf(o) && (!slug || x.product_slug === slug));
    if (r) { setRating(r.rating || 5); setTitle(r.title || ""); setBody(r.body || ""); } }, [mine, slug]); // eslint-disable-line
  if (norm(o.status) !== "delivered") return <Modal onClose={onClose} w={440}>
    <ModalHead icon="star" t="রিভিউ দিন" s={`Order #${numOf(o)}`} onClose={onClose}/>
    <div className="text-center py-4">
      <span className="w-16 h-16 rounded-full bg-[#e8f7ef] text-deep grid place-items-center mx-auto"><AI n="truck" s={28}/></span>
      <p className="bn font-bold text-deep mt-5">ডেলিভারির পর রিভিউ দিতে পারবেন</p>
      <p className="bn text-ink/55 text-[13.5px] mt-1.5 leading-relaxed">আপনার অর্ডারটি এখন <b>{ST[norm(o.status)]?.bn || o.status}</b> অবস্থায় আছে। পণ্য হাতে পেলেই এখান থেকে মতামত জানাতে পারবেন।</p>
      <Link href={`/tracking?order=${encodeURIComponent(numOf(o))}`} className={`${DARK} mt-6 h-12 px-7 bn`}><AI n="truck" s={18}/>অর্ডার ট্র্যাক করুন</Link>
    </div></Modal>;
  return <Modal onClose={onClose} w={480}>
    <ModalHead icon="star" t={o.reviewed ? "রিভিউ হালনাগাদ করুন" : "রিভিউ দিন"} s={`Order #${numOf(o)} · ${fmtD(o.created_at)}`} onClose={onClose}/>
    <form onSubmit={async e => { e.preventDefault(); setBusy(true); setErr("");
      try { await post("/me/reviews", { order_number: numOf(o), rating, title: title.trim(), body: body.trim(), product_slug: slug || undefined }, s.token);
        s.showToast("ধন্যবাদ! আপনার রিভিউ সংরক্ষিত হয়েছে।"); onDone?.(); onClose(); }
      catch (x: any) { setErr(x.message || "রিভিউ পাঠানো যায়নি।"); } finally { setBusy(false); } }} className="space-y-4">
      {items.length > 1 && <div><label className={LB}>কোন পণ্যটির রিভিউ?</label>
        <select className={`${IN} bn`} value={slug} onChange={e => setSlug(e.target.value)}>
          {items.map((i: any, x: number) => <option key={x} value={i.product_slug || ""}>{i.title}</option>)}</select></div>}
      {items.length === 1 && <div className="flex gap-3 items-center bg-[#f7faf7] border border-[#e8efe8] rounded-2xl p-3">
        <img src={items[0].image || "/images/products/honey-1.jpg"} alt="" className="w-12 h-12 rounded-xl object-cover bg-[#e8f7ef]"/>
        <p className="bn font-semibold text-[13.5px] clamp2">{items[0].title}</p></div>}
      <div className="text-center bg-[#f7faf7] rounded-2xl py-4">
        <div className="flex justify-center gap-1.5" onMouseLeave={() => setHover(0)}>
          {[1,2,3,4,5].map(i => <button type="button" key={i} aria-label={`${i} stars`} onMouseEnter={() => setHover(i)}
            onClick={() => setRating(i)} className="hover:scale-115 transition cursor-pointer"><Star on={i <= (hover || rating)} s={34}/></button>)}</div>
        <p className="bn font-bold text-deep text-[14px] mt-2">{labels[hover || rating]}</p></div>
      <div><label className={LB}>শিরোনাম</label>
        <input className={`${IN} bn`} value={title} onChange={e => setTitle(e.target.value)} placeholder="এক লাইনে আপনার অভিজ্ঞতা" maxLength={120}/></div>
      <div><label className={LB}>বিস্তারিত মতামত</label>
        <textarea rows={4} className={`${IN} bn resize-none`} value={body} onChange={e => setBody(e.target.value)}
          placeholder="স্বাদ, মান, প্যাকেজিং আর ডেলিভারি — কেমন লেগেছে লিখুন…" maxLength={1000}/></div>
      {err && <p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3">{err}</p>}
      <button disabled={busy} className={`${DARK} w-full h-12 bn !text-[15px]`}>{busy ? "পাঠানো হচ্ছে…" : "রিভিউ জমা দিন"}</button>
    </form></Modal>;
}

export function ReportModal({ o, onClose }: { o: any; onClose: () => void }) {
  const s = useStore(); const [subject, setSubject] = useState("Delivery delay");
  const [message, setMessage] = useState(""); const [err, setErr] = useState(""); const [busy, setBusy] = useState(false); const [done, setDone] = useState(false);
  if (done) return <Modal onClose={onClose} w={440}>
    <div className="text-center py-4">
      <span className="w-16 h-16 rounded-full bg-[#e8f7ef] text-[#15803D] grid place-items-center mx-auto"><AI n="checkC" s={30}/></span>
      <h3 className="bn font-bold text-deep text-[18px] mt-5">আপনার অভিযোগ পৌঁছেছে</h3>
      <p className="bn text-ink/55 text-[13.5px] mt-1.5 leading-relaxed">আমাদের টিম শীঘ্রই কল করে সমস্যাটি সমাধান করবে। জরুরি হলে সরাসরি কল করুন {PHONE}।</p>
      <button onClick={onClose} className={`${DARK} mt-6 h-12 px-8 bn`}>ঠিক আছে</button></div></Modal>;
  return <Modal onClose={onClose} w={480}>
    <ModalHead icon="alert" t="সমস্যা জানান" s={`Order #${numOf(o)} · ${ST[norm(o.status)]?.l || o.status}`} onClose={onClose}/>
    <form onSubmit={async e => { e.preventDefault(); if (!message.trim()) return setErr("সমস্যাটি একটু লিখে জানান।");
      setBusy(true); setErr("");
      try { await post(`/me/orders/${encodeURIComponent(numOf(o))}/report`, { subject, message: message.trim() }, s.token); setDone(true); }
      catch (x: any) { setErr(x.message || "পাঠানো যায়নি। আবার চেষ্টা করুন।"); } finally { setBusy(false); } }} className="space-y-4">
      <div><label className={LB}>সমস্যার ধরন</label>
        <div className="flex flex-wrap gap-2">{[["Delivery delay", "ডেলিভারি দেরি"], ["Damaged product", "পণ্য ক্ষতিগ্রস্ত"], ["Wrong item", "ভুল পণ্য"],
          ["Missing item", "পণ্য কম"], ["Payment issue", "পেমেন্ট সমস্যা"], ["Other", "অন্যান্য"]].map(([v, l]) =>
          <button type="button" key={v} onClick={() => setSubject(v)}
            className={`bn h-10 px-4 rounded-full border-[1.5px] text-[13.5px] font-semibold transition cursor-pointer ${subject === v ? "bg-deep text-white border-deep" : "border-[#d9e2da] text-ink/70 hover:border-deep/40 bg-white"}`}>{l}</button>)}</div></div>
      <div><label className={LB}>বিস্তারিত লিখুন *</label>
        <textarea rows={4} autoFocus className={`${IN} bn resize-none`} value={message} onChange={e => setMessage(e.target.value)}
          placeholder="কী হয়েছে, কখন থেকে — যতটা পারেন জানান। আমরা দ্রুত সমাধান করব।" maxLength={1000}/></div>
      {err && <p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3">{err}</p>}
      <div className="flex gap-3">
        <a href={PHONE_LINK} className="bn h-12 px-5 rounded-xl border-[1.5px] border-[#d9e2da] font-bold text-deep text-[14px] inline-flex items-center gap-2 hover:bg-[#f7faf7]"><AI n="phone" s={17}/>কল করুন</a>
        <button disabled={busy} className="bn flex-1 h-12 rounded-xl bg-order text-white font-bold text-[15px] hover:brightness-95 transition cursor-pointer disabled:opacity-50">{busy ? "পাঠানো হচ্ছে…" : "অভিযোগ পাঠান"}</button>
      </div></form></Modal>;
}

/** Order cards + whichever modal is open. Shared by dashboard and orders. */
export function OrderList({ orders, onChanged }: { orders: any[]; onChanged?: () => void }) {
  const [detail, setDetail] = useState<any>(null); const [review, setReview] = useState<any>(null); const [report, setReport] = useState<any>(null);
  return <>
    <div className="space-y-4">{orders.map(o =>
      <OrderCardA key={o.id ?? numOf(o)} o={o} onDetail={setDetail} onReview={setReview} onReport={setReport}/>)}</div>
    {detail && <OrderDetailModal o={detail} onClose={() => setDetail(null)}/>}
    {review && <ReviewModal o={review} onClose={() => setReview(null)} onDone={onChanged}/>}
    {report && <ReportModal o={report} onClose={() => setReport(null)}/>}
  </>;
}

/* ---------------- dashboard ---------------- */
export function Dashboard() {
  const { me, token } = useAcct(); const s = useStore();
  const { data, err, loading, retry } = useFetch<any>(() => api("/me/stats", undefined, token), [token]);
  const tile = (key: string, label: string, value: React.ReactNode, icon: string, c: string, bg: string, bar: string,
    act: { href?: string; onClick?: () => void }, small = false) => {
    const inner = <>
      <span className="w-11 h-11 rounded-[13px] grid place-items-center shrink-0" style={{ color: c, background: bg }}><AI n={icon} s={21}/></span>
      <span className="ml-auto text-right min-w-0">
        <span className={`block font-extrabold text-deep leading-none truncate ${small ? "text-[20px]" : "text-[27px]"}`}>{value}</span>
        <span className="block text-ink/50 text-[12.5px] font-medium mt-1.5">{label}</span></span></>;
    const cls = "bg-white border border-[#e3eae3] rounded-2xl shadow-[0_2px_12px_#0b3d2e08] h-[96px] px-3 sm:px-4 flex items-center gap-2.5 text-left hover:-translate-y-0.5 hover:shadow-[0_10px_26px_#0b3d2e16] transition cursor-pointer w-full";
    const style = { borderTop: `3px solid ${bar}` };
    return act.href
      ? <Link key={key} href={act.href} className={cls} style={style}>{inner}</Link>
      : <button key={key} onClick={act.onClick} className={cls} style={style}>{inner}</button>;
  };
  const active = data?.active_orders || [];
  return <>
    <section className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#e8f7ef] via-[#dff3e6] to-[#cdeed8] border border-[#cfe8d8] px-6 md:px-8 py-7 min-h-[116px] flex items-center">
      <span className="absolute -right-8 -top-12 w-44 h-44 rounded-full bg-white/40"/>
      <span className="absolute right-36 -bottom-20 w-36 h-36 rounded-full bg-bright/15"/>
      <span className="absolute right-6 bottom-3 text-deep/10 hidden md:block"><AI n="leaf" s={86}/></span>
      <div className="relative flex flex-wrap items-center gap-5 w-full">
        <div className="flex-1 min-w-[220px]">
          <p className="text-[10.5px] font-extrabold tracking-[.2em] text-[#1d6b2a]">MY ACCOUNT</p>
          <h1 className="bn text-[27px] md:text-[31px] font-bold text-deep leading-tight mt-1.5">Hi, {me.name || "there"}</h1>
          <p className="bn text-deep/65 text-[13.5px] mt-1">আপনার অর্ডার, কুপন, রি-অর্ডার আর হাকিম পরামর্শ — সব এক জায়গায়।</p></div>
        <Link href="/my-orders" className={`${DARK} h-12 px-7 shrink-0 shadow-[0_8px_20px_#0b3d2e30]`}><AI n="cube" s={18}/>My Orders</Link>
      </div></section>

    {loading ? <div className="mt-6"><Skel n={6} h={96} cols="sm:grid-cols-2 xl:grid-cols-3"/></div>
    : err ? <div className="mt-6"><LoadErr err={err} retry={retry}/></div>
    : data && <>
      <section className="grid grid-cols-2 xl:grid-cols-3 gap-3 md:gap-4 mt-6">
        {tile("total", "Total Orders", data.total_orders ?? 0, "cube", "#0B3D2E", "#e8f7ef", "#0B3D2E", { href: "/my-orders" })}
        {STATUSES.map(k => tile(k, ST[k].l, data[k] ?? 0, ST[k].i, ST[k].c, ST[k].bg, ST[k].bar, { href: `/my-orders?status=${k}` }))}
        {tile("money", "Money Spent", taka(data.money_spent), "wallet", "#0F766E", "#CCFBF1", "#14B8A6", { href: "/my-orders?status=delivered" }, true)}
        {tile("cart", "Cart Items", s.count, "cart", "#B45309", "#FEF3C7", "#F2A900", { onClick: () => s.setDrawer(true) })}
      </section>

      <section className="mt-9">
        <div className="flex items-center gap-3 mb-4">
          <h2 className="font-bold text-deep text-[20px]">Recent Orders</h2>
          <span className="bg-[#e8f7ef] text-[#1d6b2a] text-[12px] font-extrabold px-2.5 py-1 rounded-full">{active.length} active</span>
          <Link href="/my-orders" className="ml-auto text-[13.5px] font-bold text-bright hover:text-deep inline-flex items-center gap-1">View all<AI n="chevR" s={15}/></Link>
        </div>
        {active.length
          ? <OrderList orders={active} onChanged={retry}/>
          : <EmptyState icon="cube" t="কোনো চলমান অর্ডার নেই"
              s="নতুন অর্ডার করলেই সেটি এখানে দেখা যাবে — প্রস্তুতি থেকে ডেলিভারি পর্যন্ত প্রতিটি ধাপ।"
              cta="কেনাকাটা শুরু করুন" href="/shop"/>}
      </section>
    </>}
    <HelpCard/>
  </>;
}

/* ---------------- orders ---------------- */
export function Orders({ initialStatus = "all" }: { initialStatus?: string }) {
  const { token } = useAcct();
  const [status, setStatus] = useState(STATUSES.includes(initialStatus) ? initialStatus : "all");
  const [q, setQ] = useState(""); const [dq, setDq] = useState(""); const [page, setPage] = useState(1);
  useEffect(() => { const t = setTimeout(() => { setDq(q.trim()); setPage(1); }, 350); return () => clearTimeout(t); }, [q]);
  useEffect(() => { if (STATUSES.includes(initialStatus)) setStatus(initialStatus); }, [initialStatus]);
  const { data, err, loading, retry } = useFetch<any>(() =>
    api(`/me/orders?status=${status}&search=${encodeURIComponent(dq)}&page=${page}`, undefined, token), [token, status, dq, page]);
  const counts = data?.counts || {}; const items = data?.items || []; const total = data?.total ?? items.length;
  const pills = ["all", ...STATUSES.filter(k => (counts[k] ?? 0) > 0 || status === k)];
  const pageSize = useRef(10); if (page === 1 && items.length) pageSize.current = Math.max(items.length, 1);
  const pages = Math.max(1, Math.ceil(total / pageSize.current));
  return <>
    <SectionHead icon="cube" title="My Orders" sub="সব অর্ডার, ডেলিভারির অবস্থা আর রসিদ এক জায়গায়"
      right={<div className="relative w-full sm:w-[280px]">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"><AI n="search" s={18}/></span>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search by order ID…"
          className={`${IN} !pl-11 !rounded-full h-11 !py-0 shadow-[0_2px_10px_#0b3d2e08]`}/>
        {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-deep"><AI n="x" s={15}/></button>}
      </div>}/>
    <div className="flex gap-1.5 flex-wrap pb-1 mb-5">
      {pills.map(k => { const on = status === k; return (
        <button key={k} onClick={() => { setStatus(k); setPage(1); }}
          className={`h-10 px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap border transition cursor-pointer shrink-0 ${on ? "bg-deep text-white border-deep" : "bg-white border-[#d9e2da] text-ink/70 hover:border-deep/40"}`}>
          {k !== "all" && <span className="w-2 h-2 rounded-full" style={{ background: ST[k].bar }}/>}
          {k === "all" ? "All Orders" : ST[k].l}
          <span className={`text-[11.5px] font-extrabold px-2 py-0.5 rounded-full ${on ? "bg-white/20 text-white" : "bg-[#e8f7ef] text-[#1d6b2a]"}`}>{counts[k] ?? 0}</span>
        </button>); })}
    </div>
    {loading ? <Skel n={3} h={210}/>
    : err ? <LoadErr err={err} retry={retry}/>
    : items.length ? <>
        <OrderList orders={items} onChanged={retry}/>
        {pages > 1 && <Pager page={page} pages={pages} setPage={setPage}/>}
      </>
    : dq ? <EmptyState icon="search" t={`“${dq}” — এমন কোনো অর্ডার নেই`} s="অর্ডার নম্বরটি মিলিয়ে আবার খুঁজুন, অথবা সব অর্ডার দেখুন।" cta="সব অর্ডার" href="/my-orders"/>
    : status !== "all" ? <EmptyState icon={ST[status]?.i || "cube"} t={`${ST[status]?.l} অবস্থায় কোনো অর্ডার নেই`} s="এই অবস্থায় অর্ডার এলেই এখানে দেখা যাবে।" cta="সব অর্ডার দেখুন" href="/my-orders"/>
    : <EmptyState icon="cube" t="এখনো কোনো অর্ডার নেই" s="ল্যাব-পরীক্ষিত খাঁটি মধু, ঘি আর গুড় দিয়ে প্রথম অর্ডারটি করুন — সারাদেশে ক্যাশ অন ডেলিভারি।" cta="কেনাকাটা শুরু করুন" href="/shop"/>}
    <HelpCard/>
  </>;
}
export const Pager = ({ page, pages, setPage }: { page: number; pages: number; setPage: (n: number) => void }) =>
  <div className="flex items-center justify-center gap-2 mt-7">
    <button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page"
      className="w-10 h-10 rounded-xl bg-white border border-[#d9e2da] grid place-items-center disabled:opacity-40 hover:border-deep/40 cursor-pointer"><AI n="chevL" s={16}/></button>
    {Array.from({ length: pages }).map((_, i) => i + 1).filter(n => n === 1 || n === pages || Math.abs(n - page) <= 1).map((n, i, a) =>
      <React.Fragment key={n}>{i > 0 && a[i - 1] < n - 1 && <span className="text-ink/35 px-1">…</span>}
        <button onClick={() => setPage(n)} className={`min-w-10 h-10 px-2 rounded-xl text-[14px] font-bold border cursor-pointer ${n === page ? "bg-deep text-white border-deep" : "bg-white border-[#d9e2da] text-ink/70 hover:border-deep/40"}`}>{n}</button>
      </React.Fragment>)}
    <button disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page"
      className="w-10 h-10 rounded-xl bg-white border border-[#d9e2da] grid place-items-center disabled:opacity-40 hover:border-deep/40 cursor-pointer"><AI n="chevR" s={16}/></button>
  </div>;

/* ---------------- tracking ---------------- */
const STAGES = [["Ordered", "অর্ডার হয়েছে", "bag"], ["Processing", "প্রস্তুত হচ্ছে", "cog"],
  ["Under Delivery", "ডেলিভারিতে", "truck"], ["Delivered", "পৌঁছে গেছে", "checkC"]] as const;
const stageOf = (st: string) => ({ pending: 0, on_hold: 0, processing: 1, shipped: 2, delivered: 3 } as any)[st] ?? 0;

function Stepper({ o }: { o: any }) {
  const st = norm(o.status); const at = stageOf(st);
  const when = (i: number) => {
    if (i === 0) return o.created_at;
    const ev = (o.tracking_events || []).filter((e: any) => stageOf(norm(e.status)) === i && norm(e.status) !== "on_hold").pop();
    return ev?.at || ev?.created_at;
  };
  if (st === "cancelled") return <div className="flex items-center gap-3.5 bg-red-50 border border-red-200 rounded-2xl px-5 py-4">
    <span className="text-order"><AI n="xC" s={24}/></span>
    <div><p className="font-bold text-order text-[15px]">This order was cancelled</p>
      <p className="bn text-ink/60 text-[13px]">টাকা ফেরত বা আবার অর্ডার নিয়ে প্রশ্ন থাকলে আমাদের কল করুন।</p></div></div>;
  return <div>
    {st === "on_hold" && <p className="bn flex items-center gap-2.5 bg-slate-100 border border-slate-200 text-slate-700 rounded-2xl px-5 py-3.5 text-[13.5px] font-semibold mb-6">
      <AI n="pause" s={18}/>অর্ডারটি আপাতত স্থগিত আছে — আমাদের টিম শীঘ্রই কল করে নিশ্চিত করবে।</p>}
    <div className="flex">
      {STAGES.map(([l, bn, icon], i) => {
        const done = i < at || st === "delivered"; const cur = i === at && st !== "delivered"; const d = i <= at ? when(i) : null;
        return <div key={l} className="flex-1 relative text-center px-0.5">
          {i > 0 && <span className="absolute top-[20px] md:top-[24px] right-1/2 w-full h-[4px] rounded-full bg-[#e3eae3] overflow-hidden">
            <span className="block h-full bg-bright rounded-full transition-all" style={{ width: i <= at ? "100%" : "0%" }}/></span>}
          <span className={`relative z-10 mx-auto w-11 h-11 md:w-[52px] md:h-[52px] rounded-full grid place-items-center border-[3px] transition ${
            done ? "bg-deep border-deep text-mustard" : cur ? "bg-white border-bright text-deep shadow-[0_0_0_6px_#3fa34d1f]" : "bg-white border-[#e3eae3] text-ink/30"}`}>
            <AI n={done && i < 3 ? "check" : icon} s={21}/></span>
          <p className={`text-[11px] md:text-[13.5px] font-bold mt-2.5 leading-tight ${i <= at ? "text-deep" : "text-ink/40"}`}>{l}</p>
          <p className="bn hidden sm:block text-[11.5px] text-ink/45 leading-tight mt-0.5">{bn}</p>
          {d && <p className="text-[10.5px] md:text-[11.5px] text-ink/45 mt-1 leading-tight">{fmtD(d)}<span className="hidden md:inline">, {dhaka({ hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(d)).toUpperCase()}</span></p>}
          {cur && <span className="inline-block mt-1.5 text-[10px] font-extrabold tracking-wide bg-[#e8f7ef] text-[#1d6b2a] px-2 py-0.5 rounded-full">NOW</span>}
        </div>; })}
    </div></div>;
}

function Timeline({ o }: { o: any }) {
  let evs = [...(o.tracking_events || [])];
  if (!evs.length) evs = [{ status: "pending", label: "Order placed", label_bn: "অর্ডার গ্রহণ করা হয়েছে",
    description: "আমরা আপনার অর্ডারটি পেয়েছি।", at: o.created_at }];
  evs.sort((a, b) => new Date(b.at || b.created_at || 0).getTime() - new Date(a.at || a.created_at || 0).getTime());
  return <div>
    <h4 className="flex items-center gap-2 font-bold text-deep text-[15.5px] mb-5">
      <span className="w-8 h-8 rounded-[10px] bg-[#e8f7ef] grid place-items-center"><AI n="truck" s={17}/></span>Parcel Tracking
      {(o.tracking_number || o.courier_tracking) && <span className="ml-auto text-[12px] font-bold bg-[#f1f6f1] text-deep px-3 py-1 rounded-full">{o.tracking_number || o.courier_tracking}</span>}</h4>
    <ol className="relative ml-4 border-l-2 border-[#e3eae3]">
      {evs.map((e: any, i: number) => { const m = ST[norm(e.status)]; const at = e.at || e.created_at; return (
        <li key={i} className="relative pl-8 pb-6 last:pb-1">
          <span className={`absolute -left-[15px] top-0 w-7 h-7 rounded-full grid place-items-center ring-4 ring-white ${i === 0 ? "text-white" : ""}`}
            style={{ background: i === 0 ? (m?.bar || "#0B3D2E") : (m?.bg || "#e8f7ef"), color: i === 0 ? "#fff" : (m?.c || "#0B3D2E") }}>
            <AI n={m?.i || "check"} s={14}/></span>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <p className={`font-bold text-[14.5px] ${i === 0 ? "text-deep" : "text-ink/75"}`}>{e.label || m?.l || e.status}</p>
            {e.label_bn && <p className="bn text-[13px] text-ink/55 font-semibold">{e.label_bn}</p>}
            {at && <p className="ml-auto text-[12px] text-ink/45 whitespace-nowrap">{fmtDT(at)} · {rel(at)}</p>}</div>
          {e.description && <p className="bn text-[13px] text-ink/60 mt-1 leading-relaxed">{e.description}</p>}
        </li>); })}
    </ol></div>;
}

function TrackCard({ o, onReview, onReport, onDetail }: any) {
  const st = norm(o.status);
  return <article className={`${CARD} !rounded-[20px] p-5 md:p-7`}>
    <div className="flex flex-wrap items-center gap-3.5">
      <span className="w-12 h-12 rounded-[14px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0"><AI n="cube" s={23}/></span>
      <div className="min-w-0">
        <h3 className="font-bold text-deep text-[17.5px] leading-tight">Order #{numOf(o)}</h3>
        <p className="text-ink/50 text-[12.5px] mt-0.5">Placed {fmtDT(o.created_at)} <span className="text-ink/35">(Dhaka)</span> · {rel(o.created_at)}</p></div>
      <div className="ml-auto flex items-center gap-2.5">
        <Pill s={st}/>
        <a href={PHONE_LINK} className="hidden sm:inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-deep text-white text-[13px] font-bold hover:bg-deeper transition">
          <AI n="phone" s={15}/>Call Support</a></div>
    </div>
    <div className="mt-8 mb-2"><Stepper o={o}/></div>
    <a href={PHONE_LINK} className="sm:hidden mt-5 flex items-center justify-center gap-2 h-11 rounded-xl bg-deep text-white text-[14px] font-bold"><AI n="phone" s={16}/>Call Support · {PHONE}</a>

    <div className="grid md:grid-cols-2 gap-6 md:gap-8 mt-8 pt-7 border-t border-[#e8efe8]">
      <section>
        <h4 className="flex items-center gap-2 font-bold text-deep text-[15.5px] mb-4">
          <span className="w-8 h-8 rounded-[10px] bg-[#e8f7ef] grid place-items-center"><AI n="bag" s={17}/></span>Order Details
          <button onClick={() => onDetail(o)} className="ml-auto text-[12.5px] font-bold text-bright hover:text-deep cursor-pointer">Full receipt</button></h4>
        <div className="space-y-3">{(o.items || []).map((i: any, x: number) =>
          <div key={x} className="flex gap-3 items-center">
            <img src={i.image || "/images/products/honey-1.jpg"} alt="" className="w-12 h-12 rounded-xl object-cover bg-[#e8f7ef] shrink-0"/>
            <div className="flex-1 min-w-0"><p className="bn font-semibold text-[13.5px] leading-snug clamp2">{i.title}</p>
              <p className="text-[12px] text-ink/45 bn">{i.weight_bn || i.weight} × {i.qty}</p></div>
            <b className="text-deep text-[13.5px] shrink-0">{taka(i.line_total ?? i.price * i.qty)}</b></div>)}</div>
        <dl className="text-[13.5px] space-y-2 mt-5 pt-4 border-t border-dashed border-[#d9e2da]">
          <div className="flex justify-between"><dt className="text-ink/55">Subtotal</dt><dd className="font-semibold">{taka(o.subtotal)}</dd></div>
          {!!o.discount && <div className="flex justify-between text-[#15803D]"><dt>Discount{o.coupon ? ` (${o.coupon})` : ""}</dt><dd className="font-semibold">− {taka(o.discount)}</dd></div>}
          <div className="flex justify-between"><dt className="text-ink/55">Delivery</dt><dd className="font-semibold">{taka(o.shipping)}</dd></div>
          {!!o.fee && <div className="flex justify-between"><dt className="text-ink/55">Transaction fee</dt><dd className="font-semibold">{taka(o.fee)}</dd></div>}
          <div className="flex justify-between text-[16px] pt-2"><dt className="font-bold text-deep">Total</dt><dd className="font-extrabold text-deep">{taka(o.total)}</dd></div>
        </dl>
        <div className="bg-[#f7faf7] border border-[#e8efe8] rounded-2xl p-4 mt-5 space-y-2.5 text-[13px]">
          <p className="flex gap-2.5"><span className="text-bright mt-0.5 shrink-0"><AI n="pin" s={15}/></span>
            <span className="bn text-ink/75"><b className="text-deep">{o.name}</b> · {o.mobile || o.phone}<br/>{o.address}</span></p>
          <p className="flex gap-2.5 items-center"><span className="text-bright shrink-0"><AI n="wallet" s={15}/></span>
            <span className="text-ink/75 font-medium">{PAYL[(o.payment_method || "").toLowerCase()] || o.payment_method} · {ZONEL[o.shipping_zone] || o.shipping_zone || ""}</span></p>
        </div>
      </section>
      <section><Timeline o={o}/></section>
    </div>
    <div className="grid grid-cols-2 gap-3 mt-7">
      <button onClick={() => onReview(o)} className="bn h-11 rounded-xl border-[1.5px] border-bright/60 text-[#1d6b2a] font-bold text-[13.5px] inline-flex items-center justify-center gap-2 hover:bg-[#e8f7ef] transition cursor-pointer px-2">
        <AI n={o.reviewed ? "checkC" : "star"} s={17}/>{o.reviewed ? "রিভিউ দেওয়া হয়েছে" : "রিভিউ দিন"}</button>
      <button onClick={() => onReport(o)} className="bn h-11 rounded-xl border-[1.5px] border-order/50 text-order font-bold text-[13.5px] inline-flex items-center justify-center gap-2 hover:bg-red-50 transition cursor-pointer px-2">
        <AI n="alert" s={17}/>সমস্যা জানান</button>
    </div></article>;
}

export function Tracking({ initial = "" }: { initial?: string }) {
  const { s, ready } = useReady();
  const [q, setQ] = useState(initial); const [page, setPage] = useState(1);
  const [detail, setDetail] = useState<any>(null); const [review, setReview] = useState<any>(null); const [report, setReport] = useState<any>(null);
  const [guest, setGuest] = useState<any>(null); const [gErr, setGErr] = useState(""); const [gPhone, setGPhone] = useState(""); const [gBusy, setGBusy] = useState(false);
  const mine = useFetch<any>(() => s.token
    ? Promise.all([api("/me", undefined, s.token), api("/me/orders?status=all&page=1", undefined, s.token),
        initial ? api(`/me/orders?status=all&search=${encodeURIComponent(initial)}&page=1`, undefined, s.token).catch(() => null) : Promise.resolve(null)])
        .then(([me, o, hit]) => { const list = o.items || o || [];
          (hit?.items || []).forEach((x: any) => { if (!list.some((y: any) => numOf(y) === numOf(x))) list.unshift(x); });
          return { me, orders: list, total: o.total }; })
    : Promise.resolve(null), [s.token]);
  useEffect(() => { setPage(1); }, [q]);
  const orders: any[] = mine.data?.orders || [];
  const filtered = useMemo(() => { const t = q.trim().toLowerCase().replace(/^#/, "");
    return t ? orders.filter(o => numOf(o).toLowerCase().includes(t) || (o.items || []).some((i: any) => (i.title || "").toLowerCase().includes(t))) : orders; }, [orders, q]);
  const PER = 3, pages = Math.max(1, Math.ceil(filtered.length / PER));
  const modals = <>
    {detail && <OrderDetailModal o={detail} onClose={() => setDetail(null)}/>}
    {review && <ReviewModal o={review} onClose={() => setReview(null)} onDone={mine.retry}/>}
    {report && <ReportModal o={report} onClose={() => setReport(null)}/>}</>;
  const wrap = (body: React.ReactNode) =>
    <div className="bg-[#f7faf7] -mb-20 pb-16"><div className="max-w-[1080px] mx-auto px-4 md:px-6 py-6 md:py-8">
      <Crumbs items={[["হোম", "/"], ...(s.token ? [["My Account", "/my-account"] as [string, string]] : []), ["Order Tracking"]]}/>
      <div className="mt-6">{body}</div></div>{modals}</div>;

  if (!ready || (s.token && mine.loading)) return wrap(<Skel n={2} h={320}/>);

  if (!s.token) return wrap(<>
    <SectionHead icon="truck" title="Order Tracking" sub="অর্ডার নম্বর আর মোবাইল নম্বর দিলেই অবস্থা দেখতে পাবেন"/>
    <form className={`${CARD} !rounded-[20px] p-6 md:p-7 grid sm:grid-cols-[1fr_1fr_auto] gap-3.5`}
      onSubmit={async e => { e.preventDefault(); setGErr(""); setGuest(null); setGBusy(true);
        try { setGuest(await api(`/orders/track?order_number=${encodeURIComponent(q.trim())}${gPhone ? `&phone=${encodeURIComponent(gPhone.trim())}` : ""}`)); }
        catch (x: any) { setGErr(x.message || "অর্ডার পাওয়া যায়নি। নম্বরটি মিলিয়ে দেখুন।"); } finally { setGBusy(false); } }}>
      <div><label className={LB}>অর্ডার নম্বর</label><input required className={IN} value={q} onChange={e => setQ(e.target.value)} placeholder="e.g. PRK123456"/></div>
      <div><label className={LB}>মোবাইল নম্বর</label><input className={IN} inputMode="tel" value={gPhone} onChange={e => setGPhone(e.target.value)} placeholder="01XXXXXXXXX"/></div>
      <button disabled={gBusy} className={`${DARK} h-12 px-8 self-end bn`}>{gBusy ? "খোঁজা হচ্ছে…" : "ট্র্যাক করুন"}</button>
    </form>
    {gErr && <p className="bn bg-red-50 border border-red-200 text-order font-semibold rounded-2xl px-5 py-3.5 mt-5 text-sm">{gErr}</p>}
    {guest && <div className="mt-6"><TrackCard o={guest} onDetail={setDetail}
      onReview={() => setGErr("রিভিউ দিতে OTP দিয়ে লগইন করুন।")} onReport={() => setGErr("সমস্যা জানাতে OTP দিয়ে লগইন করুন, অথবা সরাসরি কল করুন।")}/></div>}
    <div className={`${CARD} mt-6 p-6 flex flex-wrap items-center gap-4`}>
      <span className="w-12 h-12 rounded-full bg-[#e8f7ef] text-deep grid place-items-center"><AI n="user" s={22}/></span>
      <div className="flex-1 min-w-[200px]"><p className="bn font-bold text-deep">সব অর্ডার এক জায়গায় দেখুন</p>
        <p className="bn text-ink/55 text-[13px]">OTP দিয়ে লগইন করলে অর্ডার, কুপন আর রি-অর্ডার — সব পাবেন এক ড্যাশবোর্ডে।</p></div>
      <Link href="/my-account" className={`${DARK} h-12 px-7 bn`}>OTP দিয়ে ঢুকুন</Link></div>
    <HelpCard/></>);

  if (mine.err) return wrap(<><SectionHead icon="truck" title="Order Tracking"/><LoadErr err={mine.err} retry={mine.retry}/></>);
  const me = mine.data?.me || {};
  return wrap(<>
    <SectionHead icon="truck" title="My Orders"
      sub={`${me.phone || ""}${me.name ? ` · ${me.name}` : ""}`}
      right={<>
        <span className="inline-flex items-center h-11 bg-[#e8f7ef] text-[#1d6b2a] text-[13px] font-extrabold px-4 rounded-full">{mine.data?.total ?? orders.length} orders</span>
        <div className="relative w-full sm:w-[270px]">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"><AI n="search" s={18}/></span>
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search order ID or product…"
            className={`${IN} !pl-11 !rounded-full h-11 !py-0 shadow-[0_2px_10px_#0b3d2e08]`}/>
          {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 hover:text-deep"><AI n="x" s={15}/></button>}
        </div></>}/>
    {q.trim() && filtered.length > 0 && <p className="bn text-[13.5px] text-ink/60 mb-4">
      <b className="text-deep">{filtered.length}</b>টি অর্ডার পাওয়া গেছে · <button onClick={() => setQ("")} className="font-bold text-bright underline cursor-pointer">সব অর্ডার দেখুন</button></p>}
    {filtered.length ? <>
      <div className="space-y-5">{filtered.slice((page - 1) * PER, page * PER).map(o =>
        <TrackCard key={o.id ?? numOf(o)} o={o} onDetail={setDetail} onReview={setReview} onReport={setReport}/>)}</div>
      {pages > 1 && <Pager page={page} pages={pages} setPage={p => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}/>}
    </> : q.trim()
      ? <EmptyState icon="search" t={`“${q.trim()}” — এমন কোনো অর্ডার নেই`} s="অর্ডার নম্বরটি মিলিয়ে আবার খুঁজুন।" cta="সব অর্ডার" href="/my-orders"/>
      : <EmptyState icon="truck" t="ট্র্যাক করার মতো অর্ডার নেই" s="অর্ডার করলেই প্রস্তুতি থেকে ডেলিভারি পর্যন্ত প্রতিটি ধাপ এখানে দেখবেন।" cta="কেনাকাটা শুরু করুন" href="/shop"/>}
    <HelpCard/></>);
}

/* ---------------- reorder ---------------- */
const Switch = ({ on, onChange, label }: { on: boolean; onChange: () => void; label: string }) =>
  <button role="switch" aria-checked={on} aria-label={label} onClick={onChange}
    className={`relative w-[52px] h-[30px] rounded-full transition shrink-0 cursor-pointer ${on ? "bg-bright" : "bg-[#cbd8cc]"}`}>
    <span className={`absolute top-[3px] w-6 h-6 rounded-full bg-white shadow transition-all ${on ? "left-[25px]" : "left-[3px]"}`}/></button>;

export function Reorders() {
  const { token } = useAcct(); const s = useStore(); const reorder = useReorder();
  const { data, err, loading, retry } = useFetch<any>(() => api("/me/subscriptions", undefined, token), [token]);
  const subs: any[] = data?.items || data || [];
  const [dates, setDates] = useState<Record<string, string>>({}); const [busy, setBusy] = useState("");
  const save = async (x: any, body: any, msg: string) => { setBusy(String(x.id));
    try { await patch(`/me/subscriptions/${x.id}`, body, token); s.showToast(msg); retry(); }
    catch (e: any) { s.showToast(e.message || "সংরক্ষণ করা যায়নি।"); } finally { setBusy(""); } };
  return <>
    <SectionHead icon="repeat" title="Auto Reorder" sub="শেষ হওয়ার আগেই আবার পৌঁছে যাবে — প্রতিবার পাঠানোর আগে কল করে নিশ্চিত করব"
      right={<Link href="/shop" className={`${DARK} h-11`}><AI n="plus" s={17}/>Start shopping</Link>}/>
    {loading ? <Skel n={2} h={200}/> : err ? <LoadErr err={err} retry={retry}/>
    : subs.length ? <div className="space-y-4">{subs.map((x: any) => {
        const on = (x.status || "active") === "active"; const next = x.next_date || x.next_order_date;
        const dval = dates[x.id] ?? (next ? new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date(String(next).length === 10 ? next + "T12:00:00+06:00" : next)) : "");
        return <article key={x.id} className={`${CARD} p-5 md:p-6 ${on ? "" : "opacity-[.82]"}`}>
          <div className="flex flex-wrap items-center gap-3.5">
            <span className={`w-12 h-12 rounded-[14px] grid place-items-center shrink-0 ${on ? "bg-[#e8f7ef] text-deep" : "bg-slate-100 text-slate-500"}`}><AI n="repeat" s={22}/></span>
            <div className="min-w-0">
              <h3 className="bn font-bold text-deep text-[16.5px] leading-tight">প্রতি {x.interval_months || x.months || 1} মাসে রি-অর্ডার</h3>
              <p className="text-ink/50 text-[12.5px] mt-0.5">{x.order_number ? <>From order <Link href={`/tracking?order=${encodeURIComponent(x.order_number)}`} className="font-bold text-bright hover:text-deep">#{x.order_number}</Link> · </> : ""}
                {next ? <>Next delivery <b className="text-deep">{fmtD(next)}</b></> : "Next date to be confirmed"}</p></div>
            <div className="ml-auto flex items-center gap-3"><Pill s={x.status || "active"}/>
              <Switch on={on} label={on ? "Pause auto reorder" : "Resume auto reorder"}
                onChange={() => save(x, { status: on ? "paused" : "active" }, on ? "অটো রি-অর্ডার বিরত রাখা হয়েছে।" : "অটো রি-অর্ডার আবার চালু হয়েছে।")}/></div>
          </div>
          {!!(x.items || []).length && <div className="grid sm:grid-cols-2 gap-3 mt-5">{x.items.map((i: any, n: number) =>
            <div key={n} className="flex gap-3 items-center bg-[#f7faf7] border border-[#e8efe8] rounded-2xl p-3">
              <img src={i.image || "/images/products/honey-1.jpg"} alt="" className="w-12 h-12 rounded-xl object-cover bg-[#e8f7ef] shrink-0"/>
              <div className="flex-1 min-w-0"><p className="bn font-semibold text-[13px] leading-snug clamp2">{i.title}</p>
                <p className="text-[12px] text-ink/45 bn">{i.weight_bn || i.weight} × {i.qty || 1}</p></div>
              <b className="text-deep text-[13px] shrink-0">{taka(i.line_total ?? (i.price || 0) * (i.qty || 1))}</b></div>)}</div>}
          <div className="flex flex-wrap items-end gap-3 mt-5 pt-5 border-t border-[#e8efe8]">
            <div><label className={LB}>পরের ডেলিভারির তারিখ</label>
              <div className="flex gap-2">
                <input type="date" className={`${IN} !w-[170px] h-11 !py-0`} value={dval}
                  min={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka" }).format(new Date())}
                  onChange={e => setDates({ ...dates, [x.id]: e.target.value })}/>
                <button disabled={busy === String(x.id) || !dval} onClick={() => save(x, { next_date: dval }, "ডেলিভারির তারিখ বদলে গেছে।")}
                  className="bn h-11 px-5 rounded-xl border-[1.5px] border-deep text-deep font-bold text-[13.5px] hover:bg-[#e8f7ef] transition cursor-pointer disabled:opacity-50">তারিখ বদলান</button>
              </div></div>
            <div className="ml-auto flex items-center gap-4">
              {x.total != null && <p className="text-right"><span className="block text-[11px] font-semibold tracking-wide text-ink/40">PER DELIVERY</span>
                <span className="block font-extrabold text-deep text-[17px] leading-tight">{taka(x.total)}</span></p>}
              {x.order_number && <button onClick={() => reorder({ order_number: x.order_number })} className={`${DARK} h-11 bn`}><AI n="cart" s={17}/>এখনই অর্ডার করুন</button>}
            </div>
          </div>
          <p className="bn text-[12.5px] text-ink/50 mt-4 flex items-center gap-2"><AI n="phone" s={14}/>
            {on ? "পাঠানোর আগে আমরা কল করে নিশ্চিত করব — তখন চাইলে বাদও দিতে পারবেন।" : "বিরত আছে — সুইচ চালু করলেই আবার নিয়মিত পৌঁছাতে থাকবে।"}</p>
        </article>; })}</div>
    : <EmptyState icon="repeat" t="কোনো অটো রি-অর্ডার নেই"
        s="চেকআউটে ১, ২ বা ৩ মাসের অটো রি-অর্ডার বেছে নিলে মধু-ঘি শেষ হওয়ার আগেই আবার পৌঁছে যাবে। যেকোনো সময় বন্ধ করা যাবে।"
        cta="Start shopping" href="/shop"/>}
    <HelpCard/>
  </>;
}

/* ---------------- coupons ---------------- */
const couponValue = (c: any) => /percent|percentage|%/.test(String(c.type || "").toLowerCase()) ? `${c.value}%` : taka(c.value);
export function Coupons() {
  const { token } = useAcct(); const s = useStore();
  const { data, err, loading, retry } = useFetch<any>(() => api("/me/coupons", undefined, token), [token]);
  const [tab, setTab] = useState("available"); const [busy, setBusy] = useState("");
  const lists: Record<string, any[]> = { available: data?.available || [], claimed: data?.claimed || [], used: data?.used || [], expired: data?.expired || [] };
  const TABS = [["available", "Available", "ticket"], ["claimed", "Claimed", "checkC"], ["used", "Used", "bag"], ["expired", "Expired", "clock"]];
  const claim = async (c: any) => { setBusy(c.code);
    try { await post(`/me/coupons/${encodeURIComponent(c.code)}/claim`, {}, token);
      s.showToast(`${c.code} ক্লেইম হয়েছে — চেকআউটে নিজে থেকেই প্রয়োগ হবে।`); setTab("claimed"); retry(); }
    catch (e: any) { s.showToast(e.message || "কুপন ক্লেইম করা যায়নি।"); } finally { setBusy(""); } };
  return <>
    <SectionHead icon="ticket" title="My Coupons" sub="কুপন ক্লেইম করে রাখুন — চেকআউটে সেরাটি নিজে থেকেই প্রয়োগ হবে"/>
    <p className="bn flex items-start gap-3 bg-[#e8f7ef] border border-[#cfe8d8] text-deep rounded-2xl px-5 py-4 text-[13.5px] font-medium leading-relaxed mb-6">
      <span className="mt-0.5 shrink-0 text-bright"><AI n="shield" s={19}/></span>
      <span><b>অটো-অ্যাপ্লাই:</b> ক্লেইম করা কুপনের কোড মুখস্থ রাখতে হবে না। লগইন করা থাকলে চেকআউটে আপনার সেরা বৈধ কুপনটি নিজে থেকেই বসে যাবে — চাইলে বদলেও দিতে পারবেন।</span></p>
    <div className="flex gap-1.5 flex-wrap pb-1 mb-5">
      {TABS.map(([k, l, icon]) => { const on = tab === k; return (
        <button key={k} onClick={() => setTab(k)}
          className={`h-10 px-3 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap border transition cursor-pointer shrink-0 ${on ? "bg-deep text-white border-deep" : "bg-white border-[#d9e2da] text-ink/70 hover:border-deep/40"}`}>
          <AI n={icon} s={16}/>{l}
          <span className={`text-[11.5px] font-extrabold px-2 py-0.5 rounded-full ${on ? "bg-white/20" : "bg-[#e8f7ef] text-[#1d6b2a]"}`}>{lists[k].length}</span>
        </button>); })}
    </div>
    {loading ? <Skel n={4} h={150} cols="md:grid-cols-2"/> : err ? <LoadErr err={err} retry={retry}/>
    : lists[tab].length ? <div className="grid md:grid-cols-2 gap-4">{lists[tab].map((c: any) => {
        const dead = tab === "expired" || tab === "used";
        return <article key={c.id ?? c.code} className={`relative bg-white border border-[#e3eae3] rounded-[18px] shadow-[0_2px_14px_#0b3d2e0a] flex overflow-hidden ${dead ? "opacity-75" : ""}`}>
          <div className={`relative w-[108px] shrink-0 grid place-items-center text-center px-2 py-6 ${dead ? "bg-slate-100 text-slate-500" : "bg-deep text-white"}`}>
            <span className="absolute -right-[9px] -top-[9px] w-[18px] h-[18px] rounded-full bg-[#f7faf7]"/>
            <span className="absolute -right-[9px] -bottom-[9px] w-[18px] h-[18px] rounded-full bg-[#f7faf7]"/>
            <div><p className={`font-extrabold leading-none ${couponValue(c).length > 5 ? "text-[20px]" : "text-[26px]"} ${dead ? "" : "text-mustard"}`}>{couponValue(c)}</p>
              <p className="text-[10px] font-extrabold tracking-[.16em] mt-1.5 opacity-80">OFF</p></div>
          </div>
          <div className="flex-1 min-w-0 p-5 border-l-2 border-dashed border-[#d9e2da] flex flex-col">
            <div className="flex items-center gap-2">
              <p className="font-extrabold text-deep text-[16px] tracking-wide truncate">{c.code}</p>
              <button aria-label={`Copy ${c.code}`} onClick={() => { navigator.clipboard?.writeText(c.code).catch(() => {}); s.showToast(`${c.code} কপি হয়েছে।`); }}
                className="text-ink/35 hover:text-deep cursor-pointer shrink-0"><AI n="copy" s={15}/></button>
              {tab === "claimed" && <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-extrabold bg-[#DCFCE7] text-[#15803D] px-2.5 py-1 rounded-full shrink-0"><AI n="check" s={12}/>CLAIMED</span>}
              {tab === "used" && <span className="ml-auto text-[11px] font-extrabold bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full shrink-0">USED</span>}
              {tab === "expired" && <span className="ml-auto text-[11px] font-extrabold bg-red-50 text-order px-2.5 py-1 rounded-full shrink-0">EXPIRED</span>}
            </div>
            {c.description && <p className="bn text-[13px] text-ink/65 leading-relaxed mt-1.5 clamp2">{c.description}</p>}
            <div className="text-[12px] text-ink/50 mt-2.5 space-y-1">
              {!!c.min_subtotal && <p className="bn">সর্বনিম্ন অর্ডার <b className="text-deep">{taka(c.min_subtotal)}</b></p>}
              {c.expires_at && <p className="flex items-center gap-1.5"><AI n="cal" s={13}/>{tab === "expired" ? "Expired" : "Valid till"} {fmtD(c.expires_at)}</p>}
              {tab === "used" && c.used_at && <p>Used {fmtDT(c.used_at)}</p>}
              {tab === "claimed" && c.claimed_at && <p>Claimed {fmtD(c.claimed_at)}</p>}
            </div>
            <div className="mt-auto pt-4">
              {tab === "available" && <button disabled={busy === c.code} onClick={() => claim(c)} className={`${DARK} w-full h-11 bn`}>
                <AI n="ticket" s={17}/>{busy === c.code ? "ক্লেইম হচ্ছে…" : "ক্লেইম করুন"}</button>}
              {tab === "claimed" && <Link href="/shop" className="bn w-full h-11 rounded-xl border-[1.5px] border-bright/60 text-[#1d6b2a] font-bold text-[13.5px] inline-flex items-center justify-center gap-2 hover:bg-[#e8f7ef] transition">
                <AI n="cart" s={17}/>চেকআউটে অটো-অ্যাপ্লাই হবে</Link>}
            </div>
          </div></article>; })}</div>
    : <EmptyState icon="ticket"
        t={tab === "available" ? "এখন কোনো কুপন নেই" : tab === "claimed" ? "কোনো কুপন ক্লেইম করা নেই" : tab === "used" ? "ব্যবহৃত কুপন নেই" : "মেয়াদ শেষ কুপন নেই"}
        s={tab === "claimed" ? "Available ট্যাব থেকে কুপন ক্লেইম করুন — চেকআউটে নিজে থেকেই প্রয়োগ হবে।" : "নতুন অফার এলেই এখানে দেখা যাবে।"}
        cta="কেনাকাটা করুন" href="/shop"/>}
    <HelpCard/>
  </>;
}

/* ---------------- hakim ---------------- */
export function Hakim() {
  const { token } = useAcct(); const [q, setQ] = useState("");
  const { data, err, loading, retry } = useFetch<any>(() => api("/me/hakim", undefined, token), [token]);
  const all: any[] = data?.items || data || [];
  const list = all.filter(x => !q.trim() || [x.condition, x.problem, x.status, x.preferred_time].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  const pretty = (v: string) => String(v || "Hakim consultation").replace(/[-_]/g, " ").replace(/\b\w/g, c => c.toUpperCase());
  return <>
    <SectionHead icon="hakim" title="Hakim Consultation" sub="অভিজ্ঞ হাকিমের ফ্রি ইউনানি পরামর্শ — আপনার বুকিংগুলো এখানে"
      right={<Link href="/hakim-consultation" className={`${DARK} h-11 bn`}><AI n="cal" s={17}/>পরামর্শ বুক করুন</Link>}/>
    {all.length > 0 && <div className="relative max-w-[360px] mb-5">
      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/40"><AI n="search" s={18}/></span>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search consultations…"
        className={`${IN} !pl-11 !rounded-full h-11 !py-0 shadow-[0_2px_10px_#0b3d2e08]`}/></div>}
    {loading ? <Skel n={2} h={160}/> : err ? <LoadErr err={err} retry={retry}/>
    : list.length ? <div className="space-y-4">{list.map((x: any) =>
        <article key={x.id} className={`${CARD} p-5 md:p-6`}>
          <div className="flex flex-wrap items-center gap-3.5">
            <span className="w-12 h-12 rounded-[14px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0"><AI n="hakim" s={23}/></span>
            <div className="min-w-0">
              <h3 className="font-bold text-deep text-[16.5px] leading-tight bn">{pretty(x.condition)}</h3>
              <p className="text-ink/50 text-[12.5px] mt-0.5">Booked {fmtDT(x.created_at)} · {rel(x.created_at)}</p></div>
            <span className="ml-auto"><Pill s={x.status || "pending"}/></span></div>
          {x.problem && <p className="bn text-[13.5px] text-ink/70 leading-relaxed bg-[#f7faf7] border border-[#e8efe8] rounded-2xl px-4 py-3.5 mt-4">{x.problem}</p>}
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-[13px] text-ink/65">
            {x.preferred_time && <span className="bn inline-flex items-center gap-2"><span className="text-bright"><AI n="clock" s={15}/></span>পছন্দের সময়: <b className="text-deep">{x.preferred_time}</b></span>}
            {x.name && <span className="bn inline-flex items-center gap-2"><span className="text-bright"><AI n="user" s={15}/></span>{x.name}{x.age ? ` · বয়স ${x.age}` : ""}</span>}
            {x.phone && <span className="inline-flex items-center gap-2"><span className="text-bright"><AI n="phone" s={15}/></span>{x.phone}</span>}
          </div>
          <div className="flex flex-wrap gap-3 mt-5">
            <a href={PHONE_LINK} className="bn h-11 px-5 rounded-xl border-[1.5px] border-deep text-deep font-bold text-[13.5px] inline-flex items-center gap-2 hover:bg-[#e8f7ef] transition"><AI n="phone" s={16}/>কল করুন</a>
            <Link href="/hakim-consultation" className={`${DARK} h-11 bn !text-[13.5px]`}><AI n="cal" s={16}/>আরেকটি বুক করুন</Link>
          </div></article>)}</div>
    : q.trim() ? <EmptyState icon="search" t="কিছু পাওয়া যায়নি" s="অন্য শব্দ দিয়ে খুঁজে দেখুন।"/>
    : <EmptyState icon="hakim" t="এখনো কোনো পরামর্শ বুক করেননি"
        s="হজম, ঘুম, শক্তি বা ওজন — অভিজ্ঞ হাকিম ফোনেই ফ্রি পরামর্শ দেবেন, আপনার সমস্যা শুনে সঠিক প্রাকৃতিক সমাধান সাজেস্ট করবেন।"
        cta="ফ্রি পরামর্শ বুক করুন" href="/hakim-consultation"/>}
    <HelpCard/>
  </>;
}

/* ---------------- reviews ---------------- */
export function Reviews() {
  const { token } = useAcct();
  const { data, err, loading, retry } = useFetch<any>(() => api("/me/reviews", undefined, token), [token]);
  const list: any[] = data?.items || data || [];
  return <>
    <SectionHead icon="star" title="My Reviews" sub="আপনার দেওয়া মতামত — অন্য ক্রেতাদের সিদ্ধান্ত নিতে সাহায্য করে"
      right={list.length > 0 ? <span className="inline-flex items-center gap-2 h-11 bg-[#e8f7ef] text-deep text-[13px] font-bold px-4 rounded-full">
        <Stars n={list.reduce((a, r) => a + (r.rating || 0), 0) / list.length} s={14}/>
        {(list.reduce((a, r) => a + (r.rating || 0), 0) / list.length).toFixed(1)} · {list.length} reviews</span> : undefined}/>
    {loading ? <Skel n={4} h={170} cols="md:grid-cols-2"/> : err ? <LoadErr err={err} retry={retry}/>
    : list.length ? <div className="grid md:grid-cols-2 gap-4">{list.map((r: any) =>
        <article key={r.id} className={`${CARD} p-5 flex flex-col`}>
          <div className="flex gap-3.5 items-center">
            <img src={r.image || "/images/products/honey-1.jpg"} alt="" className="w-14 h-14 rounded-xl object-cover bg-[#e8f7ef] shrink-0"/>
            <div className="min-w-0">
              {r.product_slug
                ? <Link href={`/product/${r.product_slug}`} className="bn font-semibold text-[13.5px] leading-snug clamp2 hover:text-bright">{r.title_product || r.product_title || "Prakriti product"}</Link>
                : <p className="bn font-semibold text-[13.5px] leading-snug clamp2">{r.title_product || r.product_title || "Prakriti product"}</p>}
              <div className="mt-1"><Stars n={r.rating}/></div></div></div>
          {r.title && <h3 className="bn font-bold text-deep text-[15px] mt-4 leading-snug">{r.title}</h3>}
          {r.body && <p className="bn text-[13.5px] text-ink/65 leading-relaxed mt-1.5">{r.body}</p>}
          <p className="text-[12px] text-ink/45 mt-auto pt-4 flex flex-wrap gap-x-2">
            {r.order_number && <Link href={`/tracking?order=${encodeURIComponent(r.order_number)}`} className="font-bold text-bright hover:text-deep">Order #{r.order_number}</Link>}
            <span>· {fmtDT(r.created_at)}</span></p>
        </article>)}</div>
    : <EmptyState icon="star" t="এখনো কোনো রিভিউ দেননি"
        s="ডেলিভারি পাওয়া অর্ডার থেকে রিভিউ দিন — আপনার অভিজ্ঞতাই অন্যদের খাঁটি পণ্য বেছে নিতে সাহায্য করবে।"
        cta="আমার অর্ডার দেখুন" href="/my-orders?status=delivered"/>}
    <HelpCard/>
  </>;
}

/* ---------------- profile + addresses ---------------- */
const DISTRICTS = ["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Barishal", "Sylhet", "Rangpur", "Mymensingh", "Gazipur",
  "Narayanganj", "Cumilla", "Bogura", "Jashore", "Tangail", "Dinajpur", "Kushtia", "Faridpur", "Noakhali", "Pabna", "Other"];
const addrLine = (a: any) => [a.address, a.upazila, a.district].filter(Boolean).join(", ");

function AddressDialog({ a, me, onClose, onDone }: any) {
  const { token } = useAcct(); const s = useStore();
  const [f, setF] = useState({ label: a?.label || "Home", name: a?.name || me.name || "", phone: a?.phone || me.phone || "",
    address: a?.address || "", district: a?.district || "Dhaka", upazila: a?.upazila || "", is_default: !!a?.is_default });
  const [err, setErr] = useState(""); const [busy, setBusy] = useState(false);
  const set = (k: string, v: any) => setF({ ...f, [k]: v });
  return <Modal onClose={onClose} w={540}>
    <ModalHead icon="pin" t={a ? "ঠিকানা সম্পাদনা করুন" : "নতুন ঠিকানা যোগ করুন"} s="ডেলিভারির জন্য সংরক্ষিত ঠিকানা" onClose={onClose}/>
    <form className="space-y-4" onSubmit={async e => { e.preventDefault();
      if (!f.name.trim() || !f.address.trim()) return setErr("নাম আর সম্পূর্ণ ঠিকানা লিখুন।");
      if (!/^01[3-9]\d{8}$/.test(f.phone.replace(/[\s-]/g, "").replace(/^\+?880/, "0"))) return setErr("সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন।");
      setBusy(true); setErr("");
      try { a ? await patch(`/me/addresses/${a.id}`, f, token) : await post("/me/addresses", f, token);
        s.showToast(a ? "ঠিকানা হালনাগাদ হয়েছে।" : "ঠিকানা সংরক্ষিত হয়েছে।"); onDone(); onClose(); }
      catch (x: any) { setErr(x.message || "সংরক্ষণ করা যায়নি।"); } finally { setBusy(false); } }}>
      <div><label className={LB}>লেবেল</label>
        <div className="flex flex-wrap gap-2">{[["Home", "home", "বাসা"], ["Office", "cube", "অফিস"], ["Other", "pin", "অন্যান্য"]].map(([v, icon, l]) =>
          <button type="button" key={v} onClick={() => set("label", v)}
            className={`bn h-10 px-4 rounded-full border-[1.5px] text-[13.5px] font-semibold inline-flex items-center gap-2 transition cursor-pointer ${f.label === v ? "bg-deep text-white border-deep" : "border-[#d9e2da] text-ink/70 hover:border-deep/40 bg-white"}`}>
            <AI n={icon} s={15}/>{l} · {v}</button>)}
          {!["Home", "Office", "Other"].includes(f.label) && <span className="bn h-10 px-4 rounded-full bg-[#e8f7ef] text-deep text-[13.5px] font-semibold inline-flex items-center">{f.label}</span>}
        </div></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={LB}>সম্পূর্ণ নাম *</label><input className={`${IN} bn`} value={f.name} onChange={e => set("name", e.target.value)} placeholder="যিনি পণ্য গ্রহণ করবেন"/></div>
        <div><label className={LB}>মোবাইল নম্বর *</label><input className={IN} inputMode="tel" value={f.phone} onChange={e => set("phone", e.target.value)} placeholder="01XXXXXXXXX"/></div>
      </div>
      <div><label className={LB}>সম্পূর্ণ ঠিকানা *</label>
        <textarea rows={2} className={`${IN} bn resize-none`} value={f.address} onChange={e => set("address", e.target.value)}
          placeholder="বাসা / ফ্ল্যাট, রোড, এলাকা — ডেলিভারি ম্যান যেন সহজে খুঁজে পান"/></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className={LB}>জেলা · District</label>
          <select className={IN} value={f.district} onChange={e => set("district", e.target.value)}>
            {[...new Set([f.district, ...DISTRICTS])].filter(Boolean).map(d => <option key={d} value={d}>{d}</option>)}</select></div>
        <div><label className={LB}>উপজেলা / থানা</label>
          <input className={`${IN} bn`} value={f.upazila} onChange={e => set("upazila", e.target.value)} placeholder="e.g. Mirpur"/></div>
      </div>
      <label className="flex items-center gap-3 bg-[#f7faf7] border border-[#e8efe8] rounded-2xl px-4 py-3.5 cursor-pointer">
        <input type="checkbox" checked={f.is_default} onChange={e => set("is_default", e.target.checked)} className="accent-[#0B3D2E] w-[18px] h-[18px]"/>
        <span className="bn text-[13.5px]"><b className="text-deep">ডিফল্ট ঠিকানা হিসেবে রাখুন</b>
          <span className="block text-ink/55 text-[12.5px]">পরের অর্ডারে এই ঠিকানাটিই আগে আসবে।</span></span></label>
      {err && <p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3">{err}</p>}
      <div className="flex gap-3 pt-1">
        <button type="button" onClick={onClose} className="bn h-12 px-6 rounded-xl border-[1.5px] border-[#d9e2da] font-bold text-ink/70 text-[14px] hover:bg-[#f7faf7] cursor-pointer">বাতিল</button>
        <button disabled={busy} className={`${DARK} flex-1 h-12 bn !text-[15px]`}>{busy ? "সংরক্ষণ হচ্ছে…" : a ? "পরিবর্তন সংরক্ষণ করুন" : "ঠিকানা সংরক্ষণ করুন"}</button>
      </div></form></Modal>;
}

export function Profile() {
  const { me, token, reloadMe } = useAcct(); const s = useStore();
  const { data, err, loading, retry } = useFetch<any>(() => api("/me/addresses", undefined, token), [token]);
  const addrs: any[] = data?.items || data || [];
  const [edit, setEdit] = useState(false); const [addr, setAddr] = useState<any>(undefined);
  const [del, setDel] = useState<any>(null); const [busy, setBusy] = useState(false);
  const [f, setF] = useState({ name: me.name || "", email: me.email || "" }); const [fErr, setFErr] = useState("");
  useEffect(() => { setF({ name: me.name || "", email: me.email || "" }); }, [me.name, me.email]);
  const def = addrs.find(a => a.is_default) || addrs[0];
  const initial = (me.name || me.phone || "P").trim().charAt(0).toUpperCase();
  const act = async (fn: () => Promise<any>, msg: string) => { setBusy(true);
    try { await fn(); s.showToast(msg); retry(); } catch (e: any) { s.showToast(e.message || "করা যায়নি।"); } finally { setBusy(false); } };
  const tile = (icon: string, l: string, v: React.ReactNode, full = false) =>
    <div className={`flex gap-3.5 bg-[#f7faf7] border border-[#e8efe8] rounded-2xl p-4 ${full ? "sm:col-span-2" : ""}`}>
      <span className="w-10 h-10 rounded-[12px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0"><AI n={icon} s={18}/></span>
      <div className="min-w-0"><p className="text-[11px] font-extrabold tracking-[.1em] text-ink/40">{l.toUpperCase()}</p>
        <p className="bn font-semibold text-deep text-[14.5px] mt-1 leading-relaxed break-words">{v || <span className="text-ink/40 font-medium">—</span>}</p></div></div>;
  return <>
    <section className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-[#e8f7ef] via-[#dff3e6] to-[#cdeed8] border border-[#cfe8d8] px-6 md:px-8 py-7">
      <span className="absolute -right-8 -top-12 w-44 h-44 rounded-full bg-white/40"/>
      <span className="absolute right-6 bottom-2 text-deep/10 hidden md:block"><AI n="pin" s={80}/></span>
      <div className="relative">
        <p className="text-[10.5px] font-extrabold tracking-[.2em] text-[#1d6b2a]">MY PROFILE</p>
        <h1 className="text-[26px] md:text-[29px] font-bold text-deep leading-tight mt-1.5">Profile &amp; delivery addresses</h1>
        <p className="bn text-deep/65 text-[13.5px] mt-1">ঠিকানা সংরক্ষণ করে রাখলে পরের অর্ডার হবে আরও দ্রুত, ভুল ছাড়াই।</p>
      </div></section>

    <section className={`${CARD} !rounded-[20px] p-5 md:p-7 mt-6`}>
      <div className="flex flex-wrap items-center gap-4">
        <span className="w-16 h-16 rounded-full bg-deep text-mustard grid place-items-center font-extrabold text-[26px] bn shrink-0 ring-4 ring-[#e8f7ef]">{initial}</span>
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h2 className="bn font-bold text-deep text-[20px] leading-tight">{me.name || "আপনার নাম যোগ করুন"}</h2>
            <span className="inline-flex items-center gap-1.5 text-[11.5px] font-extrabold bg-[#DCFCE7] text-[#15803D] px-3 py-1 rounded-full"><AI n="shield" s={13}/>Verified</span></div>
          <p className="text-ink/55 text-[13.5px] mt-1">{me.phone}{me.email ? ` · ${me.email}` : ""}</p></div>
        <button onClick={() => setEdit(true)} className={`${DARK} ml-auto h-11 shrink-0`}><AI n="edit" s={16}/>Edit profile</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-3.5 mt-6">
        {tile("user", "Full name", me.name)}
        {tile("phone", "Phone", <>{me.phone} <span className="text-[11px] font-extrabold bg-[#DCFCE7] text-[#15803D] px-2 py-0.5 rounded-full ml-1">OTP VERIFIED</span></>)}
        {tile("mail", "Email", me.email || <button onClick={() => setEdit(true)} className="text-bright font-bold underline cursor-pointer">ইমেইল যোগ করুন</button>)}
        {tile("cal", "Member since", fmtD(me.member_since || me.created_at))}
        {tile("pin", "Default address", def ? <>{def.name} · {def.phone}<span className="block text-ink/60 font-medium text-[13px]">{addrLine(def)}</span></>
          : me.address || <button onClick={() => setAddr(null)} className="text-bright font-bold underline cursor-pointer">ঠিকানা যোগ করুন</button>, true)}
      </div>
    </section>

    <section className="mt-9">
      <div className="flex items-center gap-3 mb-4">
        <h2 className="font-bold text-deep text-[20px]">Saved Addresses</h2>
        <span className="bg-[#e8f7ef] text-[#1d6b2a] text-[12px] font-extrabold px-2.5 py-1 rounded-full">{addrs.length}</span>
        <button onClick={() => setAddr(null)} className={`${DARK} ml-auto h-11 bn`}><AI n="plus" s={17}/>ঠিকানা যোগ করুন</button>
      </div>
      {loading ? <Skel n={2} h={170} cols="md:grid-cols-2"/> : err ? <LoadErr err={err} retry={retry}/>
      : addrs.length ? <div className="grid md:grid-cols-2 gap-4">{addrs.map((a: any) =>
          <article key={a.id} className={`${CARD} p-5 flex flex-col ${a.is_default ? "!border-bright/50 ring-1 ring-bright/30" : ""}`}>
            <div className="flex items-center gap-2.5">
              <span className="w-10 h-10 rounded-[12px] bg-[#e8f7ef] text-deep grid place-items-center shrink-0">
                <AI n={/office/i.test(a.label || "") ? "cube" : /home/i.test(a.label || "") ? "home" : "pin"} s={18}/></span>
              <p className="font-bold text-deep text-[15px] bn truncate">{a.label || "Address"}</p>
              {a.is_default && <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-extrabold bg-deep text-mustard px-2.5 py-1 rounded-full shrink-0"><AI n="check" s={12}/>DEFAULT</span>}
            </div>
            <p className="bn font-semibold text-ink/85 text-[14px] mt-4">{a.name} <span className="text-ink/45 font-medium">· {a.phone}</span></p>
            <p className="bn text-[13.5px] text-ink/65 leading-relaxed mt-1">{a.address}</p>
            <p className="text-[12.5px] text-ink/50 mt-1.5 flex items-center gap-1.5"><AI n="pin" s={13}/>{[a.upazila, a.district].filter(Boolean).join(", ") || "—"}</p>
            <div className="flex flex-wrap gap-2 mt-auto pt-5">
              <button onClick={() => setAddr(a)} className="bn h-10 px-4 rounded-xl border-[1.5px] border-deep/25 text-deep font-bold text-[13px] inline-flex items-center gap-1.5 hover:bg-[#e8f7ef] transition cursor-pointer"><AI n="edit" s={15}/>সম্পাদনা</button>
              {!a.is_default && <button disabled={busy} onClick={() => act(() => post(`/me/addresses/${a.id}/default`, {}, token), "ডিফল্ট ঠিকানা বদলে গেছে।")}
                className="bn h-10 px-4 rounded-xl border-[1.5px] border-bright/50 text-[#1d6b2a] font-bold text-[13px] inline-flex items-center gap-1.5 hover:bg-[#e8f7ef] transition cursor-pointer disabled:opacity-50"><AI n="checkC" s={15}/>ডিফল্ট করুন</button>}
              <button onClick={() => setDel(a)} aria-label="Delete address"
                className="ml-auto w-10 h-10 rounded-xl bg-red-50 text-order grid place-items-center hover:bg-red-100 transition cursor-pointer"><AI n="trash" s={16}/></button>
            </div></article>)}</div>
      : <EmptyState icon="pin" t="কোনো ঠিকানা সংরক্ষিত নেই"
          s="বাসা আর অফিসের ঠিকানা যোগ করে রাখুন — অর্ডারের সময় আর টাইপ করতে হবে না।"
          action={<button onClick={() => setAddr(null)} className={`${DARK} h-12 px-7 bn`}><AI n="plus" s={17}/>প্রথম ঠিকানা যোগ করুন</button>}/>}
    </section>
    <HelpCard/>

    {edit && <Modal onClose={() => setEdit(false)} w={480}>
      <ModalHead icon="user" t="প্রোফাইল সম্পাদনা করুন" s="মোবাইল নম্বর OTP দিয়ে যাচাই করা, তাই বদলানো যায় না" onClose={() => setEdit(false)}/>
      <form className="space-y-4" onSubmit={async e => { e.preventDefault(); setBusy(true); setFErr("");
        try { await patch("/me", { name: f.name.trim(), email: f.email.trim() || null }, token);
          s.showToast("প্রোফাইল সংরক্ষিত হয়েছে।"); reloadMe(); setEdit(false); }
        catch (x: any) { setFErr(x.message || "সংরক্ষণ করা যায়নি।"); } finally { setBusy(false); } }}>
        <div><label className={LB}>সম্পূর্ণ নাম</label><input autoFocus className={`${IN} bn`} value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="আপনার নাম"/></div>
        <div><label className={LB}>ইমেইল</label><input type="email" className={IN} value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="you@example.com"/></div>
        <div><label className={LB}>মোবাইল নম্বর</label>
          <div className="relative"><input disabled className={`${IN} !pr-32 font-semibold`} value={me.phone || ""}/>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 text-[11px] font-extrabold bg-[#DCFCE7] text-[#15803D] px-2.5 py-1 rounded-full"><AI n="shield" s={12}/>VERIFIED</span></div>
          <p className="bn text-[12px] text-ink/45 mt-1.5">নম্বর বদলাতে হলে নতুন নম্বর দিয়ে লগইন করুন, অথবা আমাদের কল করুন।</p></div>
        {fErr && <p className="bn bg-red-50 text-order text-sm font-semibold rounded-xl px-4 py-3">{fErr}</p>}
        <div className="flex gap-3 pt-1">
          <button type="button" onClick={() => setEdit(false)} className="bn h-12 px-6 rounded-xl border-[1.5px] border-[#d9e2da] font-bold text-ink/70 text-[14px] hover:bg-[#f7faf7] cursor-pointer">বাতিল</button>
          <button disabled={busy} className={`${DARK} flex-1 h-12 bn !text-[15px]`}>{busy ? "সংরক্ষণ হচ্ছে…" : "সংরক্ষণ করুন"}</button>
        </div></form></Modal>}

    {addr !== undefined && <AddressDialog a={addr} me={me} onClose={() => setAddr(undefined)} onDone={retry}/>}
    {del && <Modal onClose={() => setDel(null)} w={420}>
      <div className="text-center py-2">
        <span className="w-16 h-16 rounded-full bg-red-50 text-order grid place-items-center mx-auto"><AI n="trash" s={27}/></span>
        <h3 className="bn font-bold text-deep text-[18px] mt-5">ঠিকানাটি মুছে ফেলবেন?</h3>
        <p className="bn text-ink/55 text-[13.5px] mt-1.5 leading-relaxed"><b className="text-deep">{del.label}</b> — {addrLine(del)}<br/>আগের অর্ডারগুলোতে কোনো প্রভাব পড়বে না।</p>
        <div className="flex gap-3 mt-7">
          <button onClick={() => setDel(null)} className="bn flex-1 h-12 rounded-xl border-[1.5px] border-[#d9e2da] font-bold text-ink/70 cursor-pointer">রেখে দিন</button>
          <button disabled={busy} onClick={async () => { await act(() => api(`/me/addresses/${del.id}`, { method: "DELETE" }, token), "ঠিকানা মুছে ফেলা হয়েছে।"); setDel(null); }}
            className="bn flex-1 h-12 rounded-xl bg-order text-white font-bold cursor-pointer disabled:opacity-50">মুছে ফেলুন</button>
        </div></div></Modal>}
  </>;
}
