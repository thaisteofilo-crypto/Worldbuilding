// R6 revisor R7 (FLX-02): stories do admin (passo do Substack depois de publicar; lista com estados mistos).
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"
const SB = process.env.SB ?? "http://localhost:6006"
const OUT = path.resolve("../ux/evidencias/R6/FLX-02")
const b = await chromium.launch({ channel: "chrome" })
const r = {}
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } })
  for (const id of ["admin-publicarcontrole--com-passo-substack", "admin-listatextos--padrao", "admin-proximopasso--publicar-rascunho"]) {
    await p.goto(`${SB}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle", timeout: 120000 })
    await p.waitForTimeout(1200)
    await p.screenshot({ path: path.join(OUT, `sb-${id}-${w}.png`), fullPage: true })
    r[`${w} ${id}`] = await p.evaluate(() => (document.querySelector("[role=dialog]")?.innerText ?? document.querySelector("#storybook-root")?.innerText ?? "").replace(/\n+/g, " | ").slice(0, 900))
  }
  await p.close()
}
fs.writeFileSync(path.join(OUT, "sb-admin.json"), JSON.stringify(r, null, 2))
console.log(JSON.stringify(r, null, 2))
await b.close()
