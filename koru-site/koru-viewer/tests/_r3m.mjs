import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});
const p=await ctx.newPage();
await p.goto('http://localhost:3200/',{waitUntil:'networkidle'});
const l=await p.evaluate(()=>[...document.querySelectorAll('a')].filter(a=>a.querySelector('[data-slot=character-dot]')||a.querySelector('span[aria-hidden][style*=background]')).slice(0,6).map(a=>a.getAttribute('aria-label')||a.textContent.trim().slice(0,70)));
console.log(JSON.stringify(l));
const t=await p.evaluate(()=>({imgsNoAlt:[...document.querySelectorAll('img:not([alt])')].length,progress:[...document.querySelectorAll('[role=progressbar],progress')].length}));
console.log(t);
await p.goto('http://localhost:3200/livro/01',{waitUntil:'networkidle'});
console.log(await p.evaluate(()=>({prog:[...document.querySelectorAll('[role=progressbar],progress,[aria-valuenow]')].length,live:[...document.querySelectorAll('[aria-live]')].map(e=>e.getAttribute('aria-live')+':'+e.textContent.slice(0,30)),nav:[...document.querySelectorAll('nav')].map(n=>n.getAttribute('aria-label')),h2:[...document.querySelectorAll('h1,h2,h3')].map(h=>h.tagName).join(','),lm:[...document.querySelectorAll('header,footer,main')].map(e=>e.tagName).join(',')})));
// scroll 30s announcements: observe live regions mutation
await p.evaluate(()=>{window.__m=0;new MutationObserver(m=>{window.__m+=m.length}).observe(document.body,{subtree:true,characterData:true,attributes:true,attributeFilter:['aria-valuenow','aria-valuetext']})});
for(let i=0;i<10;i++){await p.mouse.wheel(0,600);await p.waitForTimeout(300)}
console.log('mut',await p.evaluate(()=>window.__m));
await b.close();
