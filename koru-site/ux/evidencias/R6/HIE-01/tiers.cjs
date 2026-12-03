// R6 revisor HIE: níveis de ênfase por tela (tamanhos distintos agrupados quando a razão < 1,2×), fora da barra do site (y<64) e de elementos fixos.
const d=require("./medidas-hie.json");const out=[];
for(const [k,t] of Object.entries(d.telas)){ if(!t.textos)continue;
 const s=t.textos.map(l=>l.split("\t")).filter(([top,fs,flag])=>!flag.includes("F")&&!(flag.startsWith("c")&&Number(top)<64)&&Number(top)>=0).map(([top,fs,flag,txt])=>({fs:parseFloat(fs),txt}));
 const u=[...new Set(s.map(x=>Math.round(x.fs)))].sort((a,b)=>b-a);const tiers=[];for(const f of u){const last=tiers[tiers.length-1];if(last&&last[0]/f<1.2)last.push(f);else tiers.push([f]);}
 out.push(`${k}\t${tiers.length}\t${tiers.map(x=>x.join("/")).join(" | ")}`);}
console.log(out.join("\n"));require("fs").writeFileSync("niveis-enfase.tsv","tela\tniveis\tfaixas(px)\n"+out.join("\n"));
