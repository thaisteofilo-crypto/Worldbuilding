import { chromium } from 'playwright';
const b=await chromium.launch();
for (const w of [320,390]) {
const ctx=await b.newContext({viewport:{width:w,height:844},hasTouch:true});
const p=await ctx.newPage();
await p.goto('http://localhost:3200/livro/01',{waitUntil:'load'});await p.waitForTimeout(1500);
console.log(w, JSON.stringify(await p.evaluate(()=>{
 const c=document.querySelector('[class*=corpo]'); if(!c) return 'no corpo';
 const r=c.getBoundingClientRect(); const cs=getComputedStyle(c);
 // chars per line: walk text of paragraphs, count line breaks via Range rects
 const counts=[];
 for (const pEl of [...c.querySelectorAll('p')].slice(0,12)) {
   const tn=document.createTreeWalker(pEl,NodeFilter.SHOW_TEXT); let n, lines={};
   while((n=tn.nextNode())){ for(let i=0;i<n.length;i++){const rg=document.createRange();rg.setStart(n,i);rg.setEnd(n,i+1);const rc=rg.getClientRects()[0]; if(!rc) continue; const k=Math.round(rc.top); lines[k]=(lines[k]||0)+1;} }
   const v=Object.values(lines); v.pop(); counts.push(...v);
 }
 counts.sort((a,b)=>a-b);
 const chips=[...document.querySelectorAll('[data-slot=termo], button[data-termo], [class*=termo]')].slice(0,3).map(e=>{const q=e.getBoundingClientRect();return e.tagName+':'+Math.round(q.height)});
 return {left:Math.round(r.left),width:Math.round(r.width),fs:cs.fontSize,lh:cs.lineHeight,median:counts[counts.length>>1],min:counts[0],p10:counts[Math.floor(counts.length*.1)],n:counts.length,chips};
})));
await ctx.close();
}
await b.close();
