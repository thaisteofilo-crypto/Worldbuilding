import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844},hasTouch:true});
const p=await ctx.newPage();
async function check(route,openFn,name){
  await p.goto('http://localhost:3200'+route,{waitUntil:'networkidle'});
  const trigInfo=await openFn();
  await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{const d=document.querySelector('[role=dialog],dialog[open]');if(!d)return null;
   const lb=d.getAttribute('aria-labelledby');const lbEl=lb&&document.getElementById(lb);
   const act=document.activeElement;
   const inert=[...document.body.children].filter(c=>!c.contains(d)&&!d.contains(c)).map(c=>c.inert||c.getAttribute('aria-hidden')==='true'||c.hasAttribute('data-aria-hidden'));
   return {role:d.getAttribute('role')||d.tagName,modal:d.getAttribute('aria-modal'),labelled:!!(lbEl&&lbEl.textContent.trim())||!!d.getAttribute('aria-label'),focusIn:d.contains(act),others_hidden_or_inert:inert.length?inert.every(x=>x):'n/a', n:inert.length}});
  // focus trap: tab 15 times
  let trapped=true; for(let i=0;i<12;i++){await p.keyboard.press('Tab'); const inside=await p.evaluate(()=>{const d=document.querySelector('[role=dialog],dialog[open]');return !!d&&d.contains(document.activeElement)}); if(!inside){trapped=false;break}}
  await p.keyboard.press('Escape'); await p.waitForTimeout(500);
  const after=await p.evaluate(()=>({closed:!document.querySelector('[role=dialog],dialog[open]'),act:(document.activeElement.getAttribute('aria-label')||document.activeElement.textContent||'').trim().slice(0,25)}));
  console.log(name,JSON.stringify(r),'trap',trapped,'afterEsc',JSON.stringify(after),'trigger',trigInfo);
}
await check('/',async()=>{await p.getByRole('button',{name:'Menu'}).click();return 'Menu'},'menu');
await check('/livro/01',async()=>{const bs=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0&&!e.classList.contains('cursor-help')&&!/cursor-help/.test(e.className)).map(e=>(e.getAttribute('aria-label')||e.textContent).trim().slice(0,30)));console.log('livro buttons',JSON.stringify(bs));await p.getByRole('button',{name:/Sumário/i}).first().click();return 'sumario'},'sumario');
await check('/livro/01',async()=>{await p.locator('button.cursor-help').first().click();return 'glossario'},'glossario');
await check('/livro/01',async()=>{await p.getByRole('button',{name:'Menu'}).click();await p.waitForTimeout(500);return 'menu-leitura'},'menu-leitura');
await check('/galeria',async()=>{await p.getByRole('button',{name:'Filtrar'}).click();return 'filtro'},'filtro');
await check('/galeria',async()=>{await p.locator('button[aria-haspopup=dialog]').nth(1).click();return 'lightbox'},'lightbox');
await check('/admin',async()=>{const bs=await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0).map(e=>(e.getAttribute('aria-label')||e.textContent).trim().slice(0,30)));console.log('admin buttons',JSON.stringify(bs));await p.getByRole('button',{name:/menu|navega/i}).first().click();return 'admin'},'admin-nav');
await b.close();
