import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"

import AxeBuilder from "@axe-core/playwright"
import { expect, test, type Page } from "@playwright/test"

/*
 * A11Y ciclo 1 (frente a11y). Grava evidência em ../ux/evidencias/<ID>/c1-<projeto>-<rota>.json.
 *   E2E_BASE_URL=http://localhost:3200 npx playwright test tests/a11y/ciclo1-alvos.spec.ts --project=chromium-390 --workers=1
 *
 * A11Y-01: nenhum controle (fora do texto corrido) abaixo de 44x44.
 * A11Y-02/10: axe (wcag2a/aa/aaa + best-practice + target-size) sem violações sérias/críticas.
 * A11Y-03: o elemento focado não fica coberto (elementFromPoint nos 4 cantos + centro).
 * A11Y-08: com reduced-motion, nenhuma transição/animação acima de 150 ms em elementos visíveis.
 */

const EVID = path.join("..", "ux", "evidencias")
const ROTAS = ["/", "/mundo", "/contos/amara", "/biblia/parte-03", "/livro/01", "/entrar", "/nao-existe-xyz"]

function registrar(id: string, rota: string, dados: unknown) {
  const pasta = path.join(EVID, id)
  mkdirSync(pasta, { recursive: true })
  const nome = `c1-${test.info().project.name}-${rota.replace(/[^a-z0-9]+/gi, "_") || "home"}.json`
  writeFileSync(path.join(pasta, nome), JSON.stringify({ rota, dados, em: new Date().toISOString() }, null, 2))
}

async function abrir(page: Page, rota: string) {
  for (let t = 1; ; t++) {
    try {
      await page.goto(rota, { waitUntil: "domcontentloaded", timeout: 90_000 })
      await page.waitForLoadState("load", { timeout: 60_000 }).catch(() => {})
      return
    } catch (e) {
      if (t >= 3) throw e
    }
  }
}


test.setTimeout(180_000)

for (const rota of ROTAS) {
  test(`A11Y-01/02/10 alvos e axe: ${rota}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await abrir(page, rota)

    // Alvos fora do texto corrido (links/botões dentro de <p>/<li> de prosa ficam na exceção "inline" da WCAG 2.5.8).
    const pequenos = await page.evaluate(() => {
      const sel = 'button, [role="button"], input:not([type="hidden"]), select, a[href], [role="tab"], [role="switch"]'
      const out: { nome: string; w: number; h: number }[] = []
      for (const el of Array.from(document.querySelectorAll<HTMLElement>(sel))) {
        const r = el.getBoundingClientRect()
        if (!r.width || !r.height) continue
        const st = getComputedStyle(el)
        if (st.visibility === "hidden" || el.closest("[inert],[aria-hidden='true']")) continue
        if (el.closest("p, .prose, article li, [data-texto-corrido]")) continue
        if (el.classList.contains("sr-only") || el.matches(":not(:focus-within).sr-only")) continue
        // Checkbox/rádio contam pela área do <label> que os envolve.
        let alvo = r
        if (el instanceof HTMLInputElement && (el.type === "checkbox" || el.type === "radio")) {
          const lab = el.closest("label")
          if (lab) alvo = lab.getBoundingClientRect()
        }
        if (Math.round(alvo.width) < 44 || Math.round(alvo.height) < 44) {
          out.push({ nome: (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 60), w: Math.round(alvo.width), h: Math.round(alvo.height) })
        }
      }
      return out
    })

    const axe = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "wcag2aaa", "best-practice"])
      .analyze()
    const graves = axe.violations
      .filter((v) => v.impact === "serious" || v.impact === "critical")
      .map((v) => ({ id: v.id, impact: v.impact, nos: v.nodes.length, alvo: v.nodes.slice(0, 3).map((n) => n.target.join(" ")) }))

    registrar("A11Y-01", rota, { pequenos })
    registrar("A11Y-10", rota, { graves, total: axe.violations.map((v) => `${v.id}:${v.impact}`) })

    expect(pequenos, "alvos < 44x44").toEqual([])
    expect(graves, "axe sério/crítico").toEqual([])
  })
}

test("A11Y-01 pontos do carrossel da home medem 44x44", async ({ page }) => {
  await abrir(page, "/")
  const pontos = page.getByRole("list", { name: "Escolher obra" }).getByRole("button")
  await expect(pontos).toHaveCount(4)
  const medidas = await pontos.evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)] }))
  registrar("A11Y-01", "/carrossel", { medidas })
  for (const [w, h] of medidas) expect(Math.min(w, h)).toBeGreaterThanOrEqual(44)
  // Teclado: ativar o 3º ponto troca o slide e anuncia.
  await pontos.nth(2).focus()
  await page.keyboard.press("Enter")
  await expect(pontos.nth(2)).toHaveAttribute("aria-current", "true")
})

test("A11Y-03 foco nunca coberto por elementos fixos", async ({ page }) => {
  for (const rota of ["/", "/contos/amara", "/livro/01"]) {
    await abrir(page, rota)
    const cobertos: string[] = []
    for (let i = 0; i < 30; i++) {
      await page.keyboard.press("Tab")
      const r = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null
        if (!el || el === document.body) return null
        const b = el.getBoundingClientRect()
        if (!b.width || !b.height) return null
        const pts = [[b.left + 2, b.top + 2], [b.right - 2, b.top + 2], [b.left + 2, b.bottom - 2], [b.right - 2, b.bottom - 2], [b.left + b.width / 2, b.top + b.height / 2]]
        const dentro = pts.filter(([x, y]) => x >= 0 && y >= 0 && x < innerWidth && y < innerHeight)
        if (!dentro.length) return null
        const livres = dentro.filter(([x, y]) => { const h = document.elementFromPoint(x, y); return !!h && (el.contains(h) || h.contains(el)) })
        const st = getComputedStyle(el)
        return { nome: (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40), livres: livres.length, total: dentro.length, outline: `${st.outlineStyle} ${st.outlineWidth}` }
      })
      if (r && r.livres === 0) cobertos.push(`${rota}: ${r.nome}`)
    }
    registrar("A11Y-03", rota, { cobertos })
    expect(cobertos).toEqual([])
  }
})

test("A11Y-08 reduced-motion: sem transição/animação > 150 ms", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await abrir(page, "/")
  const medir = () =>
    page.evaluate(() => {
      const ms = (v: string) => Math.max(...v.split(",").map((s) => (s.trim().endsWith("ms") ? parseFloat(s) : parseFloat(s) * 1000)))
      const longos: string[] = []
      for (const el of Array.from(document.querySelectorAll<HTMLElement>("body *"))) {
        const st = getComputedStyle(el)
        const t = ms(st.transitionDuration)
        const a = st.animationName !== "none" ? ms(st.animationDuration) : 0
        if ((t > 150 && st.transitionProperty !== "none") || a > 150) longos.push(`${el.tagName}.${String(el.className).slice(0, 40)} t=${t} a=${a}`)
      }
      const transform = document.getAnimations().filter((an) => JSON.stringify((an.effect as KeyframeEffect | null)?.getKeyframes?.() ?? []).includes("transform")).length
      return { longos: longos.slice(0, 20), nLongos: longos.length, transform }
    })
  const inicial = await medir()
  // Abre o menu (mobile) ou a busca, se existirem, e mede de novo.
  const menu = page.getByRole("button", { name: /menu/i }).first()
  if (await menu.isVisible().catch(() => false)) await menu.click()
  else await page.keyboard.press("Control+k")
  await page.waitForTimeout(400)
  const aberto = await medir()
  registrar("A11Y-08", "/", { inicial, aberto })
  expect(inicial.nLongos + aberto.nLongos).toBe(0)
  expect(aberto.transform).toBe(0)
})
