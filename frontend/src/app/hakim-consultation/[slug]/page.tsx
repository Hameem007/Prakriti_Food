import { HakimForm } from "@/components/pages2";
export default async function P({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <HakimForm slug={slug}/>}
