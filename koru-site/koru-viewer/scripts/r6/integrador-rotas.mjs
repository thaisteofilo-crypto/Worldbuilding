// R6 integrador: confere que as rotas respondem 200 e renderizam sem erro no console.
// Uso: node scripts/r6/integrador-rotas.mjs   (BASE=http://localhost:3000)
import { chromium } from "playwright"
const base = process.env.BASE ?? "http://localhost:3000"
const rotas = [
  "/", "/livro/01", "/contos/amara", "/biblia/parte-01", "/biblia/parte-06", "/mundo",
  "/personagens/temiku", "/perguntas-ao-mundo", "/entrar", "/admin", "/admin/leitoras",
  "/admin/conexoes", "/admin/arquivo", "/admin/texto/novo",
]
const b = await chromium.launch({ channel: "chrome" })
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } })
const sonda = async (rota) => {
  const p = await ctx.newPage()
  const erros = []
  p.on("console", (m) => m.type() === "error" && erros.push(m.text().slice(0, 300)))
  p.on("pageerror", (e) => erros.push("pageerror: " + e.message.slice(0, 300)))
  let status = 0
  try {
    const r = await p.goto(base + rota, { waitUntil: "networkidle", timeout: 120000 })
    status = r?.status() ?? 0
    await p.waitForTimeout(600)
  } catch (e) {
    erros.push("goto: " + e.message.slice(0, 200))
  }
  const h1 = await p.locator("h1").first().textContent({ timeout: 2000 }).catch(() => null)
  const overlay = await p.locator("nextjs-portal").count()
  let extra = null
  if (rota === "/admin") {
    extra = await p.$$eval('a[href^="/admin/texto/"]', (as) => as.map((a) => a.getAttribute("href")).filter((h) => !h.endsWith("/novo")))
  }
  await p.close()
  return { rota, status, h1: h1?.trim().slice(0, 60) ?? null, overlay, erros, extra }
}
const res = []
for (const r of rotas) {
  const x = await sonda(r)
  res.push(x)
  if (x.extra?.length) res.push(await sonda(x.extra[0]))
}
for (const r of res) console.log(JSON.stringify({ ...r, extra: undefined }))
await b.close()
