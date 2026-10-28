import { chromium } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
const B="http://localhost:3200"
const rotas=["/","/mundo","/contos/amara","/biblia/parte-01","/livro/01","/entrar","/contos"]
const br=await chromium.launch()
for (const w of [390,1440]) {
  const ctx=await br.newContext({viewport:{width:w,height:w==390?844:900},isMobile:w==390,hasTouch:w==390,reducedMotion:"reduce",locale:"pt-BR"})
  for (const r of rotas) {
    const p=await ctx.newPage()
    try{
    await p.goto(B+r,{waitUntil:"domcontentloaded",timeout:90000}); await p.waitForLoadState("networkidle",{timeout:15000}).catch(()=>{})
    await p.waitForTimeout(800)
    const ax=await new AxeBuilder({page:p}).withTags(["wcag2a","wcag2aa","wcag21aa","wcag22aa","best-practice"]).analyze()
    const axe7=await new AxeBuilder({page:p}).withRules(["color-contrast-enhanced"]).analyze()
    const info=await p.evaluate(()=>{
      const vis=e=>{const b=e.getBoundingClientRect();const s=getComputedStyle(e);return b.width>0&&b.height>0&&s.visibility!="hidden"&&s.display!="none"}
      const sm=[...document.querySelectorAll("a,button,[role=button],input,select,summary,[tabindex]:not([tabindex='-1'])")].filter(vis).filter(e=>{const b=e.getBoundingClientRect();return (b.width<44||b.height<44)&&!(e.tagName=="A"&&e.closest("p,li")&&getComputedStyle(e).display=="inline")&&!e.matches(".sr-only,[class*=skip]")}).map(e=>e.tagName+"."+(e.textContent||e.getAttribute("aria-label")||"").trim().slice(0,18)+" "+Math.round(e.getBoundingClientRect().width)+"x"+Math.round(e.getBoundingClientRect().height))
      const anims=document.getAnimations().filter(a=>{const k=a.effect?.getKeyframes?.()||[];return k.some(f=>f.transform&&f.transform!="none")}).length
      const inp=[...document.querySelectorAll("input,textarea,select")].filter(vis).map(e=>parseFloat(getComputedStyle(e).fontSize)).filter(x=>x<16).length
      return {h1:document.querySelectorAll("h1").length,main:document.querySelectorAll("main").length,title:document.title,lang:document.documentElement.lang,first:document.querySelector("a,button")?.textContent?.trim().slice(0,25),sm:sm.length,smEx:sm.slice(0,6),anims,inp,hscroll:document.documentElement.scrollWidth>innerWidth}
    })
    console.log(w,r,JSON.stringify({...info,axe:ax.violations.map(v=>v.id+"("+v.impact+")x"+v.nodes.length),contr7:axe7.violations.reduce((n,v)=>n+v.nodes.length,0)}))
    }catch(e){console.log(w,r,"ERR",e.message.slice(0,80))}
    await p.close()
  }
  await ctx.close()
}
await br.close()
