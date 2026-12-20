import { Admin } from "@/components/admin";
export default async function P({params}:{params:Promise<{section:string}>}){const {section}=await params;return <Admin section={section}/>}
