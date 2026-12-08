// R8 r4 · M8-HIE-01: procura o sumário da /mundo em 1440 e 1200 (lateral, botão ou cromo).
const path=require('path');const fs=require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();const r={};
for(const w of [1200,1440]){const p=await (await b.newContext({viewport:{width:w,height:900}})).newPage();
await p.goto('http://localhost:3210/mundo',{waitUntil:'networkidle',timeout:180000});await p.waitForTimeout(1200);
const info=async()=>p.evaluate(()=>{const v=e=>{const q=e.getBoundingClientRect();return q.width>0&&q.height>0&&getComputedStyle(e).visibility!=='hidden'};
 return {botoes:[...document.querySelectorAll('button,a')].filter(e=>/sum[aá]rio/i.test((e.getAttribute('aria-label')||'')+e.textContent)).map(e=>({t:(e.getAttribute('aria-label')||e.textContent).trim().slice(0,40),vis:v(e)})),
 links:[...document.querySelectorAll('a[href^="#"]')].map(a=>({t:a.textContent.trim().slice(0,30),href:a.getAttribute('href'),vis:v(a)}))}});
r[w]={topo:await info()};
await p.evaluate(()=>window.scrollTo(0,1500));await p.waitForTimeout(1200);
r[w].rolado=await info();
await p.screenshot({path:path.join(__dirname,'M8-HIE-01',`rolado-${w}.png`)});
}
fs.writeFileSync(path.join(__dirname,'M8-HIE-01','sumario-desktop.json'),JSON.stringify({data:new Date().toISOString(),rodada:'R8-revisao-r4',r},null,1));
console.log(JSON.stringify(r));await b.close();})();
