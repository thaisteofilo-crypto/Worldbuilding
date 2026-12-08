// Reteste do card 11 da Bíblia em 390 (ECONNRESET transitório do servidor na varredura).
const path=require('path'),fs=require('fs');
const { chromium } = require(path.resolve(__dirname,'../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();
await p.goto('http://localhost:3210/mundo',{waitUntil:'load',timeout:180000});await p.waitForTimeout(800);
const a=p.locator('section[aria-labelledby="partes-da-biblia"] ul > li').nth(10).locator('a');const href=await a.getAttribute('href');
const rp=p.waitForResponse(r=>r.url().includes(href),{timeout:90000}).catch(()=>null);
await a.click();await p.waitForURL(u=>u.pathname===href,{timeout:90000});const r=await rp;
const res={data:new Date().toISOString(),href,final:new URL(p.url()).pathname,status:r&&r.status()};
fs.writeFileSync(path.join(__dirname,'M8-PAR-01','toques-ui-390-reteste.json'),JSON.stringify(res,null,2));console.log(res);await b.close();})();
