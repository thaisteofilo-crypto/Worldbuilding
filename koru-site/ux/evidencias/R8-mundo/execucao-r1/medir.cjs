const { chromium } = require('D:/Thaís/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright');
const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const [w,h] of [[320,700],[390,844],[576,900],[768,1024],[992,900],[1024,900],[1200,900],[1440,900]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const erros = []; p.on('console', m => { if (m.type()==='error') erros.push(m.text().slice(0,200)); }); p.on('pageerror', e => erros.push(String(e).slice(0,200)));
    await p.goto('http://localhost:3210/mundo', { waitUntil: 'networkidle', timeout: 120000 }); await p.waitForTimeout(800);
    out[w] = await p.evaluate(() => {
      const r = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { x: +b.x.toFixed(2), y: +(b.y+scrollY).toFixed(2), w: +b.width.toFixed(2), h: +b.height.toFixed(2), bottom: +(b.bottom+scrollY).toFixed(2) }; };
      const bloco = id => { const h2 = document.getElementById(id); if (!h2) return null; const sec = h2.closest('section') || h2.parentElement; const lis = [...sec.querySelectorAll('ul li')];
        const li = lis[0]; const img = li?.querySelector('.aspect-square'); const h3 = li?.querySelector('h3'); const p = li?.querySelector('p');
        return { h2: r(h2), n: lis.length, card: r(li), img: r(img), gapImgH3: img&&h3 ? +(h3.getBoundingClientRect().top - img.getBoundingClientRect().bottom).toFixed(2):null, gapH3P: h3&&p? +(p.getBoundingClientRect().top - h3.getBoundingClientRect().bottom).toFixed(2):null, h3fs: h3?getComputedStyle(h3).fontSize:null, rotulos: lis.slice(0,3).map(l=>l.querySelector('p')?.textContent.trim()), titulos: lis.map(l=>l.querySelector('h3')?.textContent.trim()) }; };
      const ids = [...document.querySelectorAll('[id]')].map(e=>e.id); const dup = ids.filter((x,i)=>ids.indexOf(x)!==i);
      const main = document.querySelector('main'); const tab = main ? [...main.querySelectorAll('a[href],button,input,[tabindex]')].filter(e=>e.tabIndex>=0 && !e.disabled && e.offsetParent!==null).length : null;
      const h2s = [...document.querySelectorAll('main h2')].map(h=>h.textContent.trim());
      return { scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth, scrollH: document.documentElement.scrollHeight, biblia: bloco('partes-da-biblia'), personagens: bloco('personagens'), livro: bloco('livro'), regras: r(document.getElementById('as-13-regras')), dup, tab, h2s };
    });
    out[w].erros = erros; await p.close();
  }
  fs.writeFileSync('mundo.json', JSON.stringify(out, null, 1)); await b.close();
  for (const w in out) { const o = out[w]; console.log(w, 'hscroll', o.scrollW>o.clientW, 'H', o.scrollH, 'bib1', o.biblia?.card && [o.biblia.card.x,o.biblia.card.w,o.biblia.card.bottom], 'per1', o.personagens?.card && [o.personagens.card.x,o.personagens.card.w], 'liv', o.livro?.n, 'dup', o.dup.join(','), 'tab', o.tab, 'err', o.erros.length, 'gaps', o.biblia?.gapImgH3, o.biblia?.gapH3P, o.biblia?.h3fs); }
  console.log(JSON.stringify(out[1440].h2s), JSON.stringify(out[1440].biblia.rotulos), JSON.stringify(out[1440].livro?.titulos));
})();
