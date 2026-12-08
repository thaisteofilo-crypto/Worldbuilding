// R8 revisão r4 · lente UI · M8-BUS-01 e T7: busca no topo do bloco da Bíblia, 1 toque até o campo, combobox e "Nada encontrado".
// Uso: node busca-ui.cjs (servidor dev em http://localhost:3210). Saída em r4/M8-BUS-01/.
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
const D = path.join(__dirname, 'M8-BUS-01'); fs.mkdirSync(D, { recursive: true });
(async () => {
  const b = await chromium.launch(); const out = { data: new Date().toISOString(), rodada: 'R8-revisao-r4' };
  for (const w of [390, 1440]) {
    const ctx = await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 } }); const p = await ctx.newPage();
    const erros = []; p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text().slice(0, 200)); }); p.on('pageerror', (e) => erros.push(String(e).slice(0, 200)));
    await p.goto('http://localhost:3210/mundo', { waitUntil: 'load', timeout: 180000 }); await p.waitForTimeout(3000);
    const r = {};
    r.gatilhos = await p.evaluate(() => [...document.querySelectorAll('main input, main [role="combobox"], main button, main a')].filter((e) => /busca|buscar|pesquis/i.test((e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('placeholder') || '') + ' ' + e.textContent)).length);
    const campo = p.getByPlaceholder('Buscar no Mundo').first();
    const box = await campo.boundingBox(); r.campo = { box, dentroViewport: box && box.y >= 0 && box.y + box.height <= (w === 390 ? 844 : 900) };
    await campo.click(); r.toquesAteCampo = 1; await p.waitForTimeout(600);
    r.focoNoCampo = await p.evaluate(() => { const a = document.activeElement; return { tag: a.tagName, role: a.getAttribute('role'), ph: a.getAttribute('placeholder') }; });
    await p.keyboard.type('Bomi Veh', { delay: 40 }); await p.waitForTimeout(7000);
    r.comResultado = await p.evaluate(() => { const lb = document.querySelector('[role="listbox"]'); const dlg = document.querySelector('[role="dialog"]'); return { combobox: !!document.querySelector('[role="combobox"]'), listbox: !!lb, opcoes: lb ? lb.querySelectorAll('[role="option"]').length : 0, dialog: !!dlg, texto: (lb || dlg || document.body).innerText.slice(0, 200) }; });
    await p.screenshot({ path: path.join(D, `resultado-${w}.png`) });
    await p.keyboard.press('Control+A'); await p.keyboard.type('xqzwvk', { delay: 40 }); await p.waitForTimeout(7000);
    r.semResultado = await p.evaluate(() => ({ nadaEncontrado: /nada encontrado/i.test(document.body.innerText) }));
    await p.screenshot({ path: path.join(D, `nada-${w}.png`) });
    await p.keyboard.press('Escape'); await p.waitForTimeout(400);
    r.erros = erros; out[w] = r;
    await ctx.close();
  }
  fs.writeFileSync(path.join(D, 'busca.json'), JSON.stringify(out, null, 2)); console.log(JSON.stringify(out)); await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
