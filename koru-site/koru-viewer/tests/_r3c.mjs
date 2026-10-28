import { chromium } from 'playwright';
const b=await chromium.launch();
for (const w of [390,1440]){
 const ctx=await b.newContext({viewport:{width:w,height:w==390?844:900}});
 const p=await ctx.newPage();
 for(const r of ["/","/livro/01","/contos/amara","/galeria","/mundo","/admin"]){
  await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle'});
  const trig=await p.evaluate(()=>[...document.querySelectorAll('[aria-expanded],[aria-haspopup],[aria-controls]')].filter(e=>e.getBoundingClientRect().width>0).map(e=>({t:e.tagName,l:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,25),exp:e.getAttribute('aria-expanded'),ctl:e.getAttribute('aria-controls'),hp:e.getAttribute('aria-haspopup')})));
  console.log(w,r,JSON.stringify(trig));
 }
 await ctx.close();}
await b.close();
