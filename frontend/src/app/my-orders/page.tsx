"use client";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AccountShell, Orders } from "@/components/account";
function I(){const q=useSearchParams();return <AccountShell><Orders initialStatus={q.get("status")||"all"}/></AccountShell>}
export default function P(){return <Suspense><I/></Suspense>}
