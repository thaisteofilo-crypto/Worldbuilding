import { chromium } from "@playwright/test"
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
await p.addInitScript(() => localStorage.setItem("koru:progresso:contos/amara", JSON.stringify({ slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() })))
await p.goto("http://localhost:3200/", { waitUntil: "domcontentloaded", timeout: 200000 })
await p.waitForFunction(() => document.querySelectorAll("[data-slide][inert]").length > 0, null, { timeout: 120000 })
await p.waitForTimeout(1500)
console.log(await p.evaluate(() => ({ sl: document.querySelector("[aria-roledescription=carrossel] > div").scrollLeft, ativo: [...document.querySelectorAll("[data-slide]")].findIndex(s => !s.inert), btn: [...document.querySelectorAll("[data-slide]:not([inert]) [data-acao]")].map(a => a.textContent + " " + a.getAttribute("href")), src: document.documentElement.innerHTML.includes("retomou") })))
await b.close()
