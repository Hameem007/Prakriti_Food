"use client";
import { Doc, DOCS } from "@/components/static";
export default function P(){const d=DOCS["terms-and-conditions"];return <Doc title={d.t} bn={d.bn}>{d.body}</Doc>}
