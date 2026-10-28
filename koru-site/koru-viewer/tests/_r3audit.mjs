import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
const rotas=["/","/livro/01","/livro/epilogo","/contos/amara","/biblia/parte-01","/mundo","/personagens/temiku","/galeria","/perguntas-ao-mundo","/entrar","/admin","/admin/texto/livro/01","/admin/leitoras","/admin/arquivo","/admin/arquivo/home"];
const b=await chromium.launch();
for (const w of [390,1440]){
 const ctx=await b.newContext({viewport:{width:w,height:w==390?844:900},hasTouch:w==390});
 const p=await ctx.newPage();
 for(const r of rotas){
  try{
  await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle',timeout:45000});
  const ax=await new AxeBuilder({page:p}).withTags(['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']).analyze();
  const small=await p.evaluate(()=>{
   const sel='a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=link],[role=tab],[role=slider],summary,[tabindex]:not([tabindex="-1"])';
   const out=[];
   document.querySelectorAll(sel).forEach(e=>{const cs=getComputedStyle(e); if(cs.visibility==='hidden'||cs.display==='none')return; const rc=e.getBoundingClientRect(); if(!rc.width||!rc.height)return;
     if(e.matches('a')&&e.closest('p,li')&&getComputedStyle(e).display==='inline'&&!e.closest('nav'))return;
     if(e.classList.contains('sr-only'))return;
     // include label wrapper
     let r2=rc; if(e.matches('input')&&e.labels&&e.labels[0]){const l=e.labels[0].getBoundingClientRect(); if(l.width*l.height>rc.width*rc.height) r2=l;}
     if(r2.width<43.5||r2.height<43.5) out.push((e.tagName+'.'+(e.className||'').toString().slice(0,30)+' "'+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,25)+'" '+Math.round(r2.width)+'x'+Math.round(r2.height)));});
   return out;});
  const struct=await p.evaluate(()=>({h1:document.querySelectorAll('h1').length,main:document.querySelectorAll('main').length,title:document.title,lang:document.documentElement.lang,skip:(document.querySelector('a[href^="#"]')||{}).textContent}));
  console.log(w,r,'axe:',ax.violations.map(v=>v.id+'('+v.impact+','+v.nodes.length+')').join(',')||'0','| small:',small.length,small.slice(0,4).join(' ; '),'|',JSON.stringify(struct));
  }catch(e){console.log(w,r,'ERR',e.message.slice(0,80))}
 }
 await ctx.close();
}
await b.close();
