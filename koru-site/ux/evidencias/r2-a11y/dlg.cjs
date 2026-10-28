const { chromium } = require('C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright-core');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();
for(const r of ['/','/contos/amara']){
await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle'});
const triggers=await p.evaluate(()=>[...document.querySelectorAll('button[aria-haspopup],button[aria-expanded],button[aria-controls]')].map(e=>(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,25)+'|'+e.getAttribute('aria-haspopup')+'|'+e.getAttribute('aria-expanded')));
console.log(r,JSON.stringify(triggers));
const btns=await p.$$('button[aria-haspopup],button[aria-controls]');
for(const bt of btns.slice(0,8)){
 const name=await bt.evaluate(e=>(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,20));
 try{await bt.scrollIntoViewIfNeeded();await bt.click({timeout:2000});}catch(e){console.log(' click fail',name);continue;}
 await p.waitForTimeout(500);
 const d=await p.evaluate(()=>{const d=document.querySelector('[role=dialog],[role=alertdialog]');if(!d)return null;const ae=document.activeElement;return {role:d.getAttribute('role'),modal:d.getAttribute('aria-modal'),name:d.getAttribute('aria-label')||d.getAttribute('aria-labelledby'),focusIn:d.contains(ae),bgInert:!!document.querySelector('[aria-hidden=true][data-radix-focus-guard],body[style*=pointer-events]')||document.body.style.pointerEvents}});
 await p.keyboard.press('Escape');await p.waitForTimeout(400);
 const back=await p.evaluate(n=>({closed:!document.querySelector('[role=dialog]'),ret:(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent||'').trim().slice(0,20)}));
 console.log(' ',name,JSON.stringify(d),JSON.stringify(back));
}}
await b.close();})();
