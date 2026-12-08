// R8 revisão r1 (lente UI): distância entre o fim do trilho do Livro e o h2 "As 13 regras".
const path=require('path');const fs=require('fs');
const {chromium}=require(path.resolve(__dirname,'../../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();const out={data:new Date().toISOString(),rodada:'R8-revisao-r1'};
for(const w of [390,1440]){const p=await b.newPage({viewport:{width:w,height:w<=390?844:900}});
await p.goto('http://localhost:3210/mundo',{waitUntil:'networkidle',timeout:180000});await p.waitForTimeout(1500);
out[w]=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect();const s=[...document.querySelectorAll('section[aria-labelledby]')];
const g=(a,b)=>Math.round(R(document.querySelector(`section[aria-labelledby="${b}"]`)).top-R(document.querySelector(`section[aria-labelledby="${a}"]`)).bottom);
const livro=document.querySelector('section[aria-labelledby="livro"]');const h2=document.getElementById('as-13-regras');
return {bibliaParaPersonagens:g('partes-da-biblia','personagens'),personagensParaLivro:g('personagens','livro'),livroParaRegrasH2:Math.round(R(h2).top-R(livro).bottom)};});
const h2=p.locator('#as-13-regras');await h2.scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy(0,-260));await p.waitForTimeout(500);
await p.screenshot({path:path.join(__dirname,`juncao-livro-regras-${w}.png`)});await p.close();}
fs.writeFileSync(path.join(__dirname,'juncao.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out));await b.close();})();
