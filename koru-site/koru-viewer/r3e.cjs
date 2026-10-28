const { chromium } = require('playwright');
const B='http://localhost:3200';
(async()=>{
 const br=await chromium.launch();
 const ctx=await br.newContext({viewport:{width:390,height:844}}); const pg=await ctx.newPage();
 // 500 forced
 await pg.route('**/api/koru-chat',r=>r.fulfill({status:500,body:'boom'}));
 await pg.goto(B+'/perguntas-ao-mundo'); await pg.waitForTimeout(2000);
 await pg.locator('textarea,input:not([type=hidden])').first().fill('teste');
 const t=Date.now(); await pg.getByRole('button',{name:/enviar/i}).click();
 await pg.waitForTimeout(100); console.log('busy@100ms', await pg.getByRole('button',{name:/enviar/i}).evaluate(b=>b.disabled+'|'+b.getAttribute('aria-busy')+'|'+b.innerText));
 await pg.waitForTimeout(1500); console.log(await pg.evaluate(()=>document.querySelector('main')?.innerText.slice(0,400)||document.body.innerText.slice(0,500)));
 await pg.screenshot({path:'C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/ux/evidencias/fluxos-r3/m-erro500.png'});
 // 404 + manutencao + error pages text
 for (const r of ['/nao-existe','/livro/99','/personagens/xyz','/biblia/xx','/manutencao','/entrar']){await pg.unroute('**/api/koru-chat');const x=await pg.goto(B+r);await pg.waitForTimeout(1200);console.log(r,x.status(),(await pg.evaluate(()=>document.body.innerText)).replace(/\n+/g,' | ').slice(0,260))}
 // forbidden terms sweep
 const terms=/\b(draft|published|upload|dashboard|leads?|lorem|em construção|undefined|null|NaN|error|stack|supabase|500|404)\b/i;
 for (const r of ['/','/mundo','/perguntas-ao-mundo','/galeria','/livro/01','/contos/amara','/personagens/temiku','/biblia/parte-00','/entrar']){await pg.goto(B+r);await pg.waitForTimeout(1500);const tx=await pg.evaluate(()=>document.body.innerText);const m=tx.match(new RegExp(terms.source,'gi'));console.log('sweep',r,m?m.slice(0,5):'ok')}
 await br.close();
})();
