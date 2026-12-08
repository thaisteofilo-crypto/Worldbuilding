// R8 revisão r3 · lente UI · T1–T5: 1 clique por card em todos os trilhos, URL final = href e status 200.
// Uso: node toques-ui-r3.cjs <largura>. Uma página nova por clique (evita ERR_ABORTED de navegação em curso).
const path=require('path'),fs=require('fs');
const { chromium } = require(path.resolve(__dirname,'../../../../koru-viewer/node_modules/playwright'));
const U='http://localhost:3210'; const w=+process.argv[2]; const h=w<=390?844:900;
const TR=['partes-da-biblia','personagens','livro'];
(async()=>{ const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:w,height:h}});
 const out={data:new Date().toISOString(),rodada:'R8-revisao-r3',largura:w,primeiroBiblia:null,primeiroLivro:null,cliques:[]};
 const salvar=()=>{fs.mkdirSync(path.join(__dirname,'M8-PAR-01'),{recursive:true});fs.writeFileSync(path.join(__dirname,'M8-PAR-01',`toques-ui-${w}.json`),JSON.stringify(out,null,2));};
 let p=await ctx.newPage(); await p.goto(U+'/mundo',{waitUntil:'networkidle',timeout:180000}); await p.waitForTimeout(1200);
 out.primeiroBiblia=await p.evaluate(()=>{const li=document.querySelector('section[aria-labelledby="partes-da-biblia"] ul > li');const a=li.querySelector('a');const r=li.getBoundingClientRect();const ra=a.getBoundingClientRect();const im=li.querySelector('.aspect-square').getBoundingClientRect();return {href:a.getAttribute('href'),liTop:r.top,liBottom:r.bottom,aTop:ra.top,aBottom:ra.bottom,imgTop:im.top,innerHeight,scrollY,limite075:0.75*innerHeight};});
 out.primeiroLivro=await p.evaluate(()=>{const lis=[...document.querySelectorAll('section[aria-labelledby="livro"] ul > li')];return lis.map(l=>l.querySelector('a').getAttribute('href'));});
 const ns={}; for(const id of TR) ns[id]=await p.locator(`section[aria-labelledby="${id}"] ul > li`).count();
 const sentinela=await ctx.newPage(); await p.close();
 for(const id of TR) for(let i=0;i<ns[id];i++){
   p=await ctx.newPage();
   try{ await p.goto(U+'/mundo',{waitUntil:'load',timeout:180000}); await p.waitForTimeout(500);
     const a=p.locator(`section[aria-labelledby="${id}"] ul > li`).nth(i).locator('a'); const href=await a.getAttribute('href');
     await a.scrollIntoViewIfNeeded().catch(()=>{});
     await a.click({timeout:30000});
     await p.waitForURL(u=>u.pathname===href,{timeout:90000}).catch(()=>{});
     await p.waitForLoadState('domcontentloaded').catch(()=>{});
     const fin=new URL(p.url()).pathname;
     const r=await ctx.request.get(U+href,{maxRedirects:0,timeout:120000}); 
     out.cliques.push({trilho:id,i,href,final:fin,ok:fin===href,status:r.status(),toques:1});
   }catch(e){ out.cliques.push({trilho:id,i,erro:String(e).slice(0,200)}); }
   await p.close(); salvar();
 }
 out.resumo={total:out.cliques.length,ok:out.cliques.filter(c=>c.ok&&c.status===200).length};
 salvar(); console.log(w,JSON.stringify(out.resumo),JSON.stringify(out.primeiroBiblia)); await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
