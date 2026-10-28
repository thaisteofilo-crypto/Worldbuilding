import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true});
const p=await ctx.newPage();
const tuples={}; const small=[];
for (const u of process.argv.slice(2)) {
 const r=await p.goto('http://localhost:3200'+u,{waitUntil:'domcontentloaded',timeout:120000}); await p.waitForTimeout(2500);
 const res=await p.evaluate(()=>[...document.querySelectorAll('button,a,[role=button]')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&!e.closest('nextjs-portal')}).map(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return {t:(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,18),h:Math.round(r.height),bg:s.backgroundColor,rad:s.borderTopLeftRadius,bd:s.borderTopWidth+' '+s.borderTopStyle,inline:s.display.startsWith('inline')&&e.tagName==='A'&&s.backgroundColor==='rgba(0, 0, 0, 0)'&&s.borderTopWidth==='0px'}}));
 for (const x of res){ if(x.inline) continue; const k=[x.bg,x.rad,x.bd].join('|'); (tuples[k]??=[]).push(u+':'+x.t); if(x.h<44) small.push(u+':'+x.t+':'+x.h); }
 console.log(u, r.status());
}
for (const [k,v] of Object.entries(tuples)) console.log(v.length, k, v.slice(0,3).join(' / '));
console.log('SMALL', small.length, small.slice(0,25).join(' ; '));
await b.close();
