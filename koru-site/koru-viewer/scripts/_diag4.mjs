import lighthouse from "lighthouse"
import * as cl from "chrome-launcher"
const c = await cl.launch({chromeFlags:["--headless=new","--no-sandbox"]})
const r = (await lighthouse("http://localhost:3300"+process.argv[2],{port:c.port,output:"json",logLevel:"error",formFactor:"mobile"})).lhr
console.log(r.categories.performance.score, r.categories["best-practices"].score, r.categories.accessibility.score)
for (const a of Object.values(r.audits)) if(a.score!==null&&a.score<1&&a.scoreDisplayMode==="binary") console.log("FAIL",a.id, JSON.stringify(a.details?.items?.slice(0,3)).slice(0,300))
console.log(JSON.stringify(r.audits["long-tasks"]?.details?.items?.slice(0,6)))
console.log(JSON.stringify(r.audits["bootup-time"]?.details?.items?.slice(0,5)))
await c.kill()
