// R8 · revisão rodada 3 · M8-PAR-01/02: 1 clique por card dos 3 trilhos, URL final = href, status 200.
// Uso: node toques-r3.cjs <largura>  (390 ou 1440). Grava M8-PAR-01/toques-<w>.json a cada card.
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
const U = 'http://localhost:3210';
const W = +process.argv[2] || 390;
const TR = ['partes-da-biblia', 'personagens', 'livro'];
const OUT = path.join(__dirname, 'M8-PAR-01'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  let ctx = await b.newContext({ viewport: { width: W, height: W === 390 ? 844 : 900 } });
  let p = await ctx.newPage();
  const res = { data: new Date().toISOString(), rodada: 'R8-revisao-r3', largura: W, primeiroBiblia: null, livroOrdem: null, cliques: [] };
  const grava = () => fs.writeFileSync(path.join(OUT, `toques-${W}.json`), JSON.stringify(res, null, 1));
  const abrir = async () => {
    for (let t = 0; t < 3; t++) {
      try { await p.goto(U + '/mundo', { waitUntil: 'domcontentloaded', timeout: 90000 }); await p.locator('section[aria-labelledby="livro"] ul > li').first().waitFor({ timeout: 60000 }); return; }
      catch (e) { await ctx.close().catch(() => {}); ctx = await b.newContext({ viewport: { width: W, height: W === 390 ? 844 : 900 } }); p = await ctx.newPage(); }
    }
  };
  await abrir(); await p.waitForTimeout(1500);
  res.primeiroBiblia = await p.evaluate(() => { const a = document.querySelector('section[aria-labelledby="partes-da-biblia"] ul > li a'); const li = a.closest('li'); const r = li.getBoundingClientRect(); const ra = a.getBoundingClientRect(); const im = li.querySelector('.aspect-square').getBoundingClientRect();
    return { href: a.getAttribute('href'), liTop: r.top, liBottom: r.bottom, aTop: ra.top, aBottom: ra.bottom, aLeft: ra.left, aRight: ra.right, imgTop: im.top, innerHeight, innerWidth, scrollY }; });
  res.livroOrdem = await p.evaluate(() => [...document.querySelectorAll('section[aria-labelledby="livro"] ul > li a')].map((a) => a.getAttribute('href')));
  await p.screenshot({ path: path.join(OUT, `primeiro-viewport-${W}.png`) });
  grava();
  for (const id of TR) {
    const n = await p.locator(`section[aria-labelledby="${id}"] ul > li`).count();
    for (let i = 0; i < n; i++) {
      if (res.cliques.length) { await abrir(); await p.waitForTimeout(500); }
      const a = p.locator(`section[aria-labelledby="${id}"] ul > li`).nth(i).locator('a');
      const href = await a.getAttribute('href');
      // traz o card para a vista pelo próprio trilho (equivale ao deslize/seta, que não conta como toque)
      await a.evaluate((el) => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
      await p.waitForTimeout(300);
      let status = null;
      const respP = p.waitForResponse((r) => new URL(r.url()).pathname === href || (r.url().includes(href) && r.url().includes('_rsc')), { timeout: 60000 }).catch(() => null);
      try { await a.click({ timeout: 20000 }); } catch (e) { res.cliques.push({ trilho: id, i, href, erro: String(e).slice(0, 120) }); grava(); continue; }
      await p.waitForURL((u) => u.pathname === href, { timeout: 60000 }).catch(() => {});
      const resp = await respP; status = resp ? resp.status() : null;
      const fin = new URL(p.url()).pathname;
      res.cliques.push({ trilho: id, i, href, final: fin, ok: fin === href, status });
      grava();
    }
  }
  // status HTTP direto de cada destino
  res.statusHttp = {};
  for (const c of res.cliques) { const r = await ctx.request.get(U + c.href, { maxRedirects: 0, timeout: 90000 }).catch(() => null); res.statusHttp[c.href] = r ? r.status() : null; }
  grava();
  await b.close();
  console.log('ok', res.cliques.length, res.cliques.filter((c) => c.ok).length);
})().catch((e) => { console.error(e); process.exit(1); });
