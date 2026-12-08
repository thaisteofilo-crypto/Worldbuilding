// R8 · revisão rodada 3 · lente UI (parcimônia, cliques, hierarquia, heurísticas, fidelidade à home).
// Uso: node revisor-ui.cjs  (servidor dev em http://localhost:3210). Saída em r3/<ID>/.
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
const BASEURL = 'http://localhost:3210';
const OUT = __dirname;
const BASE = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../base/card-home.json'), 'utf8'));
const BASE_MUNDO = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../base/mundo.json'), 'utf8'));
const CATALOGO = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../base/catalogo.json'), 'utf8'));
const TRILHOS = ['partes-da-biblia', 'personagens', 'livro'];
const dir = (id) => { const d = path.join(OUT, id); fs.mkdirSync(d, { recursive: true }); return d; };
const salvar = (id, nome, obj) => fs.writeFileSync(path.join(dir(id), nome), JSON.stringify({ data: new Date().toISOString(), rodada: 'R8-revisao-r3', ...obj }, null, 2));
const ONLY = process.argv[2] ? process.argv[2].split(',') : null;
const fazer = (k) => !ONLY || ONLY.includes(k);

async function abrir(b, w, opts = {}) {
  const h = w <= 390 ? 844 : (w === 768 ? 1024 : (w === 1024 ? 768 : 900));
  const ctx = await b.newContext({ viewport: { width: w, height: opts.h || h }, ...(opts.ctx || {}) });
  if (opts.init) await ctx.addInitScript(opts.init);
  const p = await ctx.newPage();
  const erros = [];
  p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 300)); });
  p.on('pageerror', (e) => erros.push('pageerror: ' + String(e).slice(0, 300)));
  await p.goto(BASEURL + (opts.rota || '/mundo'), { waitUntil: 'networkidle', timeout: 180000 });
  await p.waitForTimeout(1500);
  return { ctx, p, erros };
}

// Coleta estrutural da /mundo
const COLETA = (TRILHOS) => {
  const R = (e) => e.getBoundingClientRect(); const cs = (e) => getComputedStyle(e);
  const f = (e) => ({ family: cs(e).fontFamily, size: cs(e).fontSize, weight: cs(e).fontWeight, lh: cs(e).lineHeight, ls: cs(e).letterSpacing, tt: cs(e).textTransform });
  const main = document.querySelector('main');
  const vis = (e) => { const r = R(e); const s = cs(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && s.opacity !== '0'; };
  const trilhos = {};
  for (const id of TRILHOS) {
    const sec = document.querySelector(`section[aria-labelledby="${id}"]`);
    if (!sec) { trilhos[id] = null; continue; }
    const ul = sec.querySelector('ul'); const lis = [...ul.children];
    const h2 = document.getElementById(id);
    const li = lis[0];
    const img = li.querySelector('div.aspect-square'), h3 = li.querySelector('h3'), rot = li.querySelector('p');
    const primeiro = { liW: +R(li).width.toFixed(2), x: +R(li).left.toFixed(2), imgW: +R(img).width.toFixed(2), imgH: +R(img).height.toFixed(2), aspect: +(R(img).width / R(img).height).toFixed(3), radius: cs(img).borderRadius,
      h3: f(h3), rot: f(rot), gapImgH3: +(R(h3).top - R(img).bottom).toFixed(2), gapH3Rot: +(R(rot).top - R(h3).bottom).toFixed(2),
      dotW: +R(rot.firstElementChild).width.toFixed(2), dotH: +R(rot.firstElementChild).height.toFixed(2), h2x: h2 ? +R(h2).left.toFixed(2) : null, h2Tag: h2 && h2.tagName,
      trilhoRight: +R(ul).right.toFixed(2), innerWidth, marcacao: `${li.tagName}>${li.firstElementChild.tagName}>${[...li.firstElementChild.children].map((c) => c.tagName + (c.classList.contains('aspect-square') ? '.aspect-square' : '')).join('+')}` };
    const cards = lis.map((l) => {
      const a = l.querySelector('a');
      const textos = []; const tw = document.createTreeWalker(l, NodeFilter.SHOW_TEXT);
      let n; while ((n = tw.nextNode())) { const t = n.textContent.trim(); if (t && n.parentElement && vis(n.parentElement) && !n.parentElement.closest('[aria-hidden="true"]')) textos.push(t); }
      const rotSpan = l.querySelector('p > span:last-child');
      const dot = l.querySelector('p')?.firstElementChild;
      const imgEl = l.querySelector('div.aspect-square img');
      const svg = l.querySelector('div.aspect-square svg, div.aspect-square canvas');
      const im = l.querySelector('div.aspect-square');
      return { href: a?.getAttribute('href'), nome: l.querySelector('h3')?.innerText.trim(), rotulo: rotSpan?.innerText.trim(), textos, botoes: l.querySelectorAll('button').length,
        corBolinha: dot ? cs(dot).backgroundColor : null, temImg: !!imgEl, temGrafismo: !imgEl && !!(svg || im.children.length), imgH: +R(im).height.toFixed(2), imgW: +R(im).width.toFixed(2),
        lineClamp: cs(l.querySelector('h3')).webkitLineClamp, sombra: [l, a, im].map((e) => cs(e).boxShadow).filter((s) => s !== 'none'),
        img: imgEl ? { sizes: imgEl.getAttribute('sizes'), loading: imgEl.getAttribute('loading'), fetchpriority: imgEl.getAttribute('fetchpriority'), alt: imgEl.getAttribute('alt') } : null,
        left: +R(l).left.toFixed(1), right: +R(l).right.toFixed(1) };
    });
    const setas = [...sec.querySelectorAll('header button')].map((bt) => ({ aria: bt.getAttribute('aria-label'), vis: vis(bt), disabled: bt.disabled || bt.getAttribute('aria-disabled') === 'true', w: R(bt).width, h: R(bt).height, inTab: bt.tabIndex >= 0 && !bt.closest('[aria-hidden="true"]') }));
    trilhos[id] = { n: lis.length, primeiro, cards, setas, scrollW: ul.scrollWidth, clientW: ul.clientWidth, ulRight: +R(ul).right.toFixed(1), ulLeft: +R(ul).left.toFixed(1),
      segundo: lis[1] ? { left: +R(lis[1]).left.toFixed(1), right: +R(lis[1]).right.toFixed(1), visivelPx: +(Math.min(innerWidth, R(lis[1]).right) - R(lis[1]).left).toFixed(1) } : null,
      ySec: Math.round(R(sec).top + scrollY), yH2: h2 ? Math.round(R(h2).top + scrollY) : null };
  }
  const secoesOrdem = [...main.querySelectorAll('section[aria-labelledby]')].filter((s) => !s.parentElement.closest('main section')).map((s) => s.getAttribute('aria-labelledby'));
  const h2s = [...main.querySelectorAll('h2')].map((e) => ({ t: e.textContent.trim(), id: e.id, y: Math.round(R(e).top + scrollY), telas: +((R(e).top + scrollY) / innerHeight).toFixed(2), visivel: vis(e) }));
  const sumario = [...document.querySelectorAll('nav a[href^="#"]')].map((a) => ({ t: a.textContent.trim(), href: a.getAttribute('href') }));
  const h1 = document.querySelector('main h1') || document.querySelector('h1');
  const ledeEl = h1 ? h1.parentElement.querySelector('p:not(:empty)') : null;
  const ledes = [...document.querySelectorAll('main p')].filter((p) => R(p).top + scrollY < (document.getElementById('partes-da-biblia') ? R(document.getElementById('partes-da-biblia')).top + scrollY : 9999) && p.innerText.trim().length > 20).map((p) => p.innerText.trim());
  const mainTxt = main.innerText;
  const busca = [...main.querySelectorAll('input, [role="combobox"], button, a')].filter((e) => /busca|buscar|pesquis/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('placeholder') || '') + ' ' + e.textContent));
  const ulBiblia = document.querySelector('section[aria-labelledby="partes-da-biblia"] ul');
  const buscaInfo = busca.map((e) => ({ tag: e.tagName, aria: e.getAttribute('aria-label'), ph: e.getAttribute('placeholder'), txt: e.textContent.trim().slice(0, 40), antesDoTrilho: ulBiblia ? !!(e.compareDocumentPosition(ulBiblia) & Node.DOCUMENT_POSITION_FOLLOWING) : null, vis: vis(e), w: R(e).width, h: R(e).height, top: R(e).top }));
  const audio = { audioEls: document.querySelectorAll('main audio').length, regex: (mainTxt.match(/ouvir|\bplay\b|velocidade|\bmin\b|%|áudio|narração/gi) || []),
    botoesAudio: [...main.querySelectorAll('button, a')].filter((e) => /ouvir|áudio|audio|play|narra/i.test((e.getAttribute('aria-label') || '') + e.textContent)).map((e) => ({ tag: e.tagName, t: (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 80), vis: vis(e) })) };
  const comeceAqui = [...main.querySelectorAll('*')].filter((e) => e.children.length === 0 && /comece (por )?aqui/i.test(e.textContent) && vis(e)).map((e) => ({ tag: e.tagName, t: e.textContent.trim(), dentroCard: !!e.closest('li') }));
  const continuar = [...main.querySelectorAll('*')].filter((e) => e.children.length === 0 && /continuar/i.test(e.textContent) && vis(e)).map((e) => e.textContent.trim());
  return { trilhos, secoesOrdem, h2s, sumario, h1: h1 && h1.innerText.trim(), ledes, buscaInfo, audio, comeceAqui, continuar,
    scrollHeight: document.documentElement.scrollHeight, innerHeight, docScrollW: document.documentElement.scrollWidth, docClientW: document.documentElement.clientWidth };
};

// Viúvas: última linha de cada bloco de texto
const VIUVAS = () => {
  const alvos = [];
  const add = (tipo, el) => { if (el && el.innerText.trim()) alvos.push([tipo, el]); };
  const main = document.querySelector('main');
  add('h1', document.querySelector('h1'));
  main.querySelectorAll('h2').forEach((e) => add('h2', e));
  main.querySelectorAll('section ul > li h3 .wght-hover').forEach((e) => add('card-h3', e));
  main.querySelectorAll('section ul > li p > span:last-child').forEach((e) => add('card-rotulo', e));
  main.querySelectorAll('#regras summary, #regras h3').forEach((e) => add('regra', e));
  main.querySelectorAll('p').forEach((e) => { if (!e.closest('li') && e.innerText.trim().length > 30) add('p', e); });
  const res = [];
  for (const [tipo, el] of alvos) {
    const linhas = new Map();
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n;
    while ((n = tw.nextNode())) {
      if (n.parentElement.closest('[aria-hidden="true"]')) continue;
      const s = n.textContent;
      for (let i = 0; i < s.length; i++) {
        const r = document.createRange(); r.setStart(n, i); r.setEnd(n, i + 1);
        const rc = r.getClientRects()[0]; if (!rc || rc.width === 0) continue;
        const k = Math.round(rc.top / 4);
        linhas.set(k, (linhas.get(k) || '') + s[i]);
      }
    }
    const ls = [...linhas.entries()].sort((a, b) => a[0] - b[0]).map((x) => x[1].replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (ls.length < 2) { res.push({ tipo, txt: el.innerText.trim().slice(0, 60), linhas: ls.length, ok: true }); continue; }
    const ult = ls[ls.length - 1];
    const palavras = ult.split(' ').filter(Boolean).length;
    const ok = palavras > 1 && ult.length >= 10;
    res.push({ tipo, txt: el.innerText.trim().slice(0, 60), linhas: ls.length, ultima: ult, ok });
  }
  return res;
};

(async () => {
  const b = await chromium.launch();
  const coletas = {};
  // ---------- 1) coleta estrutural em 5 larguras + 576/992/1200 para CAR-01/07 ----------
  if (fazer('coleta')) {
    for (const w of [320, 390, 576, 768, 992, 1024, 1200, 1440]) {
      const { ctx, p, erros } = await abrir(b, w);
      const c = await p.evaluate(COLETA, TRILHOS);
      c.erros = erros;
      if ([320, 390, 768, 1024, 1440].includes(w)) {
        c.viuvas = await p.evaluate(VIUVAS);
        await p.screenshot({ path: path.join(dir('M8-HIE-01'), `viewport1-${w}.png`) });
      }
      coletas[w] = c;
      if (w === 390 || w === 1440) {
        await p.screenshot({ path: path.join(dir('M8-PAR-05'), `pagina-${w}.png`), fullPage: true });
        for (const id of TRILHOS) { const s = p.locator(`section[aria-labelledby="${id}"]`); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(400); await s.screenshot({ path: path.join(dir('M8-CAR-01'), `mundo-${id}-${w}.png`) }); }
      }
      await ctx.close();
    }
    // home lado a lado
    for (const w of [390, 768, 1440]) {
      const { ctx, p } = await abrir(b, w, { rota: '/' });
      const s = p.locator('#personagens section'); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
      await s.screenshot({ path: path.join(dir('M8-CAR-01'), `home-personagens-${w}.png`) });
      await ctx.close();
    }
    fs.writeFileSync(path.join(dir('coleta'), 'coleta.json'), JSON.stringify({ data: new Date().toISOString(), coletas }, null, 2));
  }

  // ---------- 2) toques: todos os cards nos 2 viewports ----------
  if (fazer('toques')) {
    const toques = {};
    for (const w of [390, 1440]) {
      const { ctx, p } = await abrir(b, w);
      const vf = await p.evaluate(() => { const a = document.querySelector('section[aria-labelledby="partes-da-biblia"] ul > li a'); const r = a.getBoundingClientRect(); const li = a.closest('li'); const rl = li.getBoundingClientRect(); return { href: a.getAttribute('href'), top: r.top, bottom: r.bottom, left: r.left, right: r.right, liBottom: rl.bottom, imgTop: li.querySelector('.aspect-square').getBoundingClientRect().top, innerHeight, innerWidth, scrollY }; });
      toques[w] = { primeiroBiblia: vf, cliques: [] };
      for (const id of TRILHOS) {
        if (id !== TRILHOS[0]) { await p.goto(BASEURL + "/mundo", { waitUntil: "domcontentloaded", timeout: 180000 }); await p.locator(`section[aria-labelledby="${id}"] ul > li`).first().waitFor({ timeout: 60000 }); }
        const n = await p.locator(`section[aria-labelledby="${id}"] ul > li`).count();
        for (let i = 0; i < n; i++) {
          if (i > 0 || id !== TRILHOS[0]) { await p.goto(BASEURL + '/mundo', { waitUntil: 'domcontentloaded', timeout: 180000 }); await p.waitForTimeout(700); }
          const a = p.locator(`section[aria-labelledby="${id}"] ul > li`).nth(i).locator('a');
          const href = await a.getAttribute('href');
          let status = null;
          const respP = p.waitForResponse((r) => r.request().isNavigationRequest() || r.url().includes('_rsc'), { timeout: 60000 }).catch(() => null);
          await a.click({ timeout: 30000 });
          await p.waitForURL((u) => u.pathname === href, { timeout: 60000 }).catch(() => {});
          const resp = await respP; status = resp ? resp.status() : null;
          const fin = new URL(p.url()).pathname;
          toques[w].cliques.push({ trilho: id, i, href, final: fin, ok: fin === href, status });
        }
      }
      await ctx.close();
    }
    // status HTTP direto
    const ctx = await b.newContext(); const st = {};
    for (const w of [1440]) for (const c of toques[w].cliques) { const r = await ctx.request.get(BASEURL + c.href, { maxRedirects: 0 }); st[c.href] = r.status(); }
    await ctx.close();
    salvar('M8-PAR-01', 'toques.json', { toques, statusHttp: st });
  }

  // ---------- 3) Tab no main ----------
  if (fazer('tab')) {
    const tab = {};
    for (const w of [390, 1440]) {
      const { ctx, p } = await abrir(b, w);
      await p.evaluate(() => { document.activeElement && document.activeElement.blur(); window.scrollTo(0, 0); });
      const paradas = []; let saiu = false; let entrou = false;
      for (let i = 0; i < 120; i++) {
        await p.keyboard.press('Tab');
        const info = await p.evaluate(() => { const a = document.activeElement; const m = document.querySelector('main'); return { emMain: !!(m && m.contains(a)), tag: a.tagName, txt: (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60), href: a.getAttribute('href'), trilho: a.closest('section[aria-labelledby]')?.getAttribute('aria-labelledby') || null, emLi: !!a.closest('li') }; });
        if (info.emMain) { entrou = true; paradas.push(info); } else if (entrou) { saiu = true; break; }
      }
      const porTrilho = {}; for (const x of paradas) if (x.emLi && ['partes-da-biblia', 'personagens', 'livro'].includes(x.trilho)) porTrilho[x.trilho] = (porTrilho[x.trilho] || 0) + 1;
      const hrefs = paradas.filter((x) => x.href).map((x) => x.href); const dup = hrefs.filter((h, i) => hrefs.indexOf(h) !== i);
      tab[w] = { total: paradas.length, saiu, porTrilho, duplicados: dup, paradas };
      await ctx.close();
    }
    salvar('M8-PAR-03', 'tab.json', tab);
  }

  // ---------- 4) setas, alcance e rotação ----------
  if (fazer('setas')) {
    const res = {};
    for (const w of [1024, 1440]) {
      const { ctx, p } = await abrir(b, w); res[w] = {};
      for (const id of TRILHOS) {
        const sec = p.locator(`section[aria-labelledby="${id}"]`); await sec.scrollIntoViewIfNeeded();
        const ul = sec.locator('ul');
        const inicial = await ul.evaluate((u) => u.scrollLeft);
        await p.waitForTimeout(6000);
        const depois6s = await ul.evaluate((u) => u.scrollLeft);
        const prox = sec.locator('header button').nth(1);
        const ant = sec.locator('header button').nth(0);
        const estado0 = { antDis: await ant.isDisabled().catch(() => null), proxDis: await prox.isDisabled().catch(() => null), proxBox: await prox.boundingBox() };
        let cliques = 0; let fim = false;
        while (cliques < 10) {
          fim = await ul.evaluate((u) => u.scrollLeft + u.clientWidth >= u.scrollWidth - 1); if (fim) break;
          await prox.click({ force: true }); cliques++; await p.waitForTimeout(900);
        }
        fim = await ul.evaluate((u) => u.scrollLeft + u.clientWidth >= u.scrollWidth - 1);
        const estadoFim = { antDis: await ant.isDisabled().catch(() => null), proxDis: await prox.isDisabled().catch(() => null) };
        res[w][id] = { rolavel: await ul.evaluate((u) => u.scrollWidth > u.clientWidth), autorrotacao: depois6s !== inicial, estado0, cliquesAteFim: cliques, chegouAoFim: fim, estadoFim };
      }
      await ctx.close();
    }
    // 390: End e snap
    { const { ctx, p } = await abrir(b, 390); res[390] = {};
      for (const id of TRILHOS) {
        const ul = p.locator(`section[aria-labelledby="${id}"] ul`); await ul.scrollIntoViewIfNeeded();
        await p.locator(`section[aria-labelledby="${id}"] ul > li a`).first().focus();
        await p.keyboard.press('End'); await p.waitForTimeout(900);
        const end = await p.evaluate(() => { const a = document.activeElement; const li = a.closest('li'); const r = li.getBoundingClientRect(); return { ultimo: li === li.parentElement.lastElementChild, left: r.left, right: r.right, innerWidth }; });
        await p.keyboard.press('Home'); await p.waitForTimeout(900);
        const antes = await ul.evaluate((u) => u.scrollLeft);
        await ul.evaluate((u) => u.scrollBy({ left: 90, behavior: 'instant' })); await p.waitForTimeout(900);
        const snap = await ul.evaluate((u) => { const lis = [...u.children]; const off = lis.map((l) => l.offsetLeft - lis[0].offsetLeft); return { scrollLeft: u.scrollLeft, offsets: off.slice(0, 3) }; });
        res[390][id] = { end, snapDepoisDe90px: snap, antes };
      }
      await ctx.close(); }
    salvar('M8-CAR-06', 'setas-alcance.json', res);
  }

  // ---------- 5) entrada e storage ----------
  if (fazer('storage')) {
    const r = {};
    const bloq = () => { const thr = () => { throw new Error('storage bloqueado'); }; try { Object.defineProperty(window, 'localStorage', { get: thr, configurable: true }); Object.defineProperty(window, 'sessionStorage', { get: thr, configurable: true }); } catch (e) {} };
    const sim = () => { try { localStorage.setItem('koru:progresso:livro/03', JSON.stringify({ slug: 'livro/03', progresso: 0.4, atualizadoEm: Date.now() })); } catch (e) {} };
    for (const [nome, init] of [['vazio', null], ['simulado', sim], ['bloqueado', bloq]]) {
      for (const w of [390, 1440]) {
        const { ctx, p, erros } = await abrir(b, w, init ? { init } : {});
        const c = await p.evaluate(COLETA, TRILHOS);
        await p.screenshot({ path: path.join(dir('M8-ENT-01'), `${nome}-${w}.png`) });
        r[`${nome}-${w}`] = { comeceAqui: c.comeceAqui, continuar: c.continuar, livroOrdem: c.trilhos.livro?.cards.map((x) => x.href + ' | ' + x.rotulo), erros };
        await ctx.close();
      }
    }
    salvar('M8-ENT-01', 'storage.json', r);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
