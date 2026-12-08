// R8 · revisão rodada 3 · lente UI · complemento: sumário, bolinhas, home × /mundo, hover, pontuação, 5 segundos.
// Uso: node complemento-ui-r3.cjs (servidor dev em http://localhost:3210). Saída em r3/<ID>/.
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
const U = 'http://localhost:3210';
const dir = (id) => { const d = path.join(__dirname, id); fs.mkdirSync(d, { recursive: true }); return d; };
const salvar = (id, nome, obj) => fs.writeFileSync(path.join(dir(id), nome), JSON.stringify({ data: new Date().toISOString(), rodada: 'R8-revisao-r3', ...obj }, null, 2));

const CARDS = (sel) => [...document.querySelectorAll(sel)].map((li) => {
  const p = li.querySelector('p'); const dot = p && p.querySelector('[data-slot="character-dot"], span');
  // a bolinha real: o 1º descendente com fundo não transparente dentro do p
  let cor = null; if (p) for (const e of p.querySelectorAll('*')) { const bg = getComputedStyle(e).backgroundColor; if (bg && bg !== 'rgba(0, 0, 0, 0)') { cor = bg; break; } }
  return { href: li.querySelector('a')?.getAttribute('href'), nome: li.querySelector('h3')?.innerText.trim(), rotulo: p?.innerText.trim(), cor };
});

(async () => {
  const b = await chromium.launch();
  const out = {};
  for (const w of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } });
    const p = await ctx.newPage();
    // ---- home ----
    await p.goto(U + '/', { waitUntil: 'networkidle', timeout: 180000 }); await p.waitForTimeout(1200);
    const home = await p.evaluate((CARDSsrc) => {
      const CARDS = eval(CARDSsrc);
      const secs = [...document.querySelectorAll('main section[aria-labelledby]')].map((s) => ({ id: s.getAttribute('aria-labelledby'), h2: document.getElementById(s.getAttribute('aria-labelledby'))?.innerText.trim(), cards: null }));
      const res = {};
      for (const s of secs) res[s.id] = { h2: s.h2, cards: CARDS(`section[aria-labelledby="${s.id}"] ul > li`) };
      const setas = [...document.querySelectorAll('main section[aria-labelledby] header button')].map((bt) => { const r = bt.getBoundingClientRect(); return { vis: r.width > 0 && getComputedStyle(bt).visibility !== 'hidden' }; });
      return { secoes: res, setasVisiveis: setas.filter((x) => x.vis).length, setasTotal: setas.length };
    }, CARDS.toString());
    const sh = p.locator('#personagens section').first();
    if (await sh.count()) { await sh.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await sh.screenshot({ path: path.join(dir('M8-CAR-01'), `home-personagens-${w}.png`) }); }
    // ---- mundo ----
    await p.goto(U + '/mundo', { waitUntil: 'networkidle', timeout: 180000 }); await p.waitForTimeout(1500);
    const mundo = await p.evaluate((CARDSsrc) => {
      const CARDS = eval(CARDSsrc); const r = {};
      for (const id of ['partes-da-biblia', 'personagens', 'livro']) r[id] = CARDS(`section[aria-labelledby="${id}"] ul > li`);
      const pont = [];
      document.querySelectorAll('main h1, main h2, main h3, main li p').forEach((e) => { const t = e.innerText.trim(); if (/[.!]$/.test(t)) pont.push({ tag: e.tagName, t: t.slice(-40) }); });
      const ledes = [...document.querySelectorAll('main p')].filter((e) => !e.closest('li') && !e.closest('details') && e.innerText.trim().length > 30).map((e) => ({ t: e.innerText.trim().slice(-50), ponto: /[.!?…]$/.test(e.innerText.trim()) }));
      const h1 = document.querySelector('h1'); const h1r = h1.getBoundingClientRect();
      const h2b = document.getElementById('partes-da-biblia').getBoundingClientRect();
      const lede = h1.parentElement.parentElement.querySelector('p');
      // sumário: qualquer link/botão que aponte para #ids dos blocos
      const sum = [...document.querySelectorAll('a[href*="#"], button[data-alvo]')].filter((a) => /#(partes-da-biblia|personagens|livro|as-13-regras)$/.test(a.getAttribute('href') || '')).map((a) => { const rr = a.getBoundingClientRect(); return { t: a.textContent.trim(), href: a.getAttribute('href'), vis: rr.width > 0 && rr.height > 0 }; });
      const headings = [...document.querySelectorAll('main h1, main h2, main h3')].map((e) => e.tagName);
      return { cards: r, pontuacaoProibida: pont, ledes, alinhamento: { h1Left: h1r.left, h2BibliaLeft: h2b.left }, sumarioDom: sum, nHeadings: headings.length };
    }, CARDS.toString());
    // sumário em 390: abrir o botão flutuante
    let sumarioAberto = null;
    const bt = p.getByRole('button', { name: /sumário/i }).first();
    if (await bt.count() && await bt.isVisible()) {
      try { await bt.click({ timeout: 8000 }); } catch (e) { await bt.click({ force: true, timeout: 8000 }).catch(() => {}); } await p.waitForTimeout(800);
      sumarioAberto = await p.evaluate(() => [...document.querySelectorAll('[role="dialog"] a, [data-state="open"] a')].map((a) => ({ t: a.textContent.trim(), href: a.getAttribute('href') })));
      await p.screenshot({ path: path.join(dir('M8-HIE-01'), `sumario-aberto-${w}.png`) });
      await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    }
    // hover no 2º card e na seta
    await p.goto(U + '/mundo', { waitUntil: 'networkidle', timeout: 180000 }); await p.waitForTimeout(1200);
    const li2 = p.locator('section[aria-labelledby="partes-da-biblia"] ul > li').nth(1);
    const antes = await li2.evaluate((l) => ({ t: getComputedStyle(l.querySelector('a')).transform, sh: getComputedStyle(l.querySelector('a')).boxShadow, imgT: getComputedStyle(l.querySelector('.aspect-square')).transform }));
    if (w === 1440) { await li2.hover(); await p.waitForTimeout(500); }
    const depois = await li2.evaluate((l) => ({ t: getComputedStyle(l.querySelector('a')).transform, sh: getComputedStyle(l.querySelector('a')).boxShadow, imgT: getComputedStyle(l.querySelector('.aspect-square')).transform, h3wght: getComputedStyle(l.querySelector('h3 .wght-hover') || l.querySelector('h3')).fontVariationSettings }));
    if (w === 1440) await p.locator('section[aria-labelledby="partes-da-biblia"]').screenshot({ path: path.join(dir('M8-HEU-01'), `hover-card-${w}.png`) });
    // 1º viewport para o teste dos 5 segundos
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
    await p.screenshot({ path: path.join(dir('M8-HIE-01'), `cinco-segundos-${w}.png`) });
    const s = p.locator('section[aria-labelledby="personagens"]'); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    await s.screenshot({ path: path.join(dir('M8-CAR-01'), `mundo-personagens-${w}.png`) });
    out[w] = { home, mundo, sumarioAberto, hover: { antes, depois } };
    await ctx.close();
  }
  await b.close();
  salvar('M8-CAR-01', 'complemento.json', out);
  console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
