const { chromium } = require('C:/Users/THAIS TEOFILO/Desktop/Worldbuilding - Korú/koru-site/koru-viewer/node_modules/playwright-core');
(async()=>{
 const b=await chromium.launch();
 for(const w of [390,1440]){
  const p=await (await b.newContext({viewport:{width:w,height:w==390?844:900}})).newPage();
  for(const r of ['/','/livro/01','/contos/amara','/entrar','/admin/arquivo']){
   await p.goto('http://localhost:3200'+r,{waitUntil:'networkidle'});
   let covered=0,partial=0,noOutline=0,n=0,trap=false; const seen=new Set(); const bad=[];
   for(let i=0;i<70;i++){
    await p.keyboard.press('Tab');
    const o=await p.evaluate(()=>{const e=document.activeElement; if(!e||e===document.body)return null; const cs=getComputedStyle(e); const rc=e.getBoundingClientRect();
      const pts=[[.1,.1],[.9,.1],[.5,.5],[.1,.9],[.9,.9]].map(([x,y])=>{const t=document.elementFromPoint(rc.left+rc.width*x,rc.top+rc.height*y);return t&&(e===t||e.contains(t)||t.contains(e))});
      const vis=rc.bottom>0&&rc.top<innerHeight&&rc.width>2;
      return {k:e.tagName+(e.id?'#'+e.id:'')+'.'+(e.className+'').slice(0,30)+'|'+(e.textContent||'').trim().slice(0,15), ow:parseFloat(cs.outlineWidth), os:cs.outlineStyle, ocol:cs.outlineColor, all:pts.every(x=>x), none:pts.every(x=>!x), vis}});
    if(!o)continue; if(seen.has(o.k)&&seen.size>5){}
    seen.add(o.k); n++;
    if(o.os==='none'||o.ow<2)noOutline++, bad.push('NOOUT '+o.k+' '+o.os+o.ow);
    if(o.vis&&o.none)covered++, bad.push('COVER '+o.k); else if(o.vis&&!o.all)partial++;
   }
   console.log(w,r,'tabs',n,'unique',seen.size,'noOutline',noOutline,'covered',covered,'partial',partial,bad.slice(0,4).join(' ; '));
  }
 }
 await b.close();
})();
