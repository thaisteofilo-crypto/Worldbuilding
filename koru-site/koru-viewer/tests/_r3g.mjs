import { chromium } from 'playwright';
const b=await chromium.launch();
for (const w of [390,1440]){
const ctx=await b.newContext({viewport:{width:w,height:w==390?844:900}});
const p=await ctx.newPage();
for(const r of ["/","/livro/01","/contos/amara","/galeria","/mundo","/entrar","/admin","/admin/arquivo","/admin/texto/livro/01"]){
 await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle'});
 let n=0,bad=[],cover=[],first=null,cnt=0,seen=new Set();
 for(let i=0;i<70;i++){
  await p.keyboard.press('Tab'); await p.waitForTimeout(30);
  const o=await p.evaluate(()=>{const e=document.activeElement;if(!e||e===document.body)return null;const cs=getComputedStyle(e);const r=e.getBoundingClientRect();
   const cx=Math.min(Math.max(r.left+r.width/2,1),innerWidth-1),cy=Math.min(Math.max(r.top+r.height/2,1),innerHeight-1);
   const top=document.elementFromPoint(cx,cy);
   const bs=cs.boxShadow;
   return {k:e.tagName+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,22)+'|'+Math.round(r.left)+','+Math.round(r.top),ow:parseFloat(cs.outlineWidth),os:cs.outlineStyle,oc:cs.outlineColor,off:cs.outlineOffset,bs:bs!=='none',covered:!(top&&(top===e||e.contains(top)||top.contains(e))),vis:r.width>0&&r.bottom>0&&r.top<innerHeight,sr:e.className&&String(e.className).includes('sr-only')}});
  if(!o)continue; if(seen.has(o.k)){break} seen.add(o.k); cnt++;
  if(!first)first=o.k;
  if(o.os==='none'&&!o.bs||o.ow<2&&!o.bs)bad.push(o.k+' ow='+o.ow+' '+o.os);
  if(o.covered&&o.vis)cover.push(o.k);
 }
 console.log(w,r,'stops',cnt,'first',first,'| noOutline',bad.slice(0,4).join(';'),'| covered',cover.slice(0,4).join(';'));
}
await ctx.close();}
await b.close();
