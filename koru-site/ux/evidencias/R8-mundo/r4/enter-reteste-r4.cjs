/* R8 · revisão rodada 4 · a11y_responsivo · reteste de Enter no 1º/último card de cada trilho (T1–T5 por teclado), timeout 60s. */
const path=require("path"),fs=require("fs")
const VIEWER=path.resolve(__dirname,"../../../../koru-viewer")
const {chromium}=require(path.join(VIEWER,"node_modules/playwright"))
const BASE="http://localhost:3210"
;(async()=>{
 const b=await chromium.launch(); const out={data:new Date().toISOString(),rodada:4,casos:[]}
 for(const [w,h] of [[390,844],[1440,900]]){
  for(const id of ["partes-da-biblia","personagens","livro"]){
   for(const pos of ["primeiro","ultimo"]){
    const ctx=await b.newContext({viewport:{width:w,height:h},locale:"pt-BR"}); const page=await ctx.newPage()
    await page.goto(BASE+"/mundo",{waitUntil:"domcontentloaded",timeout:90000}); await page.waitForLoadState("load",{timeout:20000}).catch(()=>null); await page.waitForTimeout(1500)
    // Tab real desde o topo até o trilho
    let ach=false
    for(let i=0;i<40;i++){await page.keyboard.press("Tab"); ach=await page.evaluate(id=>!!document.activeElement.closest(`main section[aria-labelledby="${id}"] > ul`),id); if(ach)break}
    if(pos==="ultimo"){await page.keyboard.press("End"); await page.waitForTimeout(500)}
    const href=await page.evaluate(()=>document.activeElement.getAttribute("href"))
    const t0=Date.now()
    let st=null
    page.on("response",r=>{ if(new URL(r.url()).pathname===href && r.request().resourceType()==="document") st=r.status() })
    await page.keyboard.press("Enter")
    const ok=await page.waitForURL(u=>u.pathname===href,{timeout:60000}).then(()=>true).catch(()=>false)
    out.casos.push({w,id,pos,alcancadoPorTab:ach,href,url:new URL(page.url()).pathname,ok,ms:Date.now()-t0,statusDoc:st})
    await ctx.close()
   }
  }
 }
 out.ok=out.casos.every(c=>c.ok&&c.alcancadoPorTab)
 fs.writeFileSync(path.join(__dirname,"M8-A11Y-02","enter-reteste.json"),JSON.stringify(out,null,2))
 console.log(JSON.stringify(out.casos.map(c=>[c.w,c.id,c.pos,c.ok,c.href,c.ms])),out.ok)
 await b.close()
})()
