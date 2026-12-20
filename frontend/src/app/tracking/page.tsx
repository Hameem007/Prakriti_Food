"use client";
import { Suspense } from "react"; import { useSearchParams } from "next/navigation"; import { Tracking } from "@/components/account";
function I(){const q=useSearchParams();return <Tracking initial={q.get("order")||""}/>}
export default function P(){return <Suspense><I/></Suspense>}
