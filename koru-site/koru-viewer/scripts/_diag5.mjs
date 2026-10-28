import lighthouse from "lighthouse"
import * as cl from "chrome-launcher"
const c = await cl.launch({chromeFlags:["--headless=new","--no-sandbox"]})
const run=async(label,blocked)=>{const r=(await lighthouse("http://localhost:3300"+process.argv[2],{port:c.port,output:"json",logLevel:"error",formFactor:"mobile",onlyCategories:["performance"],blockedUrlPatterns:blocked})).lhr
console.log(label,(r.categories.performance.score*100)|0,"LCP",r.audits["largest-contentful-paint"].numericValue|0,"FCP",r.audits["first-contentful-paint"].numericValue|0,"TBT",r.audits["total-blocking-time"].numericValue|0)}
await run("base",[]);await run("base",[])
await run("noImg",["*.svg*"]);
await run("noFont",["*.woff2"]);
await run("noRsc",["*_rsc=*"]);
await run("noImg+Rsc",["*.svg*","*_rsc=*"]);
await c.kill()
