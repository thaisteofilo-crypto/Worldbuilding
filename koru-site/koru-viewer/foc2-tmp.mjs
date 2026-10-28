import { chromium } from "@playwright/test"
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 1440, height: 900 } })
await p.goto("http://localhost:3200/mundo", { waitUntil: "networkidle" })
console.log(await p.evaluate(() => [...document.querySelectorAll('[data-slot=leitura-corpo] a[href], [data-slot=leitura-corpo] summary, [data-slot=leitura-corpo] button,[data-slot=leitura-corpo] [tabindex]')].filter(e=>e.getBoundingClientRect().width).map(e => e.tagName + ":" + (e.getAttribute("href")||e.textContent.trim().slice(0,30))).join("\n")))
await b.close()
