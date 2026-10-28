import { chromium } from 'playwright';
const b=await chromium.launch();
for(const [w,h] of [[320,640],[390,844],[768,1024]]){
let ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true});
let p=await ctx.newPage();
for(const r of ["/livro/01","/contos/amara","/biblia/parte-01"]){
 await p.goto('http://localhost:3200'+r,{waitUntil:"load",timeout:20000});
 const res=[];
 for(const st of ['top','mid','end','playing']){
  if(st==='playing'){const o=p.getByRole('button',{name:/^Ouvir/}).first(); if(!(await o.count()))continue; await o.click({timeout:3000}).catch(()=>{}); await p.waitForTimeout(800);}
  else await p.evaluate(s=>window.scrollTo(0,s==='top'?0:s==='mid'?document.body.scrollHeight/2:document.body.scrollHeight),st);
  await p.waitForTimeout(400);
  const f=await p.evaluate(()=>{const o=[];document.querySelectorAll('body *').forEach(e=>{const cs=getComputedStyle(e);if(cs.position==='fixed'&&cs.visibility!=='hidden'&&cs.display!=='none'&&parseFloat(cs.opacity)>0.05&&!e.closest('nextjs-portal')){const r=e.getBoundingClientRect();if(r.width>4&&r.height>4&&!(e.matches('[data-slot=sheet-overlay]'))&&!e.className.toString().includes('inset-0')&&r.bottom>0&&r.top<innerHeight)o.push({n:e.tagName+'.'+e.className.toString().slice(0,28),l:r.left,t:r.top,r:r.right,b:r.bottom,tr:getComputedStyle(e).transform!=='none'})}});
   // keep only outermost
   const out=o.filter(a=>!o.some(c=>c!==a&&c.l<=a.l&&c.t<=a.t&&c.r>=a.r&&c.b>=a.b&&(c.l<a.l||c.t<a.t||c.r>a.r||c.b>a.b)));
   const inter=[];for(let i=0;i<out.length;i++)for(let j=i+1;j<out.length;j++){const a=out[i],c=out[j];if(a.l<c.r&&c.l<a.r&&a.t<c.b&&c.t<a.b)inter.push(a.n+' X '+c.n)}
   return {n:out.length,inter,names:out.map(x=>x.n.slice(0,20)+'['+Math.round(x.t)+'-'+Math.round(x.b)+']')}});
  res.push(st+':'+f.n+(f.inter.length?' INTER '+f.inter.join(','):''));
  if(st==='end'||st==='playing') res.push(' '+f.names.join(','));
 }
 const hs=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 console.log(w,r,'hscroll',hs,res.join(' | ').slice(0,420));
}
await ctx.close();}
await b.close();
