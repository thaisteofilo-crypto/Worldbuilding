import { chromium } from 'playwright';
const b=await chromium.launch();
let ctx=await b.newContext({viewport:{width:390,height:844}});
let p=await ctx.newPage();
await p.goto('http://localhost:3200/admin/texto/livro/01',{waitUntil:'networkidle'});
for(let i=0;i<31;i++){await p.keyboard.press('Tab');await p.waitForTimeout(30);
 const o=await p.evaluate(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();const cx=r.left+r.width/2,cy=r.top+r.height/2;const t=document.elementFromPoint(Math.min(cx,innerWidth-1),Math.min(Math.max(cy,1),innerHeight-1));return (e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,20)+' y='+Math.round(r.top)+' h='+Math.round(r.height)+' top='+(t?t.tagName+'.'+String(t.className).slice(0,40):'')});
 if(i>=3&&i<14) console.log(o);}
console.log('--- home 1440');
await ctx.close();
ctx=await b.newContext({viewport:{width:1440,height:900}});p=await ctx.newPage();
await p.goto('http://localhost:3200/',{waitUntil:'networkidle'});
for(let i=0;i<24;i++){await p.keyboard.press('Tab');await p.waitForTimeout(30);
 const o=await p.evaluate(()=>{const e=document.activeElement;const r=e.getBoundingClientRect();const t=document.elementFromPoint(Math.min(r.left+r.width/2,innerWidth-1),Math.min(Math.max(r.top+r.height/2,1),innerHeight-1));return (e.getAttribute('aria-label')||e.textContent||e.tagName).trim().slice(0,20)+' y='+Math.round(r.top)+' top='+(t?t.tagName+'.'+String(t.className).slice(0,50):'')+' ow='+getComputedStyle(e).outlineWidth});
 if(i>17) console.log(o);}
await b.close();
