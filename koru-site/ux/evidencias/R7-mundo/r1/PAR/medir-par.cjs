const path=require('path');
const fs=require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../../koru-viewer/node_modules/playwright'));
const OUT=path.resolve(__dirname,'..');
const URL='http://localhost:3210/mundo';
(async () => {
  const b = await chromium.launch();
  const res={};
  for (const [w,h] of [[390,844],[1440,900],[768,900],[320,844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const erros=[]; p.on('console', m => { if (m.type()==='error') erros.push(m.text().slice(0,160)) });
    await p.goto(URL, { waitUntil: 'networkidle', timeout: 120000 });
    await p.waitForTimeout(500);
    const r = await p.evaluate(() => {
      const de=document.documentElement, main=document.querySelector('main');
      const abs=e=>{const b=e.getBoundingClientRect();return {top:Math.round(b.top+scrollY),bottom:Math.round(b.bottom+scrollY),h:Math.round(b.height),w:Math.round(b.width),left:Math.round(b.left)}};
      const q=s=>document.querySelector(s);
      const man=q('[data-destaque]');
      const vis=e=>e.offsetParent!==null || e.getClientRects().length>0;
      const foc=[...main.querySelectorAll('a,button,input,summary,select,textarea,[tabindex]:not([tabindex="-1"])')].filter(vis);
      const partes=[...document.querySelectorAll('[data-slot=biblia-cards] [data-slot=card]')];
      const regras=[...document.querySelectorAll('#regras li[id^=regra-]')];
      const txtNodes=el=>{const out=[];const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let n;while(n=tw.nextNode()){const t=n.textContent.trim();if(!t)continue;let p=n.parentElement,hidden=false;while(p&&p!==el){if(p.classList.contains('sr-only')||p.closest('details:not([open]) > :not(summary)')){hidden=true;break}p=p.parentElement}if(!hidden)out.push(t)}return out};
      const meta=/(\bmin\b|minutos?|palavras|\d+\s*%|Parte \d+ de|\d{1,2}\/\d{1,2}\/\d{2,4}|\bnovo\b|lido)/i;
      const partesInfo=partes.map(c=>({t:txtNodes(c),links:c.querySelectorAll('a').length,h:Math.round(c.getBoundingClientRect().height),meta:meta.test(c.innerText)}));
      const regrasInfo=regras.map(li=>({id:li.id,t:txtNodes(li),foc:[...li.querySelectorAll('a,button,summary')].length,h:Math.round(li.getBoundingClientRect().height),meta:meta.test(li.innerText.replace(/^\d{2}/,''))}));
      // hrefs duplicados no main (fora do FimDeTexto)
      const fim=main.querySelector('[data-slot=fim-de-texto], footer, [data-fim]');
      const hrefs={};[...main.querySelectorAll('a[href]')].filter(vis).forEach(a=>{if(fim&&fim.contains(a))return;const k=a.getAttribute('href');(hrefs[k]=hrefs[k]||[]).push({txt:a.innerText.trim().slice(0,40),y:abs(a).top})});
      const dup=Object.fromEntries(Object.entries(hrefs).filter(([k,v])=>v.length>1));
      const botoesCards=[...main.querySelectorAll('[data-slot=card] a, [data-slot=card] button')].filter(a=>/^(ler|abrir|ver mais|leia)/i.test(a.innerText.trim())).length;
      const comecarBtn=[...main.querySelectorAll('a,button')].filter(a=>/Começar/i.test(a.innerText)).map(a=>a.innerText.trim());
      // ordem das seções
      const secs=[...main.querySelectorAll('section')].map(s=>s.id||s.getAttribute('aria-labelledby'));
      // grupos
      const bc=q('[data-slot=biblia-cards]');
      const gruposEls=bc?[...bc.children]:[];
      const grupos=gruposEls.map(g=>({rot:g.querySelector('p')?.innerText,top:abs(g).top,bottom:abs(g).bottom}));
      const gapGrupos=grupos.slice(1).map((g,i)=>g.top-grupos[i].bottom);
      const ul=bc&&bc.querySelector('ul');const gapCards=ul?getComputedStyle(ul).rowGap:null;
      const lis=ul?[...ul.children].map(abs):[];
      const body=main.innerText;
      const orient=(body.match(/qualquer ordem/gi)||[]).length;
      const outras=/Outras partes/.test(body);
      const busca=[...main.querySelectorAll('input[type=search],input,button')].filter(e=>/busca|buscar|pesquis/i.test((e.getAttribute('aria-label')||'')+e.innerText+(e.placeholder||'')));
      const buscaY=busca.map(abs).map(x=>x.top);
      const buscarExtra=[...main.querySelectorAll('button')].filter(b=>/^buscar$/i.test(b.innerText.trim())).length;
      const h1=q('main h1')||q('h1');
      const lede=h1?.parentElement?.querySelector('p');
      const regrasCols=getComputedStyle(q('#regras ol')||document.body).gridTemplateColumns;
      return {innerHeight, total:de.scrollHeight, telas:+(de.scrollHeight/innerHeight).toFixed(2), hscroll:de.scrollWidth>de.clientWidth,
        yBiblia:q('#biblia')&&abs(q('#biblia')).top, yRegras:q('#regras')&&abs(q('#regras')).top, regrasTelas:q('#regras')&&+(abs(q('#regras')).top/innerHeight).toFixed(2),
        yPers:q('#personagens')&&abs(q('#personagens')).top,
        manifesto: man&&{...abs(man), viewportBottom:Math.round(man.getBoundingClientRect().bottom), cabe: man.getBoundingClientRect().bottom<=innerHeight},
        focaveisMain:foc.length, focLista:foc.map(e=>e.tagName+':'+(e.innerText||e.getAttribute('aria-label')||'').trim().slice(0,25)),
        nPartes:partes.length, partesInfo, nRegras:regras.length, regrasInfo, dup, botoesCards, comecarBtn, secs, grupos, gapGrupos, gapCards, lisGrid:lis.slice(0,4),
        orient, outras, buscaY, nBusca:busca.length, buscarExtra, h1:h1&&{txt:h1.innerText,...abs(h1)}, lede:lede&&lede.innerText, regrasCols};
    });
    r.erros=erros;
    res[w]=r;
    fs.mkdirSync(path.join(OUT,'M7-PAR-03'),{recursive:true});fs.mkdirSync(path.join(OUT,'M7-HIE-01'),{recursive:true});
    if (w===390||w===1440){
      await p.screenshot({ path: path.join(OUT,'M7-PAR-03',`full-${w}.png`), fullPage: true });
      await p.screenshot({ path: path.join(OUT,'M7-HIE-01',`viewport-${w}.png`) });
    }
    await p.close();
  }
  fs.writeFileSync(path.join(__dirname,'medidas.json'),JSON.stringify(res,null,1));
  await b.close();
})();
