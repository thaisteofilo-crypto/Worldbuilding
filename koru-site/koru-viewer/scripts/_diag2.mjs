import lighthouse from "lighthouse"
import * as cl from "chrome-launcher"
const c = await cl.launch({chromeFlags:["--headless=new","--no-sandbox"]})
const r = (await lighthouse("http://localhost:3300"+process.argv[2],{port:c.port,output:"json",logLevel:"error",formFactor:"mobile",onlyCategories:["performance"]})).lhr
for (const k of ["first-contentful-paint","largest-contentful-paint","speed-index","total-blocking-time"]) console.log(k, r.audits[k].numericValue|0)
console.log(JSON.stringify(r.audits["render-blocking-resources"].details?.items))
const nr=r.audits["network-requests"].details.items
console.log(nr.filter(x=>x.networkRequestTime<1200||1).map(x=>`${(x.networkRequestTime|0)}-${(x.networkEndTime|0)} ${x.resourceType} ${(x.transferSize/1024)|0}K ${x.url.split("/").slice(-1)[0].slice(0,40)}`).join("\n"))
await c.kill()
