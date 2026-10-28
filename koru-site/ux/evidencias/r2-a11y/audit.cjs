const { chromium } = require('C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright-core');
const axeSrc = require('fs').readFileSync('C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/axe-core/axe.min.js','utf8');
const rotas = ["/","/livro/01","/livro/epilogo","/contos/amara","/biblia/parte-01","/biblia/glossario-de-koru","/mundo","/personagens/temiku","/galeria","/perguntas-ao-mundo","/entrar","/nao-existe","/admin","/admin/texto/livro/01","/admin/arquivo"];
(async()=>{
 const b = await chromium.launch();
 for (const w of [390,1440]) {
  const ctx = await b.newContext({viewport:{width:w,height:w==390?844:900}, hasTouch:w==390});
  const p = await ctx.newPage();
  for (const r of rotas) {
   try {
    await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle',timeout:30000});
    await p.addScriptTag({content:axeSrc});
    const res = await p.evaluate(async()=>{
      const a = await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']});
      const small=[];
      document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=link],[tabindex]:not([tabindex="-1"])').forEach(e=>{
        const rc=e.getBoundingClientRect(); const cs=getComputedStyle(e);
        if(!rc.width||cs.visibility=='hidden'||cs.display=='none')return;
        if(e.closest('p,li>p')&&cs.display=='inline'&&e.tagName=='A')return;
        if(rc.width<43.5||rc.height<43.5) small.push((e.tagName+'.'+(e.className||'').toString().slice(0,40)+' '+Math.round(rc.width)+'x'+Math.round(rc.height)+' "'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,20)+'"'));
      });
      return {v:a.violations.map(v=>v.id+':'+v.impact+':'+v.nodes.length+':'+(v.nodes[0].target.join(' ').slice(0,80))), small, h1:document.querySelectorAll('h1').length, title:document.title, skip:!!document.querySelector('a[href^="#"]'), hs:[...document.querySelectorAll('h1,h2,h3,h4')].map(h=>+h.tagName[1])};
    });
    let skipJumps=0, prev=0; for(const l of res.hs){ if(prev&&l>prev+1)skipJumps++; prev=l;}
    console.log(w,r,'| title:',res.title.slice(0,40),'| h1:',res.h1,'| skipH:',skipJumps,'| viol:',res.v.join(' ; ')||'0','| small:',res.small.length, res.small.slice(0,5).join(' || '));
   } catch(e){console.log(w,r,'ERR',e.message.slice(0,80));}
  }
  await ctx.close();
 }
 await b.close();
})();
