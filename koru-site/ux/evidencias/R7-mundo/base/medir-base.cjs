const { chromium } = require(require('path').resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async () => {
  const b = await chromium.launch();
  for (const w of [320, 390, 768, 1024, 1440]) {
    const h = w <= 390 ? 844 : 900;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto('http://localhost:3210/mundo', { waitUntil: 'networkidle', timeout: 90000 });
    const r = await p.evaluate(() => {
      const de = document.documentElement;
      const y = (sel) => { const e = document.querySelector(sel); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; };
      const sec = (id) => { const e = document.getElementById(id); if (!e) return null; const s = e.closest('section'); const r = s.getBoundingClientRect(); return Math.round(r.height); };
      const main = document.querySelector('main');
      const foc = main ? [...main.querySelectorAll('a,button,input,summary,[tabindex]:not([tabindex="-1"])')].filter(e => e.offsetParent !== null).length : null;
      return { total: de.scrollHeight, telas: +(de.scrollHeight / innerHeight).toFixed(1), hscroll: de.scrollWidth > de.clientWidth,
        yBiblia: y('#biblia'), yPers: y('#personagens'), yRegras: y('#regras'),
        hBiblia: sec('por-onde-comecar'), hPers: sec('personagens'), hRegras: sec('as-13-regras'), focaveisMain: foc };
    });
    console.log(w, JSON.stringify(r));
    await p.close();
  }
  await b.close();
})();
