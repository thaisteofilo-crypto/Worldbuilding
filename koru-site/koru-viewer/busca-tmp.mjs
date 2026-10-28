import { chromium } from "@playwright/test"
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
await p.goto("http://localhost:3200/livro/01", { waitUntil: "networkidle" })
await p.locator("header").getByRole("button", { name: /menu/i }).tap()
await p.getByRole("combobox").tap()
await p.getByRole("combobox").fill("bomi veh")
const o = p.getByRole("option", { name: /Bomi Veh/ }).first()
await o.waitFor()
const t0 = Date.now()
await o.tap()
try { await p.waitForURL(/glossario/, { timeout: 40000 }); console.log("ok", Date.now() - t0) } catch { console.log("fail", p.url()) }
await b.close()
