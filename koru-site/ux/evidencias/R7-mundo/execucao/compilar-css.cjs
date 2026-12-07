// Compila app/globals.css com o mesmo plugin do Next, para conferir se as classes novas existem.
const path=require('path'),fs=require('fs');
const raiz=path.resolve(__dirname,'../../../../koru-viewer');
const postcss=require(path.join(raiz,'node_modules/postcss'));
const tw=require(path.join(raiz,'node_modules/@tailwindcss/postcss/dist/index.js'));
const de=path.join(raiz,'app/globals.css');
postcss([tw({base:raiz})]).process(fs.readFileSync(de,'utf8'),{from:de}).then(r=>{fs.writeFileSync(path.join(__dirname,'globals-compilado.css'),r.css);
 for (const k of ['md\:col-span-2','group-open\/regra','text-pretty\!','gap-7']) console.log(k, r.css.includes(k));});
