import { chromium } from 'playwright';
const b=await chromium.launch();
for (const w of [390,1440]) for (const u of process.argv.slice(2)) {
 const ctx=await b.newContext({viewport:{width:w,height:w===390?844:900}});
 const p=await ctx.newPage();
 await p.addInitScript(()=>{window.__cls=[];new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls.push({v:e.value,s:e.sources?.map(s=>{const n=s.node;return n?(n.nodeName+'.'+String(n.className||'').slice(0,40)+'#'+(n.getAttribute?.('data-slot')||'')):'?'})})}).observe({type:'layout-shift',buffered:true})});
 await p.goto('http://localhost:3200'+u,{waitUntil:'load',timeout:180000}); await p.waitForTimeout(3000);
 const c=await p.evaluate(()=>window.__cls);
 console.log(w,u,'CLS='+c.reduce((a,x)=>a+x.v,0).toFixed(4), JSON.stringify(c.slice(0,4)));
 await ctx.close();
}
await b.close();
