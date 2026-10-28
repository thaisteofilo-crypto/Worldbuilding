const { chromium } = require('playwright');
const AX = require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8');
const B='http://localhost:3200';
(async()=>{
 const br=await chromium.launch();
 for (const [name,vp] of [['m',{width:390,height:844}],['d',{width:1440,height:900}]]) {
  const ctx=await br.newContext({viewport:vp,hasTouch:name==='m'}); const pg=await ctx.newPage();
  const out={};
  // NAV
  await pg.goto(B+'/'); 
  out.homeHeader=await pg.evaluate(()=>{const h=document.querySelector('header');return {links:[...h.querySelectorAll('a')].map(a=>a.textContent.trim()+'|'+a.getAttribute('href')+'|'+a.getAttribute('aria-current')), btns:[...h.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')||b.textContent.trim())}});
  // italic anywhere
  out.italics=await pg.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).fontStyle==='italic').length);
  // aria-current per route
  const routes=['/','/mundo','/perguntas-ao-mundo','/galeria','/livro','/contos','/pesquisar'];
  out.ac={};
  for(const r of routes){const resp=await pg.goto(B+r);out.ac[r]=[resp.status(), await pg.evaluate(()=>[...document.querySelectorAll('[aria-current]')].map(a=>a.getAttribute('href')+':'+a.getAttribute('aria-current')).join(','))]}
  // mundo focusables
  await pg.goto(B+'/mundo');
  out.mundoFoc=await pg.evaluate(()=>[...document.querySelectorAll('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(e=>e.offsetParent!==null&&!e.disabled).length);
  out.mundoScroll=await pg.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
  out.mundoCarousel=await pg.evaluate(()=>!!document.querySelector('[class*=carousel],[class*=embla],[class*=swiper]'));
  // axe
  await pg.addScriptTag({content:AX});
  out.axeMundo=await pg.evaluate(async()=>(await axe.run()).violations.map(v=>v.id+':'+v.nodes.length));
  console.log(name,JSON.stringify(out,null,1));
  await ctx.close();
 }
 await br.close();
})();
