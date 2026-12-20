import { Listing } from "@/components/listing";
import { CATS } from "@/lib/api";
export default async function P({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params; const c=CATS.find(x=>x.slug===slug);
 return <Listing category={slug} title={c?.name||slug.replace(/-/g," ")} bn={c?.bn}/>}
