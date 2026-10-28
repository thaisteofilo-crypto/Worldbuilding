const { chromium } = require('playwright');
const AX = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const B='http://localhost:3200';
const SS='C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/ux/evidencias/fluxos-r3/';
(async()=>{
 const br=await chromium.launch();
 for (const [name,vp] of [['m',{width:390,height:844}],['d',{width:1440,height:900}]]) {
  const ctx=await br.newContext({viewport:vp,hasTouch:name==='m'}); const pg=await ctx.newPage();
  const R={};
  // slash shortcut
  await pg.goto(B+'/'); await pg.waitForTimeout(500);
  await pg.keyboard.press('/'); await pg.waitForTimeout(300);
  R.slash=await pg.evaluate(()=>!!document.querySelector('[role=dialog]'));
  await pg.keyboard.press('Escape');
  // search latency p95
  const lat=[];const terms=['bomi','amara','oruku','akwu','temiku','isilo','luz','memória','kairo','ariku'];
  for(let i=0;i<50;i++){const t=terms[i%10]+(i>=10?String.fromCharCode(97+i%5):'');const s=Date.now();await pg.request.get(B+'/api/search?q='+encodeURIComponent(t));lat.push(Date.now()-s)}
  lat.sort((a,b)=>a-b);R.p95=lat[47];R.p50=lat[25];
  // biblia partes
  const links=await (async()=>{await pg.goto(B+'/mundo');return pg.evaluate(()=>[...document.querySelectorAll('a[href^="/biblia/"]')].map(a=>a.getAttribute('href')))})();
  R.biblia=[];
  for(const l of [...new Set(links)]){await pg.goto(B+l);R.biblia.push(await pg.evaluate((l)=>{const tb=[...document.querySelectorAll('table')];return {l,sw:document.documentElement.scrollWidth-innerWidth,tables:tb.length,unwrapped:tb.filter(t=>!t.closest('[role=region][aria-label][tabindex="0"]')).length,thNoScope:[...document.querySelectorAll('table th')].filter(h=>!h.getAttribute('scope')).length,next:!![...document.querySelectorAll('a')].find(a=>/próxim/i.test(a.textContent)),toc:!!document.querySelector('nav[aria-label*="umário" i],details')}},l))}
  // perguntas
  await pg.goto(B+'/perguntas-ao-mundo'); await pg.screenshot({path:SS+name+'-perguntas.png',fullPage:true});
  R.perg=await pg.evaluate(()=>{const t=document.querySelector('main').innerText;return {digits:(t.match(/\d+/g)||[]).slice(0,8),ta:!!document.querySelector('textarea,input[type=text],input:not([type])'),sum:document.querySelectorAll('summary,[aria-expanded]').length,body:t.slice(0,300)}});
  await pg.addScriptTag({content:AX}); R.axePerg=await pg.evaluate(async()=>(await axe.run()).violations.map(v=>v.id+':'+v.nodes.length));
  console.log(name,JSON.stringify(R));
  await ctx.close();
 }
 await br.close();
})();
