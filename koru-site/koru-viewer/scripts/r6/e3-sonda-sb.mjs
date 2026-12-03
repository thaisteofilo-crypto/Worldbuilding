// R6 E3: mostra recursos 404 e erros de uma story do Storybook.
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage()
p.on("response", (r) => r.status() >= 400 && console.log(r.status(), r.url()))
p.on("pageerror", (e) => console.log("pageerror", e.message.slice(0, 300)))
await p.goto("http://localhost:6006/iframe.html?id=" + process.argv[2] + "&viewMode=story", { waitUntil: "networkidle" })
await p.waitForTimeout(1500)
console.log((await p.locator("#storybook-root").innerHTML()).slice(0, 200), await p.locator(".sb-errordisplay").innerText().catch(() => ""))
await b.close()
