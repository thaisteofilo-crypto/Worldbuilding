const { chromium } = require('../../../../koru-viewer/node_modules/playwright');
(async () => {
  const b = await chromium.launch(); const out = {};
  for (const w of [390, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: 900 } });
    await p.goto('http://localhost:3210/mundo', { waitUntil: 'networkidle' });
    const links = p.locator('section[aria-labelledby] ul li a');
    const n = await links.count(); const nomes = [];
    for (let i = 0; i < n; i++) nomes.push(await links.nth(i).evaluate(a => a.innerText.replace(/\s+/g, ' ').trim()));
    const repetidos = nomes.filter(x => { const t = x.toLowerCase().split(' '); const h = t.length / 2; return t.length % 2 === 0 && t.slice(0, h).join(' ') === t.slice(h).join(' '); });
    const listas = await p.locator('section[aria-labelledby] ul[role=list]').count();
    const epi = nomes.find(x => /pílogo/i.test(x));
    out[w] = { links: n, repetidos, epilogo: epi, ulComRoleList: listas, scrollLateral: await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) };
    await p.locator('a[href="/livro/epilogo"]').first().scrollIntoViewIfNeeded();
    await p.screenshot({ path: __dirname + `/r4-epilogo-${w}.png` });
    await p.close();
  }
  await b.close(); require('fs').writeFileSync(__dirname + '/r4-resultado.json', JSON.stringify(out, null, 2)); console.log(JSON.stringify(out));
})();
