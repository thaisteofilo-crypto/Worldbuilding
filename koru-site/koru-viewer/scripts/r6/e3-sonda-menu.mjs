// R6 E3: erros de console ao abrir o menu do celular.
import { chromium } from "playwright"
const b = await chromium.launch({ channel: "chrome" })
const p = await b.newPage({ viewport: { width: 390, height: 844 } })
const erros = []
p.on("console", (m) => (m.type() === "error" || m.type() === "warning") && erros.push(m.text().slice(0, 400)))
await p.goto((process.env.BASE ?? "http://localhost:3000") + "/", { waitUntil: "load", timeout: 240000 })
await p.waitForLoadState("networkidle").catch(() => {})
await p.getByRole("button", { name: "Menu" }).click()
await p.locator("[role=dialog]").waitFor()
await p.waitForTimeout(1000)
console.log(erros.join("\n---\n") || "sem erros")
await b.close()
