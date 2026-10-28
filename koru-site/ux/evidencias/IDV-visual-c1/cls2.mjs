import { chromium } from 'playwright';
const b=await chromium.launch();
for (let i=0;i<3;i++){ const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
await p.addInitScript(()=>{window.__s=[];const snap=()=>{const s=document.querySelector('#hero-titulo')?.closest('section');return s?[...s.children].map(e=>Math.round(e.getBoundingClientRect().height)).join(',')+' top'+Math.round(s.getBoundingClientRect().top)+' sy'+scrollY:'-'};window.__snap=snap;
 new PerformanceObserver(l=>{for(const e of l.getEntries()) if(!e.hadRecentInput) window.__s.push({v:+e.value.toFixed(4),agora:snap(),src:e.sources.map(s=>s.node&&s.node.nodeName+' '+Math.round(s.previousRect.y)+'->'+Math.round(s.currentRect.y))})}).observe({type:'layout-shift',buffered:true});
 const t=setInterval(()=>{if(document.querySelector('#hero-titulo')){window.__ini=window.__ini||snap();}},5);setTimeout(()=>clearInterval(t),20000);});
await p.goto('http://localhost:3200/',{waitUntil:'networkidle',timeout:90000}); await p.waitForTimeout(800);
console.log(JSON.stringify(await p.evaluate(()=>({ini:window.__ini,fim:window.__snap(),s:window.__s}))));
await p.context().close(); }
await b.close();
