import lighthouse from "lighthouse"
import * as cl from "chrome-launcher"
const c = await cl.launch({chromeFlags:["--headless=new","--no-sandbox"]})
for (const p of process.argv.slice(2)) {
const r = (await lighthouse("http://localhost:3300"+p,{port:c.port,output:"json",logLevel:"error",formFactor:"mobile",onlyCategories:["performance","accessibility"]})).lhr
console.log("==",p, r.categories.performance.score)
const l=r.audits["largest-contentful-paint-element"].details?.items?.[0]?.items?.[0]; console.log("LCP el", l?.node?.snippet)
console.log(JSON.stringify(r.audits["lcp-breakdown-insight"]?.details?.items ?? r.audits["largest-contentful-paint-element"].details?.items?.[1]?.items))
const it=r.audits["network-requests"].details.items.filter(x=>x.resourceType==="Script").sort((a,b)=>b.transferSize-a.transferSize)
console.log(it.length, it.slice(0,12).map(x=>x.url.split("/").pop().slice(0,30)+" "+(x.transferSize/1024).toFixed(0)+"/"+(x.resourceSize/1024).toFixed(0)).join("\n"))
console.log("imgs", r.audits["network-requests"].details.items.filter(x=>x.resourceType==="Image").map(x=>x.url.split("/").slice(-2).join("/")+" "+(x.transferSize/1024).toFixed(0)).join(" | "))
console.log(Object.values(r.audits).filter(a=>a.score!==null&&a.score<0.9&&a.scoreDisplayMode!=="informative").map(a=>a.id+":"+a.score).join(" "))
if(p==="/") console.log(JSON.stringify(r.audits["color-contrast"].details?.items?.slice(0,3).map(i=>i.node.snippet)))
}
await c.kill()
