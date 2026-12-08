// R8 r4 · M8-REG-02: editor ao vivo do admin (/admin/arquivo/ao-vivo) em 390 e 1440: console, seções e cards.
const path=require('path'),fs=require('fs');const { chromium } = require(path.resolve(__dirname,'../../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();const out={data:new Date().toISOString(),rodada:"r4",vp:{}};
for(const [w,h] of [[390,844],[1440,900]]){const p=await b.newPage({viewport:{width:w,height:h}});const msgs=[];
p.on('console',m=>{if(m.type()==='error'||/hydrat/i.test(m.text()))msgs.push(m.type()+': '+m.text().slice(0,300))});p.on('pageerror',e=>msgs.push('pageerror: '+String(e).slice(0,300)));
const r=await p.goto('http://localhost:3210/admin/arquivo/ao-vivo',{waitUntil:'networkidle',timeout:120000});await p.waitForTimeout(1000);
const info=await p.evaluate(()=>({url:location.pathname,h2:[...document.querySelectorAll('h2')].map(e=>e.textContent.trim()).slice(0,12),cards:document.querySelectorAll('ul li a .aspect-square, ul li .aspect-square').length,secoesHome:[...document.querySelectorAll('section[id], section[aria-labelledby]')].map(s=>(s.id||'')+'|'+(document.getElementById(s.getAttribute('aria-labelledby'))||{textContent:''}).textContent.trim().slice(0,40)),trilhos:[...document.querySelectorAll('section')].map(s=>s.getAttribute('aria-labelledby')).filter(Boolean)}));
await p.screenshot({path:path.join(__dirname,`admin-ao-vivo-${w}.png`),fullPage:true});out.vp[w]={status:r.status(),...info,msgs};await p.close();}
fs.writeFileSync(path.join(__dirname,'admin.json'),JSON.stringify(out,null,1));console.log(JSON.stringify(out,null,1));await b.close();})();
