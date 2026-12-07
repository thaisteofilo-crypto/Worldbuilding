const path=require('path');const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();
for (const w of (process.argv[2]||'390,1440').split(',').map(Number)){const p=await b.newPage({viewport:{width:w,height:w===390?844:900}});const res=[];
for (let i=0;i<5;i++){await p.goto('http://localhost:3210/mundo',{waitUntil:'networkidle',timeout:120000});await p.addStyleTag({path:path.join(__dirname,'globals-compilado.css')});
const card=p.locator('[data-slot=biblia-cards] [data-slot=card]').nth(1);await card.scrollIntoViewIfNeeded();const c=await card.boundingBox();
const pts=[[8,8],[c.width-8,8],[8,c.height-8],[c.width-8,c.height-8],[c.width/2,c.height/2]];
await card.click({position:{x:pts[i][0],y:pts[i][1]}});await p.waitForURL(/biblia/,{timeout:15000}).catch(()=>{});res.push(new URL(p.url()).pathname)}
console.log(w,res.join(' '));await p.close()}
await b.close()})();
