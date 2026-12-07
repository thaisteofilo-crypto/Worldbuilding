// R7 rodada 1 · revisão a11y/responsivo da /mundo. Uso: node medir-a11y-r1.cjs
const path = require('path'); const fs = require('fs');
const VIEWER = path.resolve(__dirname, '../../../../koru-viewer');
const { chromium } = require(path.join(VIEWER, 'node_modules/playwright'));
const AXE = fs.readFileSync(path.join(VIEWER, 'node_modules/axe-core/axe.min.js'), 'utf8');
const URL = 'http://localhost:3210/mundo';
const OUT = (id, f) => path.join(__dirname, id, f);
const save = (id, f, d) => fs.writeFileSync(OUT(id, f), typeof d === 'string' ? d : JSON.stringify(d, null, 2));

async function abrir(b, w, h, extra = {}) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, locale: 'pt-BR', ...extra });
  const p = await ctx.newPage();
  await p.goto(URL, { waitUntil: 'networkidle', timeout: 120000 });
  await p.waitForTimeout(400);
  return { ctx, p };
}
const abrirTodos = (p) => p.evaluate(() => document.querySelectorAll('#regras details').forEach(d => d.open = true));

(async () => {
  const b = await chromium.launch();
  // ---------- RES-01 / RES-02 (reflow) ----------
  const res = {};
  for (const w of [320, 390, 576, 640, 700, 768, 1024, 1440]) {
    const h = w <= 390 ? 844 : 900;
    for (const estado of ['fechado', 'aberto']) {
      const { ctx, p } = await abrir(b, w, h);
      if (estado === 'aberto') { await abrirTodos(p); await p.waitForTimeout(200); }
      const r = await p.evaluate(() => {
        const de = document.documentElement;
        const listas = [...document.querySelectorAll('[data-slot=biblia-cards] ul, #regras ol')].map(l => {
          const lis = [...l.children];
          const rects = lis.map(li => li.getBoundingClientRect());
          const cols = [...new Set(rects.map(r => Math.round(r.left)))].length;
          // linhas: agrupar por top
          const linhas = {}; rects.forEach((r, i) => { const k = Math.round(r.top); (linhas[k] ||= []).push({ i, w: r.width }); });
          let difLargura = 0; Object.values(linhas).forEach(L => { if (L.length > 1) { const ws = L.map(x => x.w); difLargura = Math.max(difLargura, Math.max(...ws) - Math.min(...ws)); } });
          // ordem visual = DOM
          let ordemOk = true; for (let i = 1; i < rects.length; i++) { const a = rects[i - 1], c = rects[i]; if (c.top < a.top - 1 || (Math.abs(c.top - a.top) < 1 && c.left < a.left)) ordemOk = false; }
          // sobreposição
          let sobre = 0; for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], c = rects[j]; if (a.left < c.right - 1 && c.left < a.right - 1 && a.top < c.bottom - 1 && c.top < a.bottom - 1) sobre++; }
          const gap = getComputedStyle(l).rowGap + '/' + getComputedStyle(l).columnGap;
          return { lista: l.getAttribute('aria-labelledby') || l.closest('section')?.id, n: lis.length, cols, difLargura: +difLargura.toFixed(2), ordemOk, sobre, gap };
        });
        // texto cortado
        const cortado = [...document.querySelectorAll('main *')].filter(e => {
          const cs = getComputedStyle(e); if (e.offsetParent === null || cs.position === 'absolute' && e.classList.contains('sr-only')) return false;
          if (e.classList.contains('sr-only')) return false;
          return (e.scrollWidth > e.clientWidth + 1 && ['hidden', 'clip'].includes(cs.overflowX) && e.clientWidth > 0);
        }).map(e => e.tagName + '.' + (e.className?.toString?.() || '').slice(0, 40));
        // palavra quebrada nos títulos
        const quebradas = [];
        document.querySelectorAll('#biblia h3, #regras h3').forEach(h => {
          const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
          let n; while ((n = walker.nextNode())) {
            if (n.parentElement.closest('.sr-only')) continue;
            const t = n.textContent; const re = /\S+/g; let m;
            while ((m = re.exec(t))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const tops = new Set([...rg.getClientRects()].map(r => Math.round(r.top))); if (tops.size > 1) quebradas.push(m[0]); }
          }
        });
        // elementos que saem da viewport
        const fora = [...document.querySelectorAll('main *')].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.right > innerWidth + 1 && !e.closest('.sr-only'); }).map(e => e.tagName).slice(0, 10);
        return { scrollW: de.scrollWidth, clientW: de.clientWidth, hscroll: de.scrollWidth > de.clientWidth, altura: de.scrollHeight, listas, cortado, quebradas, fora };
      });
      res[`${w}-${estado}`] = r;
      if (estado === 'fechado' || w === 390 || w === 1440) await p.screenshot({ path: OUT(w === 640 ? 'M7-RES-02' : 'M7-RES-01', `w${w}-${estado}.png`), fullPage: true });
      await ctx.close();
    }
  }
  save('M7-RES-01', 'medidas.json', res);

  // ---------- RES-02: reduced motion + cor ----------
  {
    const out = {};
    for (const rm of ['no-preference', 'reduce']) {
      const { ctx, p } = await abrir(b, 1440, 900, { reducedMotion: rm });
      const card = p.locator('[data-slot=biblia-cards] [data-slot=card]').nth(1);
      const antes = await card.boundingBox();
      await card.hover(); await p.waitForTimeout(400);
      const depois = await card.boundingBox();
      const cs = await card.evaluate(e => { const s = getComputedStyle(e); return { transition: s.transitionProperty + ' ' + s.transitionDuration, transform: s.transform, bg: s.backgroundColor, outline: s.outlineStyle + ' ' + s.outlineWidth + ' ' + s.outlineColor, textDecoration: getComputedStyle(e.querySelector('a')).textDecorationLine }; });
      const regra = p.locator('#regras li').first();
      const rAntes = await regra.boundingBox();
      await regra.locator('summary').click(); await p.waitForTimeout(400);
      const rcs = await regra.evaluate(e => { const c = e.querySelector('[data-slot=card]'); const s = getComputedStyle(c); const d = e.querySelector('details'); const ds = getComputedStyle(d); return { transition: s.transitionProperty + ' ' + s.transitionDuration, transform: s.transform, detailsTransition: ds.transitionProperty + ' ' + ds.transitionDuration, interpolate: ds.interpolateSize || null, open: d.open, sinal: getComputedStyle(e.querySelector('summary [aria-hidden]'), '::before').content }; });
      const rDepois = await regra.boundingBox();
      out[rm] = { cardHover: { antes, depois, deslocou: Math.abs(antes.x - depois.x) + Math.abs(antes.y - depois.y), ...cs }, regraAberta: { rAntes, rDepois, ...rcs } };
      await ctx.close();
    }
    save('M7-RES-02', 'movimento-e-cor.json', out);
  }

  // ---------- A11Y-01: axe ----------
  const axeOut = {};
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const estado of ['fechado', 'aberto']) {
    const { ctx, p } = await abrir(b, w, h);
    if (estado === 'aberto') { await abrirTodos(p); await p.waitForTimeout(200); }
    await p.addScriptTag({ content: AXE });
    const r = await p.evaluate(async () => await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] } }));
    save('M7-A11Y-01', `axe-${w}-${estado}.json`, { violations: r.violations, incomplete: r.incomplete.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, alvos: v.nodes.slice(0, 5).map(n => n.target) })), passes: r.passes.length });
    axeOut[`${w}-${estado}`] = r.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, alvos: v.nodes.slice(0, 4).map(n => n.target.join(' ')) }));
    await ctx.close();
  }
  save('M7-A11Y-01', 'resumo.json', axeOut);

  // ---------- A11Y-02: semântica ----------
  {
    const { ctx, p } = await abrir(b, 1440, 900);
    const sem = await p.evaluate(() => {
      const hs = [...document.querySelectorAll('main h1,main h2,main h3,main h4')].map(h => ({ n: +h.tagName[1], t: h.textContent.trim().slice(0, 50), visivel: h.offsetParent !== null && !h.classList.contains('sr-only') && h.getBoundingClientRect().height > 2 }));
      let pulos = []; for (let i = 1; i < hs.length; i++) if (hs[i].n > hs[i - 1].n + 1) pulos.push(hs[i - 1].t + ' -> ' + hs[i].t);
      const secoes = [...document.querySelectorAll('main section')].map(s => { const lb = s.getAttribute('aria-labelledby'); const el = lb && document.getElementById(lb); return { id: s.id, labelledby: lb, rotulo: el?.textContent.trim(), tag: el?.tagName, visivel: el ? el.getBoundingClientRect().height > 2 && !el.closest('.sr-only') : false }; });
      const listas = [...document.querySelectorAll('#biblia ul, #regras ol')].map(l => ({ tag: l.tagName, role: l.getAttribute('role'), nome: l.getAttribute('aria-labelledby') ? document.getElementById(l.getAttribute('aria-labelledby'))?.textContent : null, itens: l.querySelectorAll(':scope > li').length, liStyle: getComputedStyle(l).listStyleType }));
      const h3NosCards = document.querySelectorAll('#biblia [data-slot=card] h3').length + '/' + document.querySelectorAll('#biblia [data-slot=card]').length + ' biblia; ' + document.querySelectorAll('#regras [data-slot=card] h3').length + '/' + document.querySelectorAll('#regras [data-slot=card]').length + ' regras';
      return { hs, pulos, secoes, listas, h3NosCards };
    });
    const aria = await p.locator('main').ariaSnapshot();
    save('M7-A11Y-02', 'semantica.json', sem); save('M7-A11Y-02', 'aria-snapshot-main.yml', aria);
    await ctx.close();
  }

  // ---------- A11Y-03: teclado, foco, alvos ----------
  for (const [w, h] of [[390, 844], [1440, 900]]) {
    const { ctx, p } = await abrir(b, w, h);
    const paradas = [];
    for (let i = 0; i < 120; i++) {
      await p.keyboard.press('Tab');
      const s = await p.evaluate(() => {
        const a = document.activeElement; if (!a || a === document.body) return null;
        const r = a.getBoundingClientRect();
        const card = a.closest('[data-slot=card]');
        const alvoFoco = card || a; const cs = getComputedStyle(alvoFoco); const csA = getComputedStyle(a);
        return { tag: a.tagName, txt: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 40), noMain: !!a.closest('main'), sec: a.closest('section')?.id || null,
          y: Math.round(r.top + scrollY), x: Math.round(r.left), w: +r.width.toFixed(1), h: +r.height.toFixed(1),
          card: !!card, cardOutline: card ? `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineColor} off ${cs.outlineOffset}` : null,
          proprio: `${csA.outlineStyle} ${csA.outlineWidth} ${csA.outlineColor}`, boxShadow: csA.boxShadow };
      });
      if (!s) break;
      if (paradas.length && paradas[0].tag === s.tag && paradas[0].txt === s.txt && paradas[0].y === s.y) break;
      paradas.push(s);
      if (s.card && paradas.filter(x => x.card).length <= 2) await p.screenshot({ path: OUT('M7-A11Y-03', `foco-${w}-${paradas.length}.png`) });
    }
    // alvos: todos os focáveis visíveis no main; área efetiva do link estendido = card
    const alvos = await p.evaluate(() => [...document.querySelectorAll('main a, main button, main input, main summary, main [tabindex]:not([tabindex="-1"])')].filter(e => e.getClientRects().length).map(e => {
      const r = e.getBoundingClientRect(); let ew = r.width, eh = r.height;
      const card = e.closest('[data-slot=card]'); if (card && (getComputedStyle(e, '::after').position === 'absolute' || e.tagName === 'SUMMARY')) { const c = card.getBoundingClientRect(); const rr = e.tagName === 'SUMMARY' ? r : c; ew = rr.width; eh = rr.height; }
      return { tag: e.tagName, txt: (e.textContent || '').trim().slice(0, 30), w: +r.width.toFixed(1), h: +r.height.toFixed(1), efetivoW: +ew.toFixed(1), efetivoH: +eh.toFixed(1), ok: ew >= 44 && eh >= 44 };
    }));
    // summary aberto
    await abrirTodos(p);
    const sumAberto = await p.evaluate(() => [...document.querySelectorAll('#regras summary')].map(s => { const r = s.getBoundingClientRect(); return [+r.width.toFixed(1), +r.height.toFixed(1)]; }));
    let ordemOk = true; const dentro = paradas.filter(x => x.sec === 'biblia' || x.sec === 'regras');
    for (let i = 1; i < dentro.length; i++) if (dentro[i].y < dentro[i - 1].y - 2 && dentro[i].sec === dentro[i - 1].sec) ordemOk = false;
    save('M7-A11Y-03', `teclado-${w}.json`, { nParadas: paradas.length, ordemOk, paradas, alvosFalhos: alvos.filter(a => !a.ok), nAlvos: alvos.length, alvos, summaryAberto: sumAberto });
    await ctx.close();
  }
  // Enter / Espaço: abrir regra e seguir card só com teclado
  {
    const { ctx, p } = await abrir(b, 1440, 900);
    await p.locator('#regras summary').first().focus(); await p.keyboard.press('Enter');
    const abriuEnter = await p.locator('#regras details').first().evaluate(d => d.open);
    await p.keyboard.press(' ');
    const fechouEspaco = !(await p.locator('#regras details').first().evaluate(d => d.open));
    await p.locator('[data-slot=biblia-cards] a').nth(1).focus(); await p.screenshot({ path: OUT('M7-A11Y-03', 'foco-card-biblia-1440.png') });
    await p.locator('#regras summary').nth(2).focus(); await p.screenshot({ path: OUT('M7-A11Y-03', 'foco-card-regra-1440.png') });
    const href = await p.locator('[data-slot=biblia-cards] a').nth(1).getAttribute('href');
    await p.locator('[data-slot=biblia-cards] a').nth(1).focus(); await p.keyboard.press('Enter'); await p.waitForURL('**' + href, { timeout: 30000 }).catch(() => {});
    save('M7-A11Y-03', 'teclado-acoes.json', { abriuEnter, fechouEspaco, href, urlDepoisEnter: p.url() });
    await ctx.close();
  }

  // ---------- A11Y-04: contraste ----------
  {
    const { ctx, p } = await abrir(b, 1440, 900);
    await abrirTodos(p);
    const c = await p.evaluate(() => {
      const parse = s => { const m = s.match(/rgba?\(([^)]+)\)/); if (!m) { const o = s.match(/oklch|lab|color\(/); return null; } const v = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return { r: v[0], g: v[1], b: v[2], a: v[3] ?? 1 }; };
      const cv = document.createElement('canvas').getContext('2d');
      const toRGB = s => { const p = parse(s); if (p) return p; cv.fillStyle = '#000'; cv.fillStyle = s; const f = cv.fillStyle; if (f.startsWith('#')) { return { r: parseInt(f.slice(1, 3), 16), g: parseInt(f.slice(3, 5), 16), b: parseInt(f.slice(5, 7), 16), a: 1 }; } return parse(f); };
      const lum = ({ r, g, b }) => { const f = x => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const ratio = (a, b) => { const L1 = lum(a), L2 = lum(b); return +((Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05)).toFixed(2); };
      const fundo = e => { while (e) { const bg = toRGB(getComputedStyle(e).backgroundColor); if (bg && bg.a > 0.5) return bg; e = e.parentElement; } return toRGB(getComputedStyle(document.body).backgroundColor); };
      const out = []; const seen = new Set();
      document.querySelectorAll('#biblia *, #regras *').forEach(e => {
        if (e.closest('.sr-only')) return;
        const temTexto = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()); if (!temTexto) return;
        const cs = getComputedStyle(e); const fg = toRGB(cs.color); const bg = fundo(e);
        const k = `${e.tagName}|${cs.color}|${JSON.stringify(bg)}|${cs.fontSize}|${e.className}`; if (seen.has(k)) return; seen.add(k);
        out.push({ tag: e.tagName, cls: (e.className || '').toString().slice(0, 50), txt: e.textContent.trim().slice(0, 30), fontSize: cs.fontSize, fontWeight: cs.fontWeight, fg: cs.color, bg: `rgb(${bg.r},${bg.g},${bg.b})`, ratio: ratio(fg, bg), opacity: cs.opacity });
      });
      // fios
      const fios = [...document.querySelectorAll('#biblia [data-slot=card], #regras [data-slot=card]')].slice(0, 2).map(c => { const cs = getComputedStyle(c); const bc = toRGB(cs.borderTopColor); const papel = fundo(c.parentElement); const areia = toRGB(cs.backgroundColor); return { border: cs.borderTopColor + ' ' + cs.borderTopWidth, vsPapel: ratio(bc, papel), vsAreia: ratio(bc, areia), areia: cs.backgroundColor, papel: `rgb(${papel.r},${papel.g},${papel.b})` }; });
      const body = getComputedStyle(document.body).backgroundColor;
      return { out, fios, body, mist100: getComputedStyle(document.documentElement).getPropertyValue('--color-mist-100'), mist200: getComputedStyle(document.documentElement).getPropertyValue('--color-mist-200') };
    });
    // hover areia mist-200 vs texto
    const card = p.locator('[data-slot=biblia-cards] [data-slot=card]').nth(1); await card.hover(); await p.waitForTimeout(300);
    const hov = await card.evaluate(e => ({ bg: getComputedStyle(e).backgroundColor, fg: getComputedStyle(e.querySelector('a')).color, desc: getComputedStyle(e.querySelector('[data-slot=card-description]') || e).color }));
    c.hover = hov;
    save('M7-A11Y-04', 'contraste.json', c);
    await ctx.close();
  }
  await b.close();
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });
