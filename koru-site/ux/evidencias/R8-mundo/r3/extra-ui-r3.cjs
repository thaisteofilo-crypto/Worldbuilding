// R8 revisão r3 · lente UI · extras: hierarquia tipográfica h1/h2/h3, sumário em 1440 após rolar, dígitos e hrefs (PAR-04), line-clamp.
const path=require('path'),fs=require('fs');
const { chromium } = require(path.resolve(__dirname,'../../../../koru-viewer/node_modules/playwright'));
(async()=>{const b=await chromium.launch();const out={data:new Date().toISOString(),rodada:'R8-revisao-r3'};
for(const w of [390,1440]){const ctx=await b.newContext({viewport:{width:w,height:w===390?844:900}});const p=await ctx.newPage();
 await p.goto('http://localhost:3210/mundo',{waitUntil:'networkidle',timeout:180000});await p.waitForTimeout(1200);
 const r=await p.evaluate(()=>{const cs=e=>getComputedStyle(e);const f=e=>e?{size:cs(e).fontSize,weight:cs(e).fontWeight,family:cs(e).fontFamily.split(',')[0],left:Math.round(e.getBoundingClientRect().left),tt:cs(e).textTransform}:null;
  const main=document.querySelector('main');
  const tipos={h1:f(document.querySelector('h1')),h2:[...main.querySelectorAll('h2')].map(e=>({t:e.textContent.trim(),...f(e)})),h3card:f(main.querySelector('section ul > li h3')),rotulo:f(main.querySelector('section ul > li p'))};
  const TR=['partes-da-biblia','personagens','livro']; const hrefs=[]; const dig=[]; const clamp=[]; const btn=[];
  for(const id of TR){for(const li of document.querySelectorAll(`section[aria-labelledby="${id}"] ul > li`)){hrefs.push(li.querySelector('a').getAttribute('href'));
    const nome=li.querySelector('h3').innerText.trim(); const rot=li.querySelector('p').innerText.trim();
    if(/\d/.test(nome)) dig.push({id,nome}); if(/\d/.test(rot)&&!/^(CAPÍTULO|PARTE) \d{2}$/i.test(rot)) dig.push({id,rot});
    const lc=cs(li.querySelector('h3')).webkitLineClamp; if(lc&&lc!=='none') clamp.push(nome); btn.push(li.querySelectorAll('button').length);
    const visEls=[...li.querySelectorAll('a > *')].filter(e=>e.getBoundingClientRect().height>0).length; if(visEls>3) dig.push({id,nome,elementos:visEls});}}
  const dup=hrefs.filter((h,i)=>hrefs.indexOf(h)!==i);
  return {tipos,nCards:hrefs.length,hrefsDuplicados:dup,digitosOuExcesso:dig,lineClamp:clamp,botoesEmCards:btn.reduce((a,b)=>a+b,0)};});
 out[w]=r;
 if(w===1440){await p.evaluate(()=>window.scrollTo(0,1500));await p.waitForTimeout(1000);
  const bt=p.getByRole('button',{name:/sumário/i}).first(); await bt.click({timeout:10000}).catch(e=>out.erroSumario=String(e).slice(0,120)); await p.waitForTimeout(900);
  out.sumario1440=await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].filter(a=>{const q=a.getBoundingClientRect();return q.width>0&&q.height>0&&a.getAttribute('href')!=='#conteudo'}).map(a=>({t:a.textContent.trim(),href:a.getAttribute('href')})));
  await p.screenshot({path:path.join(__dirname,'M8-HIE-01','sumario-aberto-1440-rolado.png')});}
 await ctx.close();}
fs.writeFileSync(path.join(__dirname,'M8-HIE-01','extra-ui-r3.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,0));await b.close();})();
