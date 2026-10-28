const { chromium } = require('C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright-core');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
for(const r of ['/','/livro/01','/contos/amara','/biblia/parte-01','/galeria','/entrar','/admin','/admin/texto/livro/01','/admin/arquivo']){
 await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle'});
 for(const y of [0,1500,4000]){ await p.evaluate(y=>scrollTo(0,y),y); await p.waitForTimeout(500);
  const o=await p.evaluate(()=>{const f=[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e);return (c.position==='fixed'||c.position==='sticky')&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&c.visibility!=='hidden'&&!e.closest('nextjs-portal')&&!(e.className+'').includes('sr-only')&&c.opacity!=='0'}).map(e=>({n:e.tagName+'.'+(e.className+'').slice(0,25),r:e.getBoundingClientRect(),pe:getComputedStyle(e).position}));
   const hit=[];for(let i=0;i<f.length;i++)for(let j=i+1;j<f.length;j++){const a=f[i].r,c=f[j].r;if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1&&!(f[i].n==f[j].n))hit.push(f[i].n+'<>'+f[j].n)}
   return {n:f.length,hit:hit.slice(0,4)}});
  if(o.hit.length)console.log(r,y,JSON.stringify(o));}
}
await b.close();})();
