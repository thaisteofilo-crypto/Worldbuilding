import { chromium } from 'playwright';
import fs from 'node:fs';
const b=await chromium.launch(); const out={data:'2026-10-28',textSpacing:{},gutter390:{},italico:{}};
const TS='*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}';
for (const u of process.argv.slice(2)) for (const w of [320,390,1440]) {
 const ctx=await b.newContext({viewport:{width:w,height:844}}); const p=await ctx.newPage();
 await p.goto('http://localhost:3200'+u,{waitUntil:'load',timeout:180000}); await p.waitForTimeout(1500);
 if (w===390) out.gutter390[u]=await p.evaluate(()=>{const m=document.querySelector('main');const el=[...m.querySelectorAll('h1,h2,p,ul,a')].find(e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).position!=='fixed');return {primeiroBloco:el?.tagName,left:Math.round(el?.getBoundingClientRect().left)}});
 out.italico[u+'@'+w]=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().width>0&&getComputedStyle(e).fontStyle==='italic').length);
 await p.addStyleTag({content:TS}); await p.waitForTimeout(400);
 out.textSpacing[u+'@'+w]=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>{const s=getComputedStyle(e);if(!/hidden|clip/.test(s.overflowX+s.overflowY))return false;if(s.textOverflow==='ellipsis'||/line-clamp|sr-only/.test(e.className))return false;if(!e.textContent.trim())return false;const r=e.getBoundingClientRect();return r.width>0&&(e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1)}).map(e=>e.tagName+'.'+String(e.className).slice(0,40)));
 await ctx.close();
}
await b.close(); fs.writeFileSync('../ux/evidencias/IDV-02/r3-text-spacing.json',JSON.stringify(out,null,1)); console.log(JSON.stringify(out).slice(0,1500));
