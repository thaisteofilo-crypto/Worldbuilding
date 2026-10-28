import lighthouse from "lighthouse"
import * as cl from "chrome-launcher"
const c = await cl.launch({chromeFlags:["--headless=new","--no-sandbox"]})
const r = (await lighthouse("http://localhost:3300"+process.argv[2],{port:c.port,output:"json",logLevel:"error",formFactor:"mobile",onlyCategories:["performance"]})).lhr
console.log(JSON.stringify(r.audits["metrics"].details.items[0]))
await c.kill()
