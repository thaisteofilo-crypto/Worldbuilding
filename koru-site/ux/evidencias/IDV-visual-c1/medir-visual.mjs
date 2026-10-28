import { chromium } from 'playwright';
const rotas=(process.argv[2]||"/,/livro,/contos,/livro/01,/contos/amara,/mundo,/galeria,/entrar").split(',');
const b=await chromium.launch(); const out=[];
for (const w of [390,1440]){
 const ctx=await b.newContext({viewport:{width:w,height:w==390?844:900},hasTouch:w==390});
 const p=await ctx.newPage();
 await p.addInitScript(()=>{window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__cls+=e.value}).observe({type:'layout-shift',buffered:true});});
 for(const r of rotas){ try{
  await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle',timeout:60000}); await p.waitForTimeout(800);
  const m=await p.evaluate(()=>{
   const h=document.querySelector('header'); const hs=h&&getComputedStyle(h);
   const tuplas=new Set(); let pilulas=0; const baixos=[];
   document.querySelectorAll('button,a[data-slot=button],[role=button]').forEach(e=>{const cs=getComputedStyle(e);const rc=e.getBoundingClientRect(); if(!rc.width||cs.visibility==='hidden')return;
     if(cs.backgroundColor==='rgba(0, 0, 0, 0)'&&cs.borderTopWidth==='0px')return;
     tuplas.add([cs.backgroundColor,cs.borderTopWidth,cs.borderTopColor,cs.borderTopLeftRadius].join('|'));
     if(cs.backgroundColor==='rgb(0, 0, 0)'&&parseFloat(cs.borderTopLeftRadius)>20&&rc.top<innerHeight&&rc.bottom>0)pilulas++;
     if(rc.height<43.5) baixos.push((e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,20)+':'+Math.round(rc.height));});
   const durs=new Set(); document.querySelectorAll('*').forEach(e=>{const d=getComputedStyle(e).transitionDuration; if(d&&d!=='0s') d.split(',').forEach(x=>durs.add(x.trim()));});
   let small=0,ital=0; document.querySelectorAll('body *').forEach(e=>{if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const cs=getComputedStyle(e);if(cs.display==='none'||e.closest('.sr-only'))return;if(parseFloat(cs.fontSize)<12)small++;if(cs.fontStyle!=='normal')ital++;});
   const main=document.querySelector('main'); const firstCard=main&&[...main.querySelectorAll('a,article,li')].find(e=>{const rc=e.getBoundingClientRect();return rc.width>100&&rc.height>100});
   return {headerH:h&&Math.round(h.getBoundingClientRect().height),headerBorder:hs&&hs.borderBottomWidth,tuplas:[...tuplas],pilulasVisiveis:pilulas,botoesBaixos:baixos.slice(0,6),duracoes:[...durs],small,ital,gutterCard:firstCard&&Math.round(firstCard.getBoundingClientRect().left),cls:+window.__cls.toFixed(4)};});
  out.push({w,r,...m}); console.log(w,r,JSON.stringify(m));
 }catch(e){console.log(w,r,'ERR',e.message.slice(0,80))} }
 await ctx.close();}
await b.close();
(await import('fs')).writeFileSync(process.argv[3]||'medidas.json',JSON.stringify(out,null,1));
