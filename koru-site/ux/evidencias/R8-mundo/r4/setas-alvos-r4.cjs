/* R8 · revisão rodada 4 · a11y_responsivo · setas: visibilidade, alvo, estado; foco: outline-offset e recorte pelo trilho. */
const path=require("path"),fs=require("fs")
const VIEWER=path.resolve(__dirname,"../../../../koru-viewer")
const {chromium}=require(path.join(VIEWER,"node_modules/playwright"))
;(async()=>{
 const b=await chromium.launch(); const out={data:new Date().toISOString(),rodada:4}
 for(const [w,h] of [[390,844],[992,800],[1440,900]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},locale:"pt-BR"}); const page=await ctx.newPage()
  await page.goto("http://localhost:3210/mundo",{waitUntil:"domcontentloaded",timeout:90000}); await page.waitForLoadState("load",{timeout:20000}).catch(()=>null); await page.waitForTimeout(1500)
  out[w]=await page.evaluate(()=>[...document.querySelectorAll("main section[aria-labelledby]")].filter(s=>s.querySelector(":scope > ul > li a")).map(s=>{
    const ul=s.querySelector(":scope > ul")
    return {id:s.getAttribute("aria-labelledby"),rola:ul.scrollWidth>ul.clientWidth,setas:[...s.querySelectorAll("button")].map(bt=>{const r=bt.getBoundingClientRect();const cs=getComputedStyle(bt);return {nome:bt.textContent.trim(),w:r.width,h:r.height,vis:r.width>0&&cs.visibility!=="hidden"&&cs.display!=="none"&&+cs.opacity>0,disabled:bt.disabled||bt.getAttribute("aria-disabled")==="true",dentroMain:!!bt.closest("main")}})}
  }))
  // foco no 1º card: outline-offset e se o ul corta o contorno
  const a=page.locator("main section ul > li a").first(); await a.focus(); await page.keyboard.press("ArrowRight"); await page.keyboard.press("ArrowLeft"); await page.waitForTimeout(400)
  out[w+"_foco"]=await page.evaluate(()=>{const a=document.activeElement;const cs=getComputedStyle(a);const ul=a.closest("ul");const ucs=getComputedStyle(ul);const r=a.getBoundingClientRect(),u=ul.getBoundingClientRect();const off=parseFloat(cs.outlineOffset),ow=parseFloat(cs.outlineWidth);const ext=off+ow;return {outlineOffset:cs.outlineOffset,outlineWidth:cs.outlineWidth,ulOverflowX:ucs.overflowX,ulOverflowY:ucs.overflowY,ulPad:[ucs.paddingTop,ucs.paddingRight,ucs.paddingBottom,ucs.paddingLeft].join(" "),folgaEsq:r.left-ext-u.left,folgaTopo:r.top-ext-u.top,folgaBase:u.bottom-(r.bottom+ext),folgaDir:u.right-(r.right+ext)}})
  await page.screenshot({path:path.join(__dirname,"M8-A11Y-02",`foco-1o-card-zoom-${w}.png`),clip:await page.evaluate(()=>{const r=document.activeElement.getBoundingClientRect();return {x:Math.max(0,r.left-12),y:Math.max(0,r.top-12),width:r.width+24,height:r.height+24}})})
  await ctx.close()
 }
 fs.writeFileSync(path.join(__dirname,"M8-A11Y-04","setas-foco.json"),JSON.stringify(out,null,2)); console.log(JSON.stringify(out))
 await b.close()
})()
