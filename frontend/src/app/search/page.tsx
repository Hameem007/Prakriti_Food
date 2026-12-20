"use client";
import { Suspense } from "react"; import { useSearchParams } from "next/navigation"; import { SearchPage } from "@/components/pages3";
function I(){const q=useSearchParams();return <SearchPage q={q.get("search")||q.get("q")||""}/>}
export default function P(){return <Suspense><I/></Suspense>}
