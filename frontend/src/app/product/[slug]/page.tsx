import { PDP } from "@/components/pdp";
export default async function P({params}:{params:Promise<{slug:string}>}){const {slug}=await params;return <PDP slug={slug}/>}
