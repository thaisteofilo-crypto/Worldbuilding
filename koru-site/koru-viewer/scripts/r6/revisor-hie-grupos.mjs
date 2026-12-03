// R6 · Revisor HIE: detalha os contêineres com razão de agrupamento < 2 (HIE-02): filhos (grupos), vãos entre e dentro.
// Uso: MSYS_NO_PATHCONV=1 node scripts/r6/revisor-hie-grupos.mjs /admin/arquivo,/admin/texto/novo
import { chromium } from "playwright"
const BASE = process.env.BASE ?? "http://localhost:3000"
const rotas = process.argv[2].split(",")
const b = await chromium.launch({ channel: "chrome" })
for (const [w, h] of [[390, 844], [1440, 900]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage()
  for (const r of rotas) {
    await p.goto(BASE + r, { waitUntil: "networkidle" }); await p.waitForTimeout(700)
    const res = await p.evaluate(() => {
      const vis = (el) => el.checkVisibility?.() && el.getBoundingClientRect().height > 1 && !["absolute","fixed"].includes(getComputedStyle(el).position)
      const blocos = (el) => [...el.children].filter(vis)
      const emp = (cs) => cs.length >= 2 && cs.every((c, i) => i === 0 || c.getBoundingClientRect().top >= cs[i - 1].getBoundingClientRect().bottom - 1)
      const vaos = (cs) => cs.slice(1).map((c, i) => Math.round(c.getBoundingClientRect().top - cs[i].getBoundingClientRect().bottom))
      const d = (e) => (e.tagName.toLowerCase() + "." + (typeof e.className === "string" ? e.className.split(/\s+/).slice(0, 4).join(".") : "")).slice(0, 70) + " «" + e.textContent.trim().replace(/\s+/g, " ").slice(0, 40) + "»"
      const out = []
      for (const el of (document.querySelector("main") || document.body).querySelectorAll("*")) {
        if (!vis(el) || el.closest("header,nav,p,li,a,button,h1,h2,h3,h4,svg,table,[contenteditable]")) continue
        const f = blocos(el); if (!emp(f)) continue
        const sub = f.filter((x) => !x.matches("p,h1,h2,h3,h4,h5,h6,hr,img,svg,a,button,span") && emp(blocos(x)))
        if (sub.length < 2 || sub.length !== f.length) continue
        const entre = vaos(f), dentro = sub.map((x) => vaos(blocos(x)))
        const r = Math.min(...entre) / Math.max(...dentro.flat())
        if (r < 2) out.push({ cont: d(el), entre, grupos: sub.map((x, i) => ({ g: d(x), dentro: dentro[i], filhos: blocos(x).map(d) })) })
      }
      return out
    })
    console.log("\n=== " + r + " @" + w); console.log(JSON.stringify(res, null, 1))
  }
}
await b.close()
