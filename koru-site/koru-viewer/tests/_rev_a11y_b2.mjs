import { chromium } from "@playwright/test"
const B="http://localhost:3200"
const br=await chromium.launch()
const c=await br.newContext({viewport:{width:390,height:844},javaScriptEnabled:false})
const p=await c.newPage(); await p.goto(B+"/contos/amara",{timeout:90000}); console.log("noJS text len",(await p.innerText("main")).length)
await p.goto(B+"/entrar"); console.log(await p.evaluate(()=>[...document.querySelectorAll("input")].map(e=>e.type+"|"+e.autocomplete+"|"+getComputedStyle(e).fontSize+"|"+(e.labels?.[0]?.textContent||e.getAttribute("aria-label")))))
const c2=await br.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
const q=await c2.newPage(); await q.goto(B+"/",{timeout:90000}); await q.waitForTimeout(1500)
console.log(await q.evaluate(()=>[...document.querySelectorAll("button")].filter(b=>b.getBoundingClientRect().width<44&&b.getBoundingClientRect().width>0).map(b=>{const r=b.getBoundingClientRect();const s=getComputedStyle(b,"::after");return b.outerHTML.slice(0,160)+" "+r.width+"x"+r.height+" after:"+s.width+"x"+s.height+" "+s.position})))
// foco
for(let i=0;i<25;i++){await q.keyboard.press("Tab")}
console.log(await q.evaluate(()=>{const e=document.activeElement;const s=getComputedStyle(e);return e.tagName+" "+s.outlineWidth+" "+s.outlineStyle+" "+s.outlineColor+" "+s.outlineOffset}))
await br.close()
