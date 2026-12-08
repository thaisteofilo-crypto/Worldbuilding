/* R8 · revisão rodada 4 · a11y_responsivo · setas em 390: /mundo × home (visibilidade computada e captura do cabeçalho do trilho). */
const path=require("path"),fs=require("fs")
const VIEWER=path.resolve(__dirname,"../../../../koru-viewer")
const {chromium}=require(path.join(VIEWER,"node_modules/playwright"))
;(async()=>{
 const b=await chromium.launch(); const out={data:new Date().toISOString(),rodada:4}
 for(const url of ["/mundo","/"]){
  const ctx=await b.newContext({viewport:{width:390,height:844},locale:"pt-BR"}); const page=await ctx.newPage()
  await page.goto("http://localhost:3210"+url,{waitUntil:"domcontentloaded",timeout:90000}); await page.waitForLoadState("load",{timeout:20000}).catch(()=>null); await page.waitForTimeout(1500)
  out[url]=await page.evaluate(()=>[...document.querySelectorAll("section[aria-labelledby]")].filter(s=>s.querySelector("ul > li a")).map(s=>({id:s.getAttribute("aria-labelledby"),setas:[...s.querySelectorAll("button")].filter(b=>!b.closest("li")).map(b=>{const r=b.getBoundingClientRect();const cs=getComputedStyle(b);let p=b,disp=[];while(p&&p!==s){const c=getComputedStyle(p);disp.push(c.display+"/"+c.visibility);p=p.parentElement}return {nome:b.textContent.trim(),x:Math.round(r.left),y:Math.round(r.top+scrollY),w:r.width,h:r.height,cadeia:disp.slice(0,4).join(" < ")}})})))
  const sec=page.locator("section[aria-labelledby]").filter({has:page.locator("ul > li a")}).first()
  await sec.scrollIntoViewIfNeeded(); await page.screenshot({path:path.join(__dirname,"M8-RES-01",`setas-390-${url==="/"?"home":"mundo"}.png`)})
  await ctx.close()
 }
 fs.writeFileSync(path.join(__dirname,"M8-RES-01","setas-390.json"),JSON.stringify(out,null,2)); console.log(JSON.stringify(out))
 await b.close()
})()
