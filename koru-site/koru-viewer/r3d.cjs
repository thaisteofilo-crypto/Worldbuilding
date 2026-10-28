const { chromium } = require('playwright');
const AX = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const B='http://localhost:3200';
const SS='C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/ux/evidencias/fluxos-r3/';
(async()=>{
 const br=await chromium.launch();
 for (const [name,vp] of [['m',{width:390,height:844}],['d',{width:1440,height:900}]]) {
  const ctx=await br.newContext({viewport:vp,hasTouch:name==='m'}); const pg=await ctx.newPage();
  const R={};
  await pg.goto(B+'/mundo'); await pg.waitForSelector('text=Personagens'); await pg.waitForTimeout(1500);
  R.mundoFoc=await pg.evaluate(()=>[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e=>e.offsetParent!==null&&!e.disabled).length);
  R.sw=await pg.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
  await pg.screenshot({path:SS+name+'-mundo.png',fullPage:true});
  await pg.addScriptTag({content:AX}); R.axeMundo=await pg.evaluate(async()=>(await axe.run()).violations.map(v=>v.id+':'+v.nodes.length));
  await pg.goto(B+'/perguntas-ao-mundo'); await pg.waitForTimeout(2500);
  await pg.screenshot({path:SS+name+'-perguntas.png',fullPage:true});
  R.perg=await pg.evaluate(()=>{const t=document.body.innerText;return {digits:(t.match(/\d+/g)||[]),n:document.querySelectorAll('details,[aria-expanded]').length,t:t.slice(0,700)}});
  R.cls=null;
  // ask taps
  const ta=pg.locator('textarea,input:not([type=hidden])').first(); let taps=0;
  await ta.click(); taps++; await ta.fill('O que é Bomi Veh?');
  const reqs=[]; pg.on('request',r=>{if(r.method()==='POST')reqs.push(r.url())});
  const btn=pg.getByRole('button',{name:/enviar|perguntar/i}).first(); 
  R.btnDisabledBefore=await btn.isDisabled().catch(()=>'x');
  await btn.click(); taps++; await btn.click({timeout:300}).catch(()=>{});
  await pg.waitForTimeout(150); await pg.screenshot({path:SS+name+'-enviando.png'});
  await pg.waitForTimeout(3500); await pg.screenshot({path:SS+name+'-enviado.png'});
  R.taps=taps; R.posts=reqs; R.after=await pg.evaluate(()=>document.body.innerText.slice(0,600));
  console.log(name,JSON.stringify(R,null,1));
  await ctx.close();
 }
 await br.close();
})();
