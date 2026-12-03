// R6 · E5 rodada 2: altura dos blocos dos esqueletos de Leitoras no Storybook (comparar com e5-r2-blocos.mjs).
import { chromium } from "playwright"
const SB = process.env.SB ?? "http://localhost:6006"
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage()
  for (const id of ["admin-leitoras-estados--carregando", "admin-leitoras-estados--carregando-detalhe"]) {
    await p.goto(`${SB}/iframe.html?id=${id}&viewMode=story`, { waitUntil: "networkidle" })
    await p.waitForTimeout(800)
    const m = await p.evaluate(() => {
      const c = document.querySelector("[aria-label^='Carregando']")
      return c ? [...c.children].map((e) => Math.round(e.getBoundingClientRect().height)) : "sem esqueleto"
    })
    console.log(id, w, JSON.stringify(m))
  }
}
await b.close()
