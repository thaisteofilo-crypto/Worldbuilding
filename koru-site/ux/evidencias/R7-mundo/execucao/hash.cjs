const path=require('path');const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();
for (const w of [390,1440]){const p=await b.newPage({viewport:{width:w,height:w===390?844:900}});
await p.goto('http://localhost:3210/mundo#regra-07',{waitUntil:'networkidle'});await p.addStyleTag({path:path.join(__dirname,'globals-compilado.css')});await p.waitForTimeout(400);
await p.evaluate(()=>document.getElementById('regra-07').scrollIntoView());await p.waitForTimeout(200);
const r=await p.evaluate(()=>{const li=document.getElementById('regra-07');const hh=getComputedStyle(document.documentElement).getPropertyValue('--header-h');return {open:li.querySelector('details').open, top:Math.round(li.getBoundingClientRect().top), hh}});
// clique num canto de outra regra
await p.locator('#regra-03').scrollIntoViewIfNeeded();const c=await p.locator('#regra-03 [data-slot=card]').boundingBox();await p.mouse.click(c.x+8,c.y+c.height-8);await p.waitForTimeout(200);
const o3=await p.evaluate(()=>document.querySelector('#regra-03 details').open);
const s=await p.locator('#regra-03 summary').boundingBox();
console.log(w,JSON.stringify(r),'regra03 aberta pelo canto:',o3,'summary aberto:',JSON.stringify(s));
await p.locator('#regra-03').screenshot({path:path.join(__dirname,`regra-03-aberta-${w}.png`)});
await p.close()}
await b.close()})();
