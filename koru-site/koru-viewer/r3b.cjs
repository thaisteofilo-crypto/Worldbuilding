const { chromium } = require('playwright');
const AX = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const B='http://localhost:3200';
const SS='C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/ux/evidencias/fluxos-r3/';
require('fs').mkdirSync(SS,{recursive:true});
(async()=>{
 const br=await chromium.launch();
 for (const [name,vp] of [['m',{width:390,height:844}],['d',{width:1440,height:900}]]) {
  const ctx=await br.newContext({viewport:vp,hasTouch:name==='m'}); const pg=await ctx.newPage();
  let taps=0; 
  const R={};
  await pg.goto(B+'/'); await pg.screenshot({path:SS+name+'-home.png'});
  // search from home
  if(name==='m'){
    await pg.getByRole('button',{name:/menu/i}).click(); taps++;
    await pg.waitForTimeout(500); await pg.screenshot({path:SS+name+'-menu.png'});
    R.menu=await pg.evaluate(()=>{const d=document.querySelector('[role=dialog]');if(!d)return null;const cs=getComputedStyle(d);return {bg:cs.backgroundColor,r:cs.borderTopLeftRadius,links:d.querySelectorAll('a').length,inputs:d.querySelectorAll('input').length,groups:d.querySelectorAll('h2,h3,[role=group]').length,pos:d.getBoundingClientRect().top, focus:document.activeElement.tagName}});
    const inp=pg.locator('[role=dialog] input').first();
    await inp.fill('bomi veh'); await pg.waitForTimeout(800); await pg.screenshot({path:SS+name+'-busca.png'});
    R.opts=await pg.evaluate(()=>[...document.querySelectorAll('[role=option]')].map(o=>o.textContent.trim().slice(0,40)));
    R.inpVisible=await inp.evaluate(e=>{const r=e.getBoundingClientRect();return [r.top,r.bottom]});
    R.dvh=await pg.evaluate(()=>{const d=document.querySelector('[role=dialog]');return d.getBoundingClientRect().height+'/'+innerHeight});
    await pg.locator('[role=option]').first().click(); taps++;
  } else {
    await pg.keyboard.press('Control+k'); 
    await pg.waitForTimeout(400);
    R.kdialog=await pg.evaluate(()=>!!document.querySelector('[role=dialog] input, [role=combobox]'));
    await pg.keyboard.type('bomi veh'); await pg.waitForTimeout(800); await pg.screenshot({path:SS+name+'-busca.png'});
    R.opts=await pg.evaluate(()=>[...document.querySelectorAll('[role=option]')].map(o=>o.textContent.trim().slice(0,40)));
    R.axe=null;
    await pg.addScriptTag({content:AX});
    R.axe=await pg.evaluate(async()=>(await axe.run()).violations.map(v=>v.id+':'+v.nodes.length));
    await pg.locator('[role=option]').first().click(); taps++;
  }
  await pg.waitForTimeout(800); R.url=pg.url(); R.taps=taps;
  // empty
  await pg.goto(B+'/');
  if(name==='m'){await pg.getByRole('button',{name:/menu/i}).click(); await pg.locator('[role=dialog] input').first().fill('zzzqq');}
  else {await pg.keyboard.press('/'); await pg.keyboard.type('zzzqq');}
  await pg.waitForTimeout(900); await pg.screenshot({path:SS+name+'-vazio.png'});
  R.vazio=await pg.evaluate(()=>(document.querySelector('[role=dialog]')||document.body).innerText.slice(-200));
  // from reading page
  await pg.goto(B+'/livro/01'); 
  console.log(name,JSON.stringify(R,null,1));
  await ctx.close();
 }
 await br.close();
})();
