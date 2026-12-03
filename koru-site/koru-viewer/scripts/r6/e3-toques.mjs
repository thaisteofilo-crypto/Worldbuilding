// R6 E3 · PAR-01: conta os toques das tarefas T1, T2, T6, T8 e T9 a 390×844 e 1440×900
// e confere a primeira dobra da home (1 pílula preta, ordem Bíblia → contos → livro).
// Toque = clique/tap ou tecla de ação; digitar e rolar não contam (CRITERIOS-RODADA-6 §3).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 OUT=../ux/evidencias/R6/PAR-01 node scripts/r6/e3-toques.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const out = process.env.OUT ?? "."
fs.mkdirSync(out, { recursive: true })
const LIMITE = { T1: 2, T2: 1, T6: 2, T8: 3, T9: 2 }
const resultados = []
const b = await chromium.launch({ channel: "chrome" })

async function abrir(page, rota) {
  await page.goto(base + rota, { waitUntil: "networkidle", timeout: 120000 })
  await page.waitForTimeout(500)
}

function contador(page, movel) {
  let toques = 0
  return {
    get toques() {
      return toques
    },
    async tocar(loc) {
      toques++
      await loc.scrollIntoViewIfNeeded()
      if (movel) await loc.tap()
      else await loc.click()
    },
    async tecla(t) {
      toques++
      await page.keyboard.press(t)
    },
  }
}

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const movel = w < 768
  const novo = async () => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, hasTouch: movel, isMobile: movel })
    return { ctx, page: await ctx.newPage() }
  }
  const registrar = (id, toques, ok, nota) => {
    const dentro = ok && toques <= LIMITE[id]
    resultados.push({ largura: w, tarefa: id, toques, limite: LIMITE[id], concluida: ok, dentro, nota })
    console.log(`${w} ${id} toques=${toques}/${LIMITE[id]} ${dentro ? "OK" : "FALHA"} ${nota}`)
  }

  // Primeira dobra da home: pílulas pretas visíveis e ordem dos passos.
  {
    const { ctx, page } = await novo()
    await abrir(page, "/")
    const dobra = await page.evaluate(() => {
      const pretas = [...document.querySelectorAll("main [data-slot='button'][data-variant='primaria']")].filter((el) => {
        const r = el.getBoundingClientRect()
        const s = getComputedStyle(el)
        return r.width > 0 && r.top < innerHeight && r.bottom > 0 && s.visibility !== "hidden" && (s.backgroundColor.match(/\d+/g) ?? [255, 255, 255]).slice(0, 3).reduce((a, c) => a + Number(c), 0) < 200 && !el.closest("[hidden]")
      })
      return {
        pretas: pretas.map((e) => e.textContent.trim()),
        passos: [...document.querySelectorAll("[data-passo]")].map((e) => e.getAttribute("data-passo")),
        h1: document.querySelector("h1")?.textContent,
      }
    })
    console.log(w, "dobra", JSON.stringify(dobra))
    resultados.push({ largura: w, tarefa: "dobra-home", ...dobra })
    await page.screenshot({ path: path.join(out, `home-${w}-dobra.png`) })
    await ctx.close()
  }

  // T1 · começar a ler um conto (home)
  {
    const { ctx, page } = await novo()
    await abrir(page, "/")
    const t = contador(page, movel)
    await t.tocar(page.getByRole("link", { name: "Ler o primeiro conto" }))
    await page.waitForURL(/\/contos\//, { timeout: 120000 })
    const ok = await page.locator("main p").first().isVisible()
    registrar("T1", t.toques, ok, page.url().replace(base, ""))
    await ctx.close()
  }

  // T2 · continuar de onde parou (home com progresso salvo)
  {
    const { ctx, page } = await novo()
    await page.addInitScript(() => {
      localStorage.setItem(
        "koru:progresso:contos/amara",
        JSON.stringify({ slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() })
      )
    })
    await abrir(page, "/")
    const pretas = await page.locator("main [data-slot='button'][data-variant='primaria']:visible").evaluateAll((els) =>
      els.filter((e) => (getComputedStyle(e).backgroundColor.match(/\d+/g) ?? [255, 255, 255]).slice(0, 3).reduce((a, c) => a + Number(c), 0) < 200 && e.getBoundingClientRect().top < innerHeight).map((e) => e.textContent.trim())
    )
    const t = contador(page, movel)
    await t.tocar(page.getByRole("link", { name: "Continuar: Amara" }))
    await page.waitForURL(/\/contos\/amara#p-40/, { timeout: 120000 })
    registrar("T2", t.toques, pretas.length === 1 && pretas[0] === "Continuar: Amara", `${page.url().replace(base, "")} · pílulas pretas na dobra: ${JSON.stringify(pretas)}`)
    await page.goto(base + "/", { waitUntil: "networkidle" })
    await page.screenshot({ path: path.join(out, `home-${w}-com-progresso.png`) })
    await ctx.close()
  }

  // T6 · significado de um termo e voltar ao ponto (termo no texto)
  {
    const { ctx, page } = await novo()
    await abrir(page, "/contos/amara")
    const termo = page.locator("main button[data-glossario-termo], main button[aria-haspopup='dialog'][class*='termo'], main [data-glossario-termo]").first()
    await termo.scrollIntoViewIfNeeded()
    const yAntes = await page.evaluate(() => scrollY)
    const t = contador(page, movel)
    await t.tocar(termo)
    const dialogo = page.locator("[role=dialog]").first()
    await dialogo.waitFor({ state: "visible", timeout: 60000 })
    const texto = (await dialogo.innerText()).slice(0, 60).replace(/\s+/g, " ")
    await t.tecla("Escape")
    await dialogo.waitFor({ state: "hidden", timeout: 10000 })
    const yDepois = await page.evaluate(() => scrollY)
    const foco = await page.evaluate(() => document.activeElement?.getAttribute("data-glossario-termo") ?? document.activeElement?.tagName)
    registrar("T6", t.toques, Math.abs(yDepois - yAntes) < 4, `"${texto}" · rolagem ${yAntes}→${yDepois} · foco volta em ${foco}`)
    await ctx.close()
  }

  // T8 · enviar uma pergunta ao mundo (home)
  {
    const { ctx, page } = await novo()
    await abrir(page, "/")
    const t = contador(page, movel)
    if (movel) {
      await t.tocar(page.getByRole("button", { name: "Menu" }))
      await t.tocar(page.getByRole("link", { name: "Perguntas ao mundo" }))
    } else {
      await t.tocar(page.getByRole("navigation", { name: "Principal" }).getByRole("link", { name: "Perguntas" }))
    }
    await page.waitForURL(/\/perguntas-ao-mundo/, { timeout: 120000 })
    await page.getByLabel("Pergunte ao mundo").fill("De onde vem a luz no Akwu?")
    const pedido = page.waitForRequest((r) => r.url().includes("/api/koru-chat") && r.method() === "POST", { timeout: 30000 })
    await t.tocar(page.getByRole("button", { name: "Enviar pergunta" }))
    const enviado = await pedido.then(() => true).catch(() => false)
    registrar("T8", t.toques, enviado, enviado ? "POST /api/koru-chat enviado" : "sem envio")
    await ctx.close()
  }

  // T9 · abrir a ficha de uma personagem (home)
  {
    const { ctx, page } = await novo()
    await abrir(page, "/")
    const t = contador(page, movel)
    await t.tocar(page.locator("main a[href^='/personagens/']").first())
    await page.waitForURL(/\/personagens\//, { timeout: 120000 })
    registrar("T9", t.toques, true, page.url().replace(base, ""))
    await ctx.close()
  }
}
await b.close()

const saida = { quando: new Date().toISOString(), rodada: "R6 rodada 1 (E3)", base, resultados }
fs.writeFileSync(path.join(out, "e3-toques.json"), JSON.stringify(saida, null, 2))
const falhas = resultados.filter((r) => r.tarefa.startsWith("T") && !r.dentro)
console.log(falhas.length ? `FALHAS: ${falhas.length}` : "todas as tarefas dentro do limite")
process.exitCode = falhas.length ? 1 : 0
