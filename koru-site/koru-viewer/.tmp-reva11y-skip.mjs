import { chromium } from "@playwright/test"
const br = await chromium.launch()
for (const W of [390,1440]){
const p = await br.newPage({ viewport: { width: W, height: W<800?844:900 } })
for (const r of ["/livro/01","/admin"]) {
await p.goto("http://localhost:3200"+r, { waitUntil: "domcontentloaded", timeout: 120000 }); await p.waitForTimeout(3000)
await p.keyboard.press("Tab")
console.log(W, r, JSON.stringify(await p.evaluate(() => { const e = document.activeElement; const b = e.getBoundingClientRect(); const s=getComputedStyle(e); const c=[[b.left+2,b.top+2],[b.right-2,b.top+2],[b.left+2,b.bottom-2],[b.right-2,b.bottom-2],[(b.left+b.right)/2,(b.top+b.bottom)/2]].map(([x,y])=>{const h=document.elementFromPoint(x,y);return h===e||e.contains(h)?"ok":h?.tagName+"."+String(h?.className).slice(0,25)}); return { t: e.textContent, x: b.left, y: b.top, w: b.width, h: b.height, z: s.zIndex, pos: s.position, ow:s.outlineWidth, c } })))
await p.screenshot({ path: `../ux/evidencias/A11Y-03/2026-11-04-r4-pular-${W}${r.replace(/\//g,"_")}.png`, clip:{x:0,y:0,width:W,height:120} })
}
await p.close()}
await br.close()
