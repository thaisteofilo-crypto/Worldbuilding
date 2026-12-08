// R8 revisão r4 · lente UI · compara 1º card de cada trilho da /mundo com a base da home (card-home.json), campo a campo.
const fs=require('fs'),path=require('path');
const base=require('../base/card-home.json').larguras; const c=require('./coleta/coleta.json').coletas;
const res={data:new Date().toISOString(),rodada:'R8-revisao-r4',diffs:{},falhas:[]};
const num=(v)=>parseFloat(v);
for (const w of Object.keys(base)) { if(!c[w]) { res.falhas.push(`sem coleta em ${w}`); continue; }
  for (const id of ['partes-da-biblia','personagens','livro']) { const b=base[w], m=c[w].trilhos[id].primeiro; const d={};
    const cmpN=(k,a,bv,tol)=>{ const ok=Math.abs(num(a)-num(bv))<=tol; d[k]={home:bv,mundo:a,ok}; if(!ok) res.falhas.push(`${w} ${id} ${k}: home ${bv} / mundo ${a}`); };
    cmpN('liW',m.liW,b.liW,1); cmpN('x',m.x,b.x,1); cmpN('imgH',m.imgH,b.imgH,1); cmpN('aspect',m.aspect,1,0.01); cmpN('gapImgH3',m.gapImgH3,b.gapImgH3,1); cmpN('gapH3Rot',m.gapH3Rot,b.gapH3Rot,1); cmpN('dotW',m.dotW,b.dotW,0); cmpN('h2x',m.h2x,b.h2x,1);
    d.radius={home:b.radius,mundo:m.radius,ok:b.radius===m.radius}; if(!d.radius.ok) res.falhas.push(`${w} ${id} radius`);
    for (const g of ['h3','rot']) for (const k of ['family','size','weight','lh','ls','tt']) { const ok=String(b[g][k])===String(m[g][k]) || (['size','lh','ls'].includes(k) && Math.abs(num(b[g][k])-num(m[g][k]))<0.05); d[g+'.'+k]={home:b[g][k],mundo:m[g][k],ok}; if(!ok) res.falhas.push(`${w} ${id} ${g}.${k}: ${b[g][k]} / ${m[g][k]}`); }
    if (w!=='1440' && w!=='992' && w!=='1200') { const ok = Math.abs(c[w].trilhos[id].ulRight - c[w].trilhos[id].primeiro.innerWidth)<=1; d.sangraDireita={ulRight:c[w].trilhos[id].ulRight,innerWidth:c[w].trilhos[id].primeiro.innerWidth,ok}; if(!ok) res.falhas.push(`${w} ${id} não sangra`); }
    d.marcacao=m.marcacao;
    res.diffs[`${w}-${id}`]=d; } }
// altura de imagem igual entre cards com e sem imagem
for (const w of ['390','1440']) for (const id of ['partes-da-biblia','personagens','livro']) { const cs=c[w].trilhos[id].cards; const hs=new Set(cs.map(x=>x.imgH)); res.diffs[`${w}-${id}-alturasImg`]={alturas:[...hs],semImg:cs.filter(x=>!x.temImg).map(x=>x.href)}; if(hs.size>1) res.falhas.push(`${w} ${id} alturas de imagem diferentes`); }
res.total=Object.keys(res.diffs).length; res.ok=res.falhas.length===0;
fs.mkdirSync(path.join(__dirname,'M8-CAR-01'),{recursive:true}); fs.writeFileSync(path.join(__dirname,'M8-CAR-01','diff-ui-r4.json'),JSON.stringify(res,null,2));
console.log('larguras base',Object.keys(base).join(','),'falhas',res.falhas.length); console.log(res.falhas.slice(0,30).join('\n'));
for (const k of Object.keys(res.diffs).filter(k=>k.includes('alturasImg'))) console.log(k, JSON.stringify(res.diffs[k]));
