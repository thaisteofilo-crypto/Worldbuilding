// R8 · revisão rodada 2 · lente UI: complemento (ordem dos personagens home × /mundo, cor da bolinha,
// sumário, sobreposição da barra flutuante no 1º viewport). Uso: node complemento-ui.cjs
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
const U = 'http://localhost:3210';
(async () => {
  const b = await chromium.launch(); const out = { data: new Date().toISOString(), rodada: 'R8-revisao-r2' };
  for (const w of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } }); const p = await ctx.newPage();
    await p.goto(U + '/', { waitUntil: 'networkidle', timeout: 180000 });
    const home = await p.evaluate(() => [...document.querySelectorAll('#personagens ul > li')].map((l) => { const d = l.querySelector('p > :first-child'); const dd = d && (getComputedStyle(d).backgroundColor !== 'rgba(0, 0, 0, 0)' ? d : d.querySelector('*')); return { href: l.querySelector('a').getAttribute('href'), rot: l.querySelector('p > span:last-child').innerText, cor: dd ? getComputedStyle(dd).backgroundColor : null, dotHTML: d && d.outerHTML.slice(0, 200) }; }));
    await p.goto(U + '/mundo', { waitUntil: 'networkidle', timeout: 180000 }); await p.waitForTimeout(1200);
    const mundo = await p.evaluate(() => { const r = {}; for (const id of ['partes-da-biblia', 'personagens', 'livro']) r[id] = [...document.querySelectorAll(`section[aria-labelledby="${id}"] ul > li`)].map((l) => { const d = l.querySelector('p > :first-child'); const dd = d && (getComputedStyle(d).backgroundColor !== 'rgba(0, 0, 0, 0)' ? d : d.querySelector('*')); return { href: l.querySelector('a').getAttribute('href'), cor: dd ? getComputedStyle(dd).backgroundColor : null }; }); return r; });
    // barra flutuante e 1º card
    const vp = await p.evaluate(() => {
      const li = document.querySelector('section[aria-labelledby="partes-da-biblia"] ul > li'); const R = (e) => e.getBoundingClientRect().toJSON();
      const flut = [...document.querySelectorAll('body *')].filter((e) => { const s = getComputedStyle(e); return s.position === 'fixed' && e.getBoundingClientRect().height > 30 && e.getBoundingClientRect().top > innerHeight / 2 && !e.closest('nextjs-portal'); }).map((e) => ({ tag: e.tagName, txt: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 40), r: R(e) }));
      const cards = [...document.querySelectorAll('section[aria-labelledby="partes-da-biblia"] ul > li')].slice(0, 5).map((l) => ({ h: l.querySelector('h3').innerText, h3: R(l.querySelector('h3')), rot: R(l.querySelector('p')), li: R(l) }));
      const inter = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
      const sobre = []; for (const f of flut) for (const c of cards) for (const k of ['h3', 'rot']) if (c[k].right > 0 && c[k].left < innerWidth && inter(f.r, c[k])) sobre.push({ flut: f.txt, card: c.h, el: k });
      return { primeiroLi: R(li), primeiroH3: R(li.querySelector('h3')), primeiroRot: R(li.querySelector('p')), flutuantes: flut, sobreposicoes: sobre, innerHeight };
    });
    await p.screenshot({ path: path.join(__dirname, 'M8-HIE-01', `viewport1-${w}.png`) });
    // sumário
    let sumario = null;
    const bt = p.getByRole('button', { name: /sumário/i }).first();
    if (await bt.count()) { await bt.click(); await p.waitForTimeout(800); sumario = await p.evaluate(() => [...document.querySelectorAll('[role="dialog"] a, [data-state="open"] a, nav a')].filter((a) => (a.getAttribute('href') || '').includes('#')).map((a) => a.textContent.trim() + ' ' + a.getAttribute('href'))); await p.screenshot({ path: path.join(__dirname, 'M8-HIE-01', `sumario-${w}.png`) }); }
    out[w] = { homePersonagens: home, mundo, vp, sumario };
    await ctx.close();
  }
  fs.writeFileSync(path.join(__dirname, 'M8-CAR-04', 'complemento.json'), JSON.stringify(out, null, 2));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
