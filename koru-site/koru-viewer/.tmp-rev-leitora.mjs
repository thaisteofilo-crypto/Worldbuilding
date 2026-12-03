import { chromium } from "@playwright/test"
import fs from "node:fs"
const B="http://localhost:3200", EV="../ux/evidencias"
const out={}
const browser = await chromium.launch()
async function nova(w,h,touch){ const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:!!touch,isMobile:!!touch,deviceScaleFactor:1}); await ctx.addInitScript(()=>{ const s=document.createElement('style'); s.textContent='nextjs-portal{display:none!important}'; document.addEventListener('DOMContentLoaded',()=>document.head.appendChild(s)) }); return [ctx, await ctx.newPage()] }
// HOME-01 / HOME-02
for (const [w,h] of [[320,568],[390,844],[1440,900]]) {
  const [ctx,page]=await nova(w,h,w<768)
  await page.goto(B+"/",{waitUntil:"load",timeout:120000}); await page.waitForTimeout(2500)
  const r = await page.evaluate(()=>{
    const vis=e=>{const r=e.getBoundingClientRect(); const cs=getComputedStyle(e); return r.width>0&&r.height>0&&cs.visibility!=='hidden'&&cs.display!=='none'}
    const prim=[...document.querySelectorAll('a,button')].filter(e=>vis(e)&&e.className.includes('bg-ink')&&e.className.includes('text-paper'))
    const primDobra=prim.filter(e=>{const r=e.getBoundingClientRect(); return r.top<innerHeight&&r.bottom>0 && r.left<innerWidth && r.right>0})
    const focaveis=[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e=>vis(e)&&!e.closest('[inert]')&&!e.disabled && e.tabIndex>=0)
    const fixos=[...document.querySelectorAll('body *')].filter(e=>{const p=getComputedStyle(e).position; return (p==='fixed')&&vis(e)}).map(e=>{const r=e.getBoundingClientRect(); return {tag:e.tagName, slot:e.dataset.slot, cls:(e.className+'').slice(0,60), area:+(r.width*r.height/(innerWidth*innerHeight)).toFixed(3)}})
    const h1=document.querySelector('h1'); const img=document.querySelector('section[aria-labelledby=hero-titulo] img, section[aria-labelledby=hero-titulo] svg, section[aria-labelledby=hero-titulo] canvas')
    const atalho=[...document.querySelectorAll('[data-acao=ir-ao-livro]')].filter(vis).map(e=>({t:e.textContent.trim(),bottom:Math.round(e.getBoundingClientRect().bottom)}))
    // carousel
    const scrollers=[...document.querySelectorAll('*')].filter(e=>{const cs=getComputedStyle(e); return /(auto|scroll)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+1}).map(e=>({cls:(e.className+'').slice(0,50),sw:e.scrollWidth,cw:e.clientWidth}))
    const hrefs=focaveis.filter(e=>e.tagName==='A').map(e=>e.getAttribute('href'))
    const dup=hrefs.length-new Set(hrefs).size
    return {inner:innerHeight, prim:prim.map(e=>({t:e.textContent.trim().slice(0,40),bottom:Math.round(e.getBoundingClientRect().bottom),top:Math.round(e.getBoundingClientRect().top)})), primDobra:primDobra.length, focaveis:focaveis.length, hrefsDup:dup, dialogs:document.querySelectorAll('[role=dialog]:not([hidden]),dialog[open]').length, videos:[...document.querySelectorAll('video')].filter(v=>v.autoplay).length, fixos, h1:h1?.textContent, h1bottom:h1&&Math.round(h1.getBoundingClientRect().bottom), imgTop: img&&Math.round(img.getBoundingClientRect().top), imgBottom: img&&Math.round(img.getBoundingClientRect().bottom), atalho, overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth, scrollers}
  })
  // autoplay check 10s
  const snap=()=>page.evaluate(()=>[...document.querySelectorAll('[aria-roledescription=slide],[role=group][aria-roledescription]')].map(s=>s.getAttribute('aria-hidden')+':'+Math.round(s.getBoundingClientRect().left)).join('|')+'#'+[...document.querySelectorAll('*')].filter(e=>e.scrollLeft>0).map(e=>e.scrollLeft).join(','))
  const s0=await snap(); await page.waitForTimeout(10000); const s1=await snap()
  r.autoplay = s0!==s1 ? {s0,s1} : 0
  await page.screenshot({path:`${EV}/HOME-01/2026-11-04-r4-dobra-${w}x${h}.png`})
  out[`home-${w}`]=r
  await ctx.close()
}
// HOME-02 index rows
for (const [w,h] of [[390,844],[1440,900]]) {
  const [ctx,page]=await nova(w,h,w<768)
  await page.goto(B+"/",{waitUntil:"load",timeout:120000}); await page.waitForTimeout(1500)
  out[`home02-${w}`]=await page.evaluate(()=>{
    const rows=[...document.querySelectorAll('main li')].filter(li=>li.querySelector('a')&&li.getBoundingClientRect().height>0).slice(0,60)
    const res=rows.map(li=>{const a=li.querySelector('a'); const rl=li.getBoundingClientRect(), ra=a.getBoundingClientRect(); return {href:a.getAttribute('href'), ratioW:+(ra.width/rl.width).toFixed(2), ratioH:+(ra.height/rl.height).toFixed(2)}})
    const ruins=res.filter(r=>r.ratioW<0.95||r.ratioH<0.9)
    // extra columns hidden at 390
    const extras=[...document.querySelectorAll('main li a > *')].filter(e=>{const cs=getComputedStyle(e);return cs.display!=='none'&&e.getBoundingClientRect().width>0}).length
    return {linhas:res.length, linhasRuins:ruins.slice(0,8), nRuins:ruins.length, filhosVisiveis:extras}
  })
  await page.screenshot({path:`${EV}/HOME-02/2026-11-04-r4-home-${w}.png`,fullPage:true})
  await ctx.close()
}
fs.writeFileSync(`${EV}/HOME-01/2026-11-04-r4-medidas.json`,JSON.stringify(out,null,1))
console.log(JSON.stringify(out,null,1))
await browser.close()
