const { chromium } = require('C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright-core');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage();
await p.goto('http://localhost:3200/contos/amara',{waitUntil:'networkidle'});
for(let i=0;i<70;i++){await p.keyboard.press('Tab');
 const o=await p.evaluate(()=>{const e=document.activeElement;const rc=e.getBoundingClientRect();const t=document.elementFromPoint(rc.left+rc.width/2,rc.top+rc.height/2);return {k:(e.textContent||'').trim().slice(0,12),top:Math.round(rc.top),h:Math.round(rc.height),scrollY:Math.round(scrollY),cov:t&&!(e===t||e.contains(t)||t.contains(e))?t.tagName+'.'+(t.className+'').slice(0,50):null, hdr:getComputedStyle(e.closest('header')||e).transform}});
 if(o.cov)console.log(i,JSON.stringify(o));}
await b.close();})();
