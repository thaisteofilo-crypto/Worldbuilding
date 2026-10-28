import { appendFileSync, mkdirSync } from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { varrerAxe } from "../e2e/_helpers/axe"
import { fracaoFocoCoberta } from "../e2e/_helpers/fixed-overlap"
import { alvosPequenos, excessoHorizontal } from "../e2e/_helpers/measure"
import { ehMobile, LARGURAS_OVERFLOW } from "../e2e/_helpers/viewports"

import { ROTAS_ADMIN, ROTAS_LEITOR, ROTAS_LEITURA, TODAS } from "./_rotas"

/*
 * P8 · auditorias transversais (A11Y-01, A11Y-02, A11Y-03, A11Y-04, A11Y-06,
 * A11Y-08, A11Y-10, MOB-01, HEU-05). Roda nos 2 viewports; as varreduras de
 * largura rodam só uma vez (projeto *-1440), porque trocam o viewport.
 * Resultados detalhados em test-results/a11y/<projeto>.jsonl.
 */

function registrar(dados: Record<string, unknown>) {
  const pasta = path.join("test-results", "a11y")
  mkdirSync(pasta, { recursive: true })
  appendFileSync(path.join(pasta, `${test.info().project.name}.jsonl`), JSON.stringify(dados) + "\n")
}

async function abrir(page: Page, rota: string) {
  await page.goto(rota, { waitUntil: "domcontentloaded" })
  // Sem sessão de admin (produção sem conta de teste) o admin vai para /entrar.
  test.skip(rota.startsWith("/admin") && new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
  await page.waitForLoadState("networkidle", { timeout: 8_000 }).catch(() => {})
  // Fontes e hidratação assentadas antes de medir.
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

const IGNORAR_AXE = ["nextjs-portal"]

/* ─── A11Y-02, A11Y-06, A11Y-07, A11Y-09: axe em todas as rotas ────── */

test.describe("axe sem violações críticas ou sérias", () => {
  for (const rota of TODAS) {
    test(rota, async ({ page }) => {
      await abrir(page, rota)
      const violacoes = await varrerAxe(page, { excluir: IGNORAR_AXE })
      const graves = violacoes.filter((v) => v.impact === "critical" || v.impact === "serious")
      registrar({ teste: "axe", rota, total: violacoes.length, graves: graves.map((v) => `${v.id}:${v.nodes.length}`) })
      expect(
        graves.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(" ")).slice(0, 3).join(" | ")}`)
      ).toEqual([])
    })
  }
})

test.describe("axe com painéis abertos", () => {
  test("menu aberto", async ({ page }) => {
    // O menu é a navegação do celular (no desktop as 3 portas ficam no cabeçalho).
    await page.setViewportSize({ width: 390, height: 844 })
    await abrir(page, "/")
    await page.locator("header").getByRole("button", { name: /menu/i }).click()
    await expect(page.getByRole("dialog")).toBeVisible()
    const graves = (await varrerAxe(page, { excluir: IGNORAR_AXE })).filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    )
    expect(graves.map((v) => v.id)).toEqual([])
  })

  test("sumário aberto (mobile) e player tocando", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await expect.poll(() => page.evaluate(() => document.documentElement.className)).toMatch(/cromo/)
    test.skip((await page.getByRole("button", { name: /^Ouvir Amara/ }).count()) === 0, "sem faixa publicada neste servidor")
    const ouvir = ehMobile(page)
      ? page.getByRole("button", { name: /^Ouvir Amara/ })
      : page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ })
    await ouvir.click()
    await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
    if (ehMobile(page)) {
      await page.getByRole("button", { name: "Sumário" }).click()
      await expect(page.getByRole("dialog")).toBeVisible()
    }
    const graves = (await varrerAxe(page, { excluir: IGNORAR_AXE })).filter(
      (v) => v.impact === "critical" || v.impact === "serious"
    )
    expect(graves.map((v) => v.id)).toEqual([])
  })
})

/* ─── A11Y-01: alvos ≥ 44×44 ──────────────────────────────────────── */

test.describe("alvos de toque ≥ 44px", () => {
  for (const rota of TODAS) {
    test(rota, async ({ page }) => {
      await abrir(page, rota)
      const pequenos = await alvosPequenos(page)
      registrar({ teste: "alvos", rota, pequenos })
      expect(pequenos).toEqual([])
    })
  }
})

/* ─── A11Y-06: títulos, marcos, 1 h1 ──────────────────────────────── */

test("1 h1 por página, <title> no formato '[título] · Korú' e único por rota", async ({ page }) => {
  test.setTimeout(300_000)
  const titulos = new Map<string, string>()
  const falhas: string[] = []
  for (const rota of TODAS) {
    await abrir(page, rota)
    const h1 = await page.locator("h1").count()
    if (h1 !== 1) falhas.push(`${rota}: ${h1} h1`)
    const titulo = await page.title()
    if (rota !== "/" && !/^.+ · Korú$/.test(titulo)) falhas.push(`${rota}: título "${titulo}"`)
    const repetida = [...titulos.entries()].find(([, t]) => t === titulo)
    if (repetida && !rota.startsWith("/admin")) falhas.push(`${rota}: título repetido de ${repetida[0]}`)
    titulos.set(rota, titulo)
    const marcos = await page.evaluate(() => ({
      main: document.querySelectorAll("main").length,
      lang: document.documentElement.lang,
    }))
    if (marcos.main !== 1) falhas.push(`${rota}: ${marcos.main} <main>`)
    if (marcos.lang !== "pt-BR") falhas.push(`${rota}: lang ${marcos.lang}`)
  }
  registrar({ teste: "titulos", titulos: Object.fromEntries(titulos) })
  expect(falhas).toEqual([])
})

/* ─── A11Y-04: link de pular é o primeiro focável ─────────────────── */

test.describe("link de pular é o 1º focável", () => {
  for (const rota of TODAS) {
    test(rota, async ({ page, browserName }) => {
      test.skip(browserName === "webkit", "Tab do WebKit não percorre links por padrão")
      await abrir(page, rota)
      await page.keyboard.press("Tab")
      await expect(page.locator(":focus")).toHaveText(/^Pular para o (texto|conteúdo)$/)
    })
  }
})

/* ─── A11Y-03: foco visível e nunca coberto ───────────────────────── */

test.describe("foco visível com 2px e nunca coberto", () => {
  for (const rota of [...ROTAS_LEITOR.slice(0, 12), ...ROTAS_ADMIN.slice(0, 4)]) {
    test(rota, async ({ page, browserName }) => {
      test.skip(browserName === "webkit", "Tab do WebKit não percorre links por padrão")
      await abrir(page, rota)
      const falhas: string[] = []
      let parcialmente = 0
      const N = 25
      for (let i = 0; i < N; i++) {
        await page.keyboard.press("Tab")
        await page.waitForTimeout(60)
        const foco = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null
          // nextjs-portal é o indicador do next dev (não existe em produção).
          if (!el || el === document.body || el.tagName === "NEXTJS-PORTAL") return null
          const s = getComputedStyle(el)
          const anel = parseFloat(s.outlineWidth) || 0
          const sombra = /\b(\d+(?:\.\d+)?)px\b(?![^(]*\))/.exec(s.boxShadow ?? "")
          return {
            nome: (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40),
            contorno: s.outlineStyle !== "none" ? anel : 0,
            sombra: s.boxShadow !== "none" && sombra ? 2 : 0,
          }
        })
        if (!foco) continue
        if (Math.max(foco.contorno, foco.sombra) < 2) falhas.push(`contorno < 2px em "${foco.nome}"`)
        const coberta = await fracaoFocoCoberta(page)
        if (coberta >= 1) falhas.push(`foco coberto em "${foco.nome}"`)
        else if (coberta > 0) parcialmente++
      }
      registrar({ teste: "foco", rota, falhas, parcialmente, de: N })
      expect(falhas).toEqual([])
      expect(parcialmente / N).toBeLessThanOrEqual(0.05)
    })
  }
})

/* ─── A11Y-08: movimento reduzido ─────────────────────────────────── */

test("movimento reduzido: sem deslocamento e só fades de até 150ms", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  const problemas: string[] = []
  const coletar = async (momento: string) => {
    const achados = await page.evaluate(() => {
      const ruins: string[] = []
      for (const a of document.getAnimations()) {
        const efeito = a.effect as KeyframeEffect | null
        const quadros = efeito?.getKeyframes?.() ?? []
        const props = new Set<string>()
        for (const q of quadros) for (const k of Object.keys(q)) props.add(k)
        if ("transitionProperty" in a) props.add(String((a as unknown as { transitionProperty: string }).transitionProperty))
        const desloca = [...props].some((p) => /transform|translate|scale|rotate|top|left|height|width/.test(p))
        const duracao = Number(efeito?.getTiming().duration ?? 0)
        const alvo = (efeito?.target as HTMLElement | null)?.getAttribute?.("data-slot") ?? (efeito?.target as Element | null)?.tagName ?? "?"
        if (desloca && duracao > 0) ruins.push(`${alvo}: ${[...props].join(",")} ${duracao}ms`)
        else if (duracao > 150) ruins.push(`${alvo}: ${duracao}ms`)
      }
      return ruins
    })
    for (const a of achados) problemas.push(`${momento} → ${a}`)
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await abrir(page, "/")
  await coletar("home")
  await page.locator("header").getByRole("button", { name: /menu/i }).click()
  await page.waitForTimeout(30)
  await coletar("menu abrindo")
  await page.keyboard.press("Escape")
  await abrir(page, "/contos/amara")
  await page.evaluate(() => window.scrollBy(0, 1200))
  await page.waitForTimeout(30)
  await coletar("leitura rolando")
  if (ehMobile(page)) {
    await page.evaluate(() => window.scrollBy(0, -60))
    await page.waitForTimeout(400)
    await page.getByRole("button", { name: "Sumário" }).click()
    await page.waitForTimeout(30)
    await coletar("sumário abrindo")
  }
  registrar({ teste: "reduced-motion", problemas })
  expect(problemas).toEqual([])
})

/* ─── MOB-01: sem rolagem horizontal em 7 larguras, 200% e 320 ────── */

test.describe("sem rolagem horizontal", () => {
  for (const rota of TODAS) {
    test(rota, async ({ page }, info) => {
      test.skip(!info.project.name.endsWith("1440"), "varredura de larguras roda uma vez, no projeto desktop")
      test.setTimeout(180_000)
      const excessos: string[] = []
      for (const largura of LARGURAS_OVERFLOW) {
        await page.setViewportSize({ width: largura, height: 900 })
        await abrir(page, rota)
        const e = await excessoHorizontal(page)
        if (e > 0) excessos.push(`${largura}px: ${e}px`)
      }
      // Texto a 200% (WCAG 1.4.4): a escala do site é em rem.
      for (const largura of [1280]) {
        await page.setViewportSize({ width: largura, height: 900 })
        await abrir(page, rota)
        await page.evaluate(() => (document.documentElement.style.fontSize = "200%"))
        await page.waitForTimeout(100)
        const e = await excessoHorizontal(page)
        if (e > 0) excessos.push(`texto 200% a ${largura}px: ${e}px`)
      }
      registrar({ teste: "overflow", rota, excessos })
      expect(excessos).toEqual([])
    })
  }
})

/* ─── HEU-05: linguagem ───────────────────────────────────────────── */

const PROIBIDOS = [
  /\bdraft\b/i,
  /\bpublished\b/i,
  /\bupload\b/i,
  /\bdashboard\b/i,
  /\bleads?\b/i,
  /\bloading\b/i,
  /\bsubmit\b/i,
  /\bclick\b/i,
  /lorem/i,
  /em construção/i,
  /\bundefined\b/,
  /\bNaN\b/,
  /\bnull\b/,
  /\b(error|exception|stack)\b/i,
  /\b(400|401|403|404|500|502|503)\b/,
  /\[object Object\]/,
]

test.describe("linguagem humana em pt-BR", () => {
  for (const rota of TODAS) {
    test(rota, async ({ page }) => {
      await abrir(page, rota)
      // Só a interface: o texto literário (corpo da leitura) fica de fora.
      const texto = await page.evaluate(() => {
        const clone = document.body.cloneNode(true) as HTMLElement
        clone
          .querySelectorAll("[data-slot='leitura-corpo'], script, style, nextjs-portal, [aria-hidden='true'], .ProseMirror")
          .forEach((n) => n.remove())
        return clone.innerText
      })
      const achados = PROIBIDOS.filter((r) => r.test(texto)).map((r) => `${r} → "${texto.match(r)?.[0]}"`)
      registrar({ teste: "linguagem", rota, achados })
      expect(achados).toEqual([])
    })
  }
})

/* ─── A11Y-10: leitura sem JavaScript ─────────────────────────────── */

test.describe("texto visível sem JavaScript", () => {
  test.use({ javaScriptEnabled: false })
  for (const rota of ROTAS_LEITURA) {
    test(rota, async ({ page }) => {
      await page.goto(rota)
      const p = page.locator("[data-slot='leitura-corpo'] p").first()
      await expect(p).toBeVisible()
      expect(((await p.textContent()) ?? "").trim().length).toBeGreaterThan(20)
      await expect(page.locator("h1")).toBeVisible()
    })
  }
})

/* ─── A11Y-04: tarefas só com teclado ─────────────────────────────── */

/** Tab até o foco cair no elemento que casa com o seletor (no máximo `max` Tabs). */
async function tabAte(page: Page, casa: (el: Element) => boolean, max = 80) {
  const fonte = casa.toString()
  for (let i = 0; i < max; i++) {
    await page.keyboard.press("Tab")
    const ok = await page.evaluate((f) => {
      const fn = new Function(`return (${f})`)() as (el: Element) => boolean
      return document.activeElement ? fn(document.activeElement) : false
    }, fonte)
    if (ok) return
  }
  throw new Error(`foco não chegou ao alvo em ${max} Tabs`)
}

test.describe("tarefas só com teclado", () => {
  test.beforeEach(({ browserName, page }) => {
    test.skip(browserName === "webkit", "Tab do WebKit não percorre links por padrão")
    test.skip(ehMobile(page), "teclado: medido no desktop")
  })

  test("abrir uma história pelo índice", async ({ page }) => {
    await abrir(page, "/")
    await tabAte(page, (el) => el.getAttribute("href") === "/contos/amara")
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\/contos\/amara/)
  })

  test("ir à seção N pelo sumário e acionar Próximo", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await tabAte(page, (el) => /^IV\./.test(el.textContent?.trim() ?? "") && !!el.closest("nav"))
    await page.keyboard.press("Enter")
    await expect
      .poll(() => page.evaluate(() => document.getElementById("iv-o-que-chegou-perto-sem-chegar")!.getBoundingClientRect().top))
      .toBeLessThan(140)
    await page.locator("[data-slot='proximo']").focus()
    await page.keyboard.press("Enter")
    await expect(page).not.toHaveURL(/\/contos\/amara$/)
  })

  test("tocar, pausar e avançar o áudio", async ({ page }) => {
    await abrir(page, "/contos/amara")
    test.skip((await page.getByRole("button", { name: /^Ouvir Amara/ }).count()) === 0, "sem faixa publicada neste servidor")
    await tabAte(page, (el) => /^Ouvir Amara/.test(el.getAttribute("aria-label") ?? el.textContent ?? ""))
    await page.keyboard.press("Enter")
    await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
    // O foco segue do "Ouvir" para o play/pausa do player que aparece no lugar.
    await expect(page.locator(":focus")).toHaveAttribute("aria-label", /^Pausar/)
    await page.keyboard.press("Enter")
    await expect.poll(() => page.evaluate(() => document.querySelector("audio")?.paused)).toBe(true)
  })

  test("abrir e fechar o menu", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await abrir(page, "/")
    await tabAte(page, (el) => /menu/i.test(el.getAttribute("aria-label") ?? el.textContent ?? ""), 20)
    await page.keyboard.press("Enter")
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toBeHidden()
    expect(await page.evaluate(() => /menu/i.test(document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent ?? ""))).toBe(true)
  })

  test("publicar e despublicar um texto", async ({ page }, info) => {
    const titulo = `Teclado ${info.project.name} ${Date.now()}`
    await abrir(page, "/admin/texto/novo")
    await tabAte(page, (el) => el.tagName === "INPUT")
    await page.keyboard.type(titulo)
    await tabAte(page, (el) => el.textContent?.trim() === "Criar rascunho", 10)
    await page.keyboard.press("Enter")
    await page.waitForURL(/\/admin\/texto\/contos\//)
    await tabAte(page, (el) => el.textContent?.trim() === "Publicar")
    await page.keyboard.press("Enter")
    await tabAte(page, (el) => el.textContent?.trim().startsWith("Agora") ?? false, 15)
    await page.keyboard.press("Enter")
    await expect(page.locator("[data-slot=barra-publicar]")).toContainText("No ar")
    await tabAte(page, (el) => el.textContent?.trim() === "Desfazer", 60)
    await page.keyboard.press("Enter")
    await expect(page.locator("[data-slot=barra-publicar]")).toContainText("Rascunho")
  })

  test("ver o painel de leitoras", async ({ page }) => {
    await abrir(page, "/admin")
    await tabAte(page, (el) => el.textContent?.trim() === "Leitoras", 20)
    await page.keyboard.press("Enter")
    await expect(page).toHaveURL(/\/admin\/leitoras$/)
  })

  test("fazer login (campos e envio só com teclado)", async ({ page }) => {
    await abrir(page, "/entrar")
    await tabAte(page, (el) => el.getAttribute("autocomplete") === "email")
    await page.keyboard.type("leitora@exemplo.com")
    await page.keyboard.press("Tab")
    await page.keyboard.type("senha-errada-123")
    await page.keyboard.press("Enter")
    // Sem Supabase o login falha: o erro precisa aparecer em texto, anunciado.
    await expect(page.locator("[role=alert], [aria-live]").filter({ hasText: /\S/ }).first()).toBeVisible({ timeout: 15_000 })
  })
})
