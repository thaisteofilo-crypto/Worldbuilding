import { chromium } from 'playwright';
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:390,height:844}});
const p=await ctx.newPage();
for(const r of ["/entrar","/admin","/admin/texto/livro/01","/admin/texto/novo","/admin/arquivo","/admin/arquivo/home","/admin/arquivo/imagens/capa","/admin/arquivo/conversas","/admin/arquivo/cadastros","/admin/arquivo/configuracoes","/admin/leitoras","/galeria","/mundo","/perguntas-ao-mundo"]){
 await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle'});
 const f=await p.evaluate(()=>[...document.querySelectorAll('input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select')].filter(e=>e.getBoundingClientRect().width>0).map(e=>{const l=(e.labels&&e.labels.length)||e.getAttribute('aria-label')||e.getAttribute('aria-labelledby');return {fs:parseFloat(getComputedStyle(e).fontSize),lab:!!l,vis:!!(e.labels&&[...e.labels].some(x=>x.getBoundingClientRect().width>0)),ac:e.autocomplete||e.getAttribute('autocomplete'),t:e.type,n:e.name||e.id}}));
 console.log(r,JSON.stringify(f.map(x=>`${x.t}/${x.fs}/lab=${x.lab}/vis=${x.vis}/ac=${x.ac}`)));
}
await p.goto('http://localhost:3200/entrar',{waitUntil:'networkidle'});
await p.fill('#email','xx');await p.locator('#senha').focus();await p.waitForTimeout(300);
console.log('blur err', await p.evaluate(()=>{const e=document.querySelector('#email');const d=e.getAttribute('aria-describedby');return {d,inv:e.getAttribute('aria-invalid'),txt:d&&d.split(' ').map(i=>document.getElementById(i)?.textContent+'|'+document.getElementById(i)?.getAttribute('role')).join(';')}}));
await p.click('button[type=submit]');await p.waitForTimeout(300);
console.log('focus after submit',await p.evaluate(()=>document.activeElement.id));
await b.close();
