import { chromium } from "@playwright/test"
const routes=["/admin","/admin/leitoras","/admin/arquivo","/admin/arquivo/home","/admin/arquivo/imagens","/admin/arquivo/configuracoes","/admin/arquivo/cadastros","/admin/arquivo/conversas","/admin/texto/novo","/admin/texto/contos/amara","/admin/leitoras/contos/amara"]
const jarg=/\b(slug|bucket|RLS|revalidate|token|site_content|supabase|webhook|cron|API|JSON|markdown|frontmatter|hash|SQL|endpoint|CSP|IndexedDB|pgTAP)\b/i
const b=await chromium.launch()
for(const w of [390,1440]){
 const p=await (await b.newContext({viewport:{width:w,height:844}})).newPage()
 for(const r of routes){
  const res=await p.goto("http://localhost:3200"+r,{waitUntil:"networkidle"}).catch(e=>null)
  const d=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,nav:[...document.querySelectorAll('header nav a')].map(a=>a.textContent.trim()),h1:document.querySelector('h1')?.textContent,txt:document.body.innerText}))
  const m=d.txt.match(new RegExp(jarg.source,"gi"))
  console.log(w,r,res?.status(),"sw",d.sw,d.cw,"nav",d.nav.length,"h1",d.h1,"jarg",m&&[...new Set(m)].join(","), "len",d.txt.length)
 }
}
await b.close()
