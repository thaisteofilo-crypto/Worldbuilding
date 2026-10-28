import { chromium } from "playwright"
import fs from "fs"
const axeSrc = fs.readFileSync("node_modules/axe-core/axe.min.js","utf8")
const B="http://localhost:3210"
const routes=["/","/livro/capitulo-01","/livro/epilogo","/contos/amara","/biblia/parte-01","/mundo","/personagens/temiku","/galeria","/perguntas-ao-mundo","/entrar","/admin","/admin/texto/novo","/admin/leitoras","/admin/arquivo","/admin/arquivo/home"]
const widths=[[320,640],[390,844],[768,1024],[1440,900]]
const br=await chromium.launch()
const out=[]
for(const [w,h] of widths){
 const ctx=await br.newContext({viewport:{width:w,height:h},hasTouch:w<800})
 const p=await ctx.newPage()
 for(const r of routes){
  try{
   const resp=await p.goto(B+r,{waitUntil:"load",timeout:90000}); await p.waitForTimeout(800)
   const info=await p.evaluate(()=>{
    const de=document.documentElement
    const small=[...document.querySelectorAll("a[href],button,input,select,textarea,[role=button],[tabindex]:not([tabindex='-1']),summary")].filter(e=>{
      const s=getComputedStyle(e); if(s.visibility==="hidden"||s.display==="none")return false
      const b=e.getBoundingClientRect(); if(!b.width||!b.height)return false
      if(e.tagName==="A"&&e.closest("p,li,.prose,article")&&s.display==="inline")return false
      return b.width<44||b.height<44}).map(e=>{const b=e.getBoundingClientRect();return (e.tagName+"."+(e.getAttribute("aria-label")||e.textContent||"").trim().slice(0,20)+" "+Math.round(b.width)+"x"+Math.round(b.height))})
    return {sw:de.scrollWidth,cw:de.clientWidth,h1:document.querySelectorAll("h1").length,main:document.querySelectorAll("main").length,title:document.title,skip:!![...document.querySelectorAll("a[href^='#']")].find(a=>/pular|skip|conte/i.test(a.textContent)),small,vh:0}
   })
   await p.evaluate(axeSrc+";0")
   const ax=await p.evaluate(async()=>{const r=await axe.run(document,{runOnly:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa","best-practice"]});return r.violations.map(v=>v.id+"("+v.impact+")x"+v.nodes.length)})
   out.push({w,r,status:resp.status(),...info,small:info.small.length,smallEx:info.small.slice(0,6),ax})
  }catch(e){out.push({w,r,err:String(e).slice(0,100)})}
 }
 await ctx.close()
}
fs.writeFileSync("../ux/evidencias/rev-a11y-mobile.json",JSON.stringify(out,null,1))
await br.close()
