const path=require('path');const { chromium } = require(path.resolve(__dirname, '../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();
for (const w of [320,390,768,1024,1440]){const p=await b.newPage({viewport:{width:w,height:900}});
await p.goto('http://localhost:3210/mundo',{waitUntil:'networkidle',timeout:120000});await p.addStyleTag({path:path.join(__dirname,'globals-compilado.css')});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const sel='[data-slot=biblia-cards] h3, [data-slot=biblia-cards] [data-slot=card-description], [data-slot=biblia-cards] > div > p:not([id]), #regras h3, #regras li p, #biblia > p, #regras > p, [data-slot=leitura-cabecalho] p';
const out=[];for(const el of document.querySelectorAll(sel)){const t=el.innerText.trim(); if(!t) continue;
// palavras por linha
const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);const linhas=new Map();let n;
while(n=walker.nextNode()){ if(n.parentElement.closest('.sr-only')) continue; const re=/\S+/g;let m;while(m=re.exec(n.data)){const rg=document.createRange();rg.setStart(n,m.index);rg.setEnd(n,m.index+m[0].length);const rs=rg.getClientRects();if(!rs.length)continue;const y=Math.round(rs[rs.length-1].top);const arr=linhas.get(y)||[];arr.push(m[0]);linhas.set(y,arr);}}
const ys=[...linhas.keys()].sort((a,b)=>a-b); if(ys.length<2) continue; const ult=linhas.get(ys[ys.length-1]).join(' ');
if(ult.split(' ').length===1||ult.length<10) out.push(JSON.stringify(ult)+' ← '+t.slice(0,50));}
return out});
console.log(w, r.length? '\n  '+r.join('\n  '):'ok');await p.close()}
await b.close()})();
