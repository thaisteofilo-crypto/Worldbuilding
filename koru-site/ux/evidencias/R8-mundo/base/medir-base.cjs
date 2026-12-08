// R8-E0 · medidas de base da /mundo e do card da home (commit c9ad642). Uso: node medir-base.cjs [saida-dir]
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : __dirname;
const URL = 'http://localhost:3210';
(async () => {
  const b = await chromium.launch();
  const mundo = { data: new Date().toISOString(), larguras: {} };
  for (const w of [320, 390, 768, 1024, 1440]) {
    const h = w <= 390 ? 844 : 900;
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(URL + '/mundo', { waitUntil: 'networkidle', timeout: 120000 });
    await p.waitForTimeout(800);
    const r = await p.evaluate(() => {
      const de = document.documentElement;
      const secs = [...document.querySelectorAll('main section')].filter(s => !s.parentElement.closest('main section')).map(s => ({ id: s.id || null, label: s.getAttribute('aria-labelledby'), y: Math.round(s.getBoundingClientRect().top + scrollY), h: Math.round(s.getBoundingClientRect().height) }));
      const h2 = [...document.querySelectorAll('main h2')].map(e => ({ t: e.textContent.trim(), y: Math.round(e.getBoundingClientRect().top + scrollY), telas: +((e.getBoundingClientRect().top + scrollY) / innerHeight).toFixed(2) }));
      return { scrollHeight: de.scrollHeight, telas: +(de.scrollHeight / innerHeight).toFixed(2), hscroll: de.scrollWidth - de.clientWidth, secoes: secs, h2 };
    });
    // paradas de Tab no main
    await p.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
    const paradas = []; let dentro = false;
    for (let i = 0; i < 120; i++) {
      await p.keyboard.press('Tab');
      const info = await p.evaluate(() => { const a = document.activeElement; const m = document.querySelector('main'); return { emMain: !!(m && m.contains(a)), tag: a.tagName, txt: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 50), href: a.getAttribute('href') }; });
      if (info.emMain) { dentro = true; paradas.push(info); } else if (dentro) break;
    }
    r.paradasTab = paradas.length; r.paradas = paradas;
    mundo.larguras[w] = r;
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'mundo.json'), JSON.stringify(mundo, null, 2));

  // card da home
  const card = { data: mundo.data, larguras: {} };
  for (const w of [390, 576, 768, 992, 1200, 1440]) {
    const p = await b.newPage({ viewport: { width: w, height: w <= 390 ? 844 : 900 } });
    await p.goto(URL + '/', { waitUntil: 'networkidle', timeout: 120000 });
    await p.locator('#personagens').scrollIntoViewIfNeeded();
    await p.waitForTimeout(1200);
    card.larguras[w] = await p.evaluate(() => {
      const li = document.querySelector('#personagens ul > li'); if (!li) return null;
      const a = li.querySelector('a'), img = li.querySelector('div.aspect-square'), h3 = li.querySelector('h3'), rot = li.querySelector('p'), dot = rot.querySelector('[data-slot], span');
      const R = e => e.getBoundingClientRect(); const cs = e => getComputedStyle(e);
      const h2 = document.getElementById('secao-personagens');
      const f = e => ({ family: cs(e).fontFamily, size: cs(e).fontSize, weight: cs(e).fontWeight, lh: cs(e).lineHeight, ls: cs(e).letterSpacing, tt: cs(e).textTransform, color: cs(e).color });
      return { liW: +R(li).width.toFixed(2), x: +R(li).left.toFixed(2), imgW: +R(img).width.toFixed(2), imgH: +R(img).height.toFixed(2), aspect: +(R(img).width / R(img).height).toFixed(3), radius: cs(img).borderRadius,
        h3: f(h3), rot: f(rot), gapImgH3: +(R(h3).top - R(img).bottom).toFixed(2), gapH3Rot: +(R(rot).top - R(h3).bottom).toFixed(2), h3H: +R(h3).height.toFixed(2), rotH: +R(rot).height.toFixed(2),
        dotW: +R(rot.firstElementChild).width.toFixed(2), dotH: +R(rot.firstElementChild).height.toFixed(2), h2x: h2 ? +R(h2).left.toFixed(2) : null, trilhoRight: +R(li.parentElement).right.toFixed(2), innerWidth };
    });
    if (w === 390 || w === 1440) await p.screenshot({ path: path.join(OUT, `home-${w}.png`), fullPage: true });
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, 'card-home.json'), JSON.stringify(card, null, 2));
  await b.close();
  console.log('ok');
})();
