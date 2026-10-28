import { chromium } from "@playwright/test"
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
await p.goto((process.env.B||"http://localhost:3250") + "/", { waitUntil: "networkidle" })
console.log(await p.evaluate(() => [...document.querySelectorAll("main a")].filter(a => /mundo|personagens/.test(a.getAttribute("href"))).map(a => a.getAttribute("href") + " | " + (a.getAttribute("aria-label") || a.textContent.trim().slice(0, 40)) + " | vis=" + (a.getBoundingClientRect().width > 0)).join("\n")))
await b.close()
