const path=require('path');const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});await p.goto('http://localhost:3210/mundo',{waitUntil:'networkidle'});
console.log(await p.evaluate(()=>{const li=document.querySelector('[data-destaque]').closest('li');const cs=getComputedStyle(li);return [li.className,cs.gridColumnStart,cs.gridColumnEnd, getComputedStyle(li.parentElement).gridTemplateColumns]}));await b.close()})();
