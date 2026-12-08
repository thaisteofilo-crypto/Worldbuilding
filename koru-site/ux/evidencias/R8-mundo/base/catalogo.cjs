// R8-E0 · contagem do catálogo publicado (base c9ad642): partes na /mundo, personagens na /mundo, status HTTP dos capítulos.
const path = require('path'); const fs = require('fs');
const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:3210/mundo', { waitUntil: 'networkidle', timeout: 120000 });
  const partes = await p.$$eval('main a[href^="/biblia/"]', as => [...new Set(as.map(a => a.getAttribute('href')))]);
  const personagens = await p.$$eval('main a[href^="/personagens/"]', as => [...new Set(as.map(a => a.getAttribute('href')))]);
  const livro = {};
  for (const s of ['01','02','03','04','05','06','07','08','09','10','11','12','epilogo']) { const r = await p.request.get('http://localhost:3210/livro/' + s, { maxRedirects: 0 }); livro[s] = r.status(); }
  await p.goto('http://localhost:3210/', { waitUntil: 'networkidle' });
  const heroLivro = await p.$$eval('main a[href^="/livro/"]', as => as.map(a => a.getAttribute('href') + ' | ' + a.textContent.trim()));
  const out = { data: new Date().toISOString(), partes, nPartes: partes.length, personagens, nPersonagens: personagens.length, statusLivro: livro, heroLivro };
  fs.writeFileSync(path.join(__dirname, 'catalogo.json'), JSON.stringify(out, null, 2)); console.log(JSON.stringify(out)); await b.close();
})();
