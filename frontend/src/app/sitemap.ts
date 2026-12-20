export default async function sitemap(){
 const base=process.env.NEXT_PUBLIC_SITE_URL||"http://localhost:3002";
 const stat=["","/shop","/blog","/hakim-consultation","/about-us","/contact-us","/faq","/how-to-order"];
 let dyn:string[]=[];
 try{const api=process.env.NEXT_PUBLIC_API_URL||"http://localhost:8002/api";
  const [p,c]=await Promise.all([fetch(`${api}/products?per_page=200`,{next:{revalidate:3600}}).then(r=>r.json()).catch(()=>({items:[]})),
   fetch(`${api}/categories`,{next:{revalidate:3600}}).then(r=>r.json()).catch(()=>[])]);
  dyn=[...(p.items||[]).map((x:any)=>`/product/${x.slug}`),...(Array.isArray(c)?c:[]).map((x:any)=>`/category/${x.slug}`)];}catch{}
 return [...stat,...dyn].map(u=>({url:base+u,lastModified:new Date()}));}
