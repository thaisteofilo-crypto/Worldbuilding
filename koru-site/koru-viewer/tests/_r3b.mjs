import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
const rotas=["/","/livro/01","/contos/amara","/biblia/parte-01","/mundo","/personagens/temiku","/personagens/oruku","/galeria","/perguntas-ao-mundo","/entrar","/admin","/admin/texto/livro/01","/admin/leitoras","/admin/arquivo","/admin/arquivo/home","/admin/arquivo/imagens/capa"];
const b=await chromium.launch();
for (const w of [390,1440]){
 const ctx=await b.newContext({viewport:{width:w,height:w==390?844:900}});
 const p=await ctx.newPage();
 for(const r of rotas){
  try{await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle',timeout:45000});
  const ax=await new AxeBuilder({page:p}).withRules(['color-contrast-enhanced','color-contrast','link-in-text-block']).analyze();
  console.log(w,r,ax.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes.slice(0,2).map(n=>n.target.join(' ').slice(0,60)+' '+((n.any[0]||{}).message||'').slice(0,90)).join(' | ')).join(' || ')||'ok');
  }catch(e){console.log(w,r,'ERR',e.message.slice(0,100))}}
 await ctx.close();}
await b.close();
