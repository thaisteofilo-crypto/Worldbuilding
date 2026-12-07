const path=require('path');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async () => {
  const b = await chromium.launch();
  const larguras = process.argv[2] ? process.argv[2].split(',').map(Number) : [320,390,768,1024,1440];
  for (const w of larguras) {
    const h = w <= 390 ? 844 : 900;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const erros=[]; p.on('console', m => { if (m.type()==='error') erros.push(m.text().slice(0,160)) });
    await p.goto('http://localhost:3210/mundo' + (process.env.HASH||''), { waitUntil: 'networkidle', timeout: 120000 });
    // O dev (Turbopack) não regenera o CSS das classes novas: injeta o globals compilado agora.
    if (process.env.INJETAR) { await p.addStyleTag({ path: path.join(__dirname, 'globals-compilado.css') }); await p.waitForTimeout(300); }
    const r = await p.evaluate(() => {
      const de = document.documentElement;
      const y = (sel) => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; };
      const main = document.querySelector('main');
      const foc = [...main.querySelectorAll('a,button,input,summary,[tabindex]:not([tabindex="-1"])')].filter(e => e.offsetParent !== null).length;
      const man = document.querySelector('[data-destaque]'); const mb = man && man.getBoundingClientRect();
      const regras=[...document.querySelectorAll('#regras li[id^=regra-] [data-slot=card]')].map(c=>Math.round(c.getBoundingClientRect().height));
      const partes=[...document.querySelectorAll('[data-slot=biblia-cards] [data-slot=card]')].map(c=>Math.round(c.getBoundingClientRect().height));
      return { total: de.scrollHeight, telas: +(de.scrollHeight / innerHeight).toFixed(2), hscroll: de.scrollWidth > de.clientWidth,
        yBiblia: y('#biblia'), yRegras: y('#regras'), yPers: y('#personagens'), manifestoBottom: mb && Math.round(mb.bottom), innerHeight,
        focaveisMain: foc, regrasMax: Math.max(...regras), regras: regras.join(','), partes: partes.join(',') };
    });
    console.log(w, JSON.stringify(r), erros.length? 'ERROS:'+erros.join(' | '):'');
    if (w===390||w===1440) await p.screenshot({ path: path.join(__dirname, `mundo-${w}-full.png`), fullPage: true });
    if (w===390||w===1440) await p.screenshot({ path: path.join(__dirname, `mundo-${w}-viewport.png`) });
    await p.close();
  }
  await b.close();
})();
