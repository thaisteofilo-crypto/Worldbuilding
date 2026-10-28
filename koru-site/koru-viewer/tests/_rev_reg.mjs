import { chromium } from "@playwright/test"
const R=["/","/mundo","/galeria","/livro/capitulo-01","/livro/epilogo","/contos/amara","/contos/temiku","/biblia/parte-03","/personagens/temiku","/personagens/oruku","/perguntas-ao-mundo"]
const b=await chromium.launch()
for(const w of [390,1440]){
 const p=await (await b.newContext({viewport:{width:w,height:w==390?844:900}})).newPage()
 for(const r of R){
  const res=await p.goto("http://localhost:3200"+r,{waitUntil:"networkidle",timeout:90000}).catch(e=>null)
  await p.waitForTimeout(400)
  const d=await p.evaluate(()=>{
   const vh=innerHeight
   const foc=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e=>e.offsetParent!==null||getComputedStyle(e).position==='fixed')
   let op=0;for(const e of document.querySelectorAll('main *, header *')){const s=getComputedStyle(e);if(+s.opacity<1&&(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim())))op++}
   const ital=[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).fontStyle==='italic'&&e.textContent.trim()).length
   const fixed=[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&e.getBoundingClientRect().width>0).map(e=>e.tagName+'.'+String(e.className).slice(0,30))
   const p1=document.querySelector('article p, main p'); 
   const btnL=[...document.querySelectorAll('a,button')].filter(e=>/^(Ler|Continuar)$/i.test(e.textContent.trim())).map(e=>[e.textContent.trim(),Math.round(e.getBoundingClientRect().bottom)])
   return {sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,foc:foc.length,op,ital,fixed:fixed.length+':'+fixed.slice(0,5).join('|'),p1top:p1&&Math.round(p1.getBoundingClientRect().top),vh,h1:document.querySelector('h1')?.textContent.slice(0,30),btnL,imgs:document.querySelectorAll('img').length,details:document.querySelectorAll('details[open]').length,tel:document.body.innerText.length}
  })
  console.log(w,r,res?.status(),JSON.stringify(d))
 }
}
await b.close()
