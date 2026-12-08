/* R8 · revisão rodada 4 · a11y_responsivo · foco encoberto (WCAG 2.4.11): interseção do card focado com elementos fixos (barra Aa/Sumário, cabeçalho). */
const path=require("path"),fs=require("fs")
const VIEWER=path.resolve(__dirname,"../../../../koru-viewer")
const {chromium}=require(path.join(VIEWER,"node_modules/playwright"))
;(async()=>{
 const b=await chromium.launch(); const out={data:new Date().toISOString(),rodada:4,casos:[]}
 for(const [w,h] of [[390,844],[1440,900]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},locale:"pt-BR"}); const page=await ctx.newPage()
  await page.goto("http://localhost:3210/mundo",{waitUntil:"domcontentloaded",timeout:90000}); await page.waitForLoadState("load",{timeout:20000}).catch(()=>null); await page.waitForTimeout(1500)
  for(let i=0;i<45;i++){
   await page.keyboard.press("Tab"); await page.waitForTimeout(350)
   const r=await page.evaluate(()=>{const a=document.activeElement;if(!a.closest("main"))return {fora:true,tag:a.tagName};const alvo=a.closest("li")||a;const r=alvo.getBoundingClientRect();
    const fixos=[...document.querySelectorAll("body *")].filter(e=>{const p=getComputedStyle(e).position;return (p==="fixed"||p==="sticky")&&!e.contains(a)&&!e.closest("nextjs-portal")&&e.tagName!=="NEXTJS-PORTAL"}).map(e=>({el:e,b:e.getBoundingClientRect()})).filter(x=>x.b.width>0&&x.b.height>0&&getComputedStyle(x.el).visibility!=="hidden"&&+getComputedStyle(x.el).opacity>0)
    const cob=fixos.map(x=>{const ix=Math.max(0,Math.min(r.right,x.b.right)-Math.max(r.left,x.b.left)),iy=Math.max(0,Math.min(r.bottom,x.b.bottom)-Math.max(r.top,x.b.top));return {el:x.el.tagName+"."+String(x.el.className).slice(0,50),area:ix*iy}}).filter(c=>c.area>0)
    const area=r.width*r.height;const tot=cob.reduce((s,c)=>s+c.area,0)
    return {tag:a.tagName,txt:(a.textContent||a.getAttribute("aria-label")||a.placeholder||"").trim().slice(0,30),pctCoberto:+(100*tot/area).toFixed(1),cob}})
   if(r.fora&&out.casos.some(c=>c.w===w))break
   if(!r.fora)out.casos.push({w,...r})
  }
  await ctx.close()
 }
 out.encobertos=out.casos.filter(c=>c.pctCoberto>0)
 out.totalmenteEncobertos=out.casos.filter(c=>c.pctCoberto>=99)
 fs.writeFileSync(path.join(__dirname,"M8-A11Y-02","foco-encoberto.json"),JSON.stringify(out,null,2))
 console.log(out.casos.length,JSON.stringify(out.encobertos))
 await b.close()
})()
