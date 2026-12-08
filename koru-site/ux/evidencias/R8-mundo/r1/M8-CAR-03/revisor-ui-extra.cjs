// R8 · revisão r1 · lente UI: cor da bolinha, sumário lateral e comparação de ordem/nome com a home.
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../../koru-viewer/node_modules/playwright'));
const BASEURL = 'http://localhost:3210';
(async () => {
  const b = await chromium.launch(); const out = { data: new Date().toISOString(), rodada: 'R8-revisao-r1' };
  for (const [rota, w] of [['/mundo', 1440], ['/', 1440]]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto(BASEURL + rota, { waitUntil: 'networkidle', timeout: 180000 }); await p.waitForTimeout(1500);
    out[rota] = await p.evaluate(() => {
      const trilho = (sec) => [...sec.querySelectorAll('ul > li')].map((li) => {
        const dot = li.querySelector('[data-slot="character-dot"]');
        const inner = dot ? [...dot.querySelectorAll('*')].concat(dot).find((e) => { const bg = getComputedStyle(e).backgroundColor; return bg !== 'rgba(0, 0, 0, 0)'; }) : null;
        return { href: li.querySelector('a').getAttribute('href'), nome: li.querySelector('h3').innerText.trim(), rotulo: li.querySelector('p').innerText.trim(), cor: inner ? getComputedStyle(inner).backgroundColor : null, classe: inner ? inner.getAttribute('class') + ' style=' + inner.getAttribute('style') : null };
      });
      const secs = {}; document.querySelectorAll('main section[aria-labelledby]').forEach((s) => { if (s.querySelector('ul > li h3')) secs[s.getAttribute('aria-labelledby')] = trilho(s); });
      const sumario = [...document.querySelectorAll('a[href^="#"], [data-sumario] a, nav a')].filter((a) => /^#/.test(a.getAttribute('href') || '')).map((a) => ({ t: a.textContent.trim(), href: a.getAttribute('href') }));
      return { secs, sumario };
    });
    if (rota === '/mundo') {
      const bt = p.getByRole('button', { name: /sumário/i }).first();
      if (await bt.count()) { await bt.click(); await p.waitForTimeout(800); out.sumarioAberto = await p.evaluate(() => [...document.querySelectorAll('[role="dialog"] a, [data-state="open"] a')].map((a) => ({ t: a.textContent.trim(), href: a.getAttribute('href') }))); await p.screenshot({ path: path.join(__dirname, '..', 'M8-HIE-01', 'sumario-1440.png') }); }
    }
    await p.close();
  }
  fs.writeFileSync(path.join(__dirname, 'extra.json'), JSON.stringify(out, null, 2));
  await b.close();
})();
