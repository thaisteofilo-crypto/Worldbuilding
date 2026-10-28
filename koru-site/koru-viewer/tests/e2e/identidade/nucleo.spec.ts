import fs from "node:fs"
import path from "node:path"

import { expect, test, type Page, type TestInfo } from "@playwright/test"

/*
 * Núcleo visual (IDV-01, IDV-04, IDV-06), medido nos projetos 390 e 1440.
 * IDV-01: tokens sem uso / indefinidos, cor literal fora dos arquivos de
 *   token, classes de raio/sombra fora da lista, header 53–60px com fio de
 *   1px e gutter de 18±2px a 390.
 * IDV-04: ≤ 3 tuplas de botão (+1 flutuante), ≤ 1 pílula preta por viewport
 *   e todo botão com ≥ 44px de altura no mobile.
 * IDV-06: CLS = 0 nas aberturas e alt presente em toda <img>.
 * Grava o resumo em ../ux/evidencias/IDV-01, IDV-04 e IDV-06.
 */

const raiz = process.cwd()
const evid = (id: string) => path.resolve(__dirname, "../../../../ux/evidencias", id)
function gravar(id: string, nome: string, dados: unknown) {
  fs.mkdirSync(evid(id), { recursive: true })
  fs.writeFileSync(path.join(evid(id), nome), JSON.stringify(dados, null, 2))
}

function fontes(): [string, string][] {
  const lista: [string, string][] = []
  const andar = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (["node_modules", ".next", "content"].includes(e.name)) continue
      const p = path.join(d, e.name)
      if (e.isDirectory()) andar(p)
      else if (/\.(tsx?|css)$/.test(e.name)) lista.push([path.relative(raiz, p).replace(/\\/g, "/"), fs.readFileSync(p, "utf8")])
    }
  }
  for (const d of ["app", "components", "lib"]) andar(path.join(raiz, d))
  return lista
}

test.describe("IDV-01 tokens (estático)", () => {
  test.beforeEach(({}, info: TestInfo) => test.skip(info.project.name !== "chromium-1440", "estático: roda uma vez"))

  test("0 tokens sem uso, 0 indefinidos, cor literal só nos arquivos de token, raio/sombra da lista", () => {
    const arquivos = fontes()
    const css = fs.readFileSync(path.join(raiz, "app/globals.css"), "utf8")
    const tema = css.match(/@theme static \{([\s\S]*?)\n\}/)?.[1] ?? ""
    const tokens = [...new Set([...tema.matchAll(/^\s*--((?:color|radius|shadow|text)-[a-z0-9-]+?)(?:--[a-z-]+)?\s*:/gm)].map((m) => m[1]))]
    const resto = arquivos.map(([f, s]) => (f === "app/globals.css" ? s.replace(/@theme static \{[\s\S]*?\n\}/, "") : s)).join("\n")
    // Nomes dinâmicos: cor("x") vira var(--color-x); HEX.x / ["x", "y"] nas peças de next/og.
    const dinamicos = new Set([
      ...[...resto.matchAll(/cor\("([a-z0-9-]+)"\)/g)].map((m) => `color-${m[1]}`),
      ...[...resto.matchAll(/HEX\.([a-z]+)/g)].map((m) => `color-${m[1]}`),
      ...arquivos.filter(([, s]) => /HEX\[/.test(s)).flatMap(([, s]) => [...s.matchAll(/"([a-z-]+)"/g)].map((m) => `color-${m[1]}`)),
    ])
    const semUso = tokens.filter((t) => {
      if (dinamicos.has(t)) return false
      const [tipo, ...r] = t.split("-")
      const nome = r.join("-")
      const fim = "(?![a-z0-9-])"
      const classe =
        tipo === "color" ? `(bg|text|border|fill|stroke|ring|outline|decoration|from|to|via|divide|placeholder|caret|accent)-${nome}`
        : tipo === "radius" ? `rounded(-[trblse]{1,2})?-${nome}`
        : `${tipo}-${nome}`
      return !new RegExp(`--${t}${fim}|${classe}${fim}`).test(resto)
    })

    const definidas = new Set([
      ...arquivos.flatMap(([, s]) => [...s.matchAll(/(?:^|[\s{;"'`(])--([a-z][a-z0-9-]*)\s*["'`]?\s*:/gm)].map((m) => m[1])),
      ...arquivos.flatMap(([, s]) => [...s.matchAll(/["'`]--([a-z][a-z0-9-]*)["'`]/g)].map((m) => m[1])),
      ...arquivos.flatMap(([, s]) => [...s.matchAll(/variable:\s*"--([a-z0-9-]+)"/g)].map((m) => m[1])),
    ])
    // Comentários citam var(--color-*) como exemplo: não contam como uso.
    const usadas = new Set(arquivos.flatMap(([, s]) => [...s.replace(/\/\*[\s\S]*?\*\/|(^|[^:])\/\/.*$/gm, "$1").matchAll(/var\(--([a-z][a-z0-9-]*)\)?/g)].map((m) => m[1])))
    // Tailwind gera --tw-* e o radix --radix-*: não são tokens do projeto.
    const indefinidas = [...usadas].filter((v) => !definidas.has(v) && !/^(tw|radix)-/.test(v) && !/\$\{/.test(v) && !v.endsWith("-")).filter((v) => !tokens.includes(v))
      .filter((v) => !/^(color|radius|shadow|text|font|breakpoint)-/.test(v) || !new RegExp(`--${v}\\s*:`).test(css))

    // Cor literal: só app/globals.css, o espelho gerado e o gerador Doppler (2 exceções comentadas).
    // rgb(...) só conta com número dentro: a função rgb(hex) de lib/grafismo/faixas.ts não é cor.
    const EXCECOES = ["app/globals.css", "lib/social/cores.ts", "lib/grafismo/base.ts"]
    const literais = arquivos
      .filter(([f]) => !EXCECOES.includes(f))
      .flatMap(([f, s]) =>
        s.split("\n").flatMap((l, i) => (/^\s*(\*|\/\*|\/\/)/.test(l) ? [] : /(#[0-9a-f]{6}\b|#[0-9a-f]{3}\b|(?<![\w$.])(rgba?|hsla?|oklch)\(\s*[\d.])/i.test(l.replace(/&#\d+;/g, "")) ? [`${f}:${i + 1}`] : [])),
      )

    // Raio e sombra: só rounded-{sm,md,lg,full,none} e shadow-{pill,float,sheet,none}.
    const foraDaLista = arquivos
      .filter(([f]) => /\.tsx?$/.test(f) && f !== "lib/utils.ts")
      .flatMap(([f, s]) =>
        [...s.matchAll(/(?<![\w-])(rounded(?:-[trblse]{1,2})?(?:-[a-z0-9[\]]+)?|shadow(?:-[a-z0-9[\]]+)?)(?=["'`\s])/g)]
          .map((m) => m[1])
          .filter((c) => !/^rounded(-[trblse]{1,2})?-(sm|md|lg|full|none)$/.test(c) && !/^shadow-(pill|float|sheet|none)$/.test(c))
          .map((c) => `${f}: ${c}`),
      )

    gravar("IDV-01", "tokens.json", { tokens: tokens.length, semUso, indefinidas, literais, foraDaLista })
    expect(semUso, "tokens sem uso").toEqual([])
    expect(literais, "cor literal fora dos arquivos de token").toEqual([])
    expect(foraDaLista, "raio/sombra fora da lista").toEqual([])
    expect(indefinidas, "var() sem definição").toEqual([])
  })
})

const LEITOR = ["/", "/contos/amara", "/livro/01", "/mundo", "/personagens", "/biblia/parte-03"]

test.describe("IDV-01 header e gutter", () => {
  for (const url of LEITOR) {
    test(`header 53–60px com fio de 1px e gutter em ${url}`, async ({ page }, info) => {
      expect((await page.goto(url))?.ok()).toBe(true)
      const m = await page.evaluate(() => {
        const h = document.querySelector("header")!
        const cs = getComputedStyle(h)
        const grid = document.querySelector<HTMLElement>(".main-grid, .site-container")
        return {
          altura: Math.round(h.getBoundingClientRect().height),
          fio: cs.borderBottomWidth + " " + cs.borderBottomStyle,
          gutter: grid ? parseFloat(getComputedStyle(grid).paddingLeft) : null,
        }
      })
      gravar("IDV-01", `${info.project.name}${url.replace(/\//g, "_") || "_"}.json`, { url, ...m })
      expect(m.altura).toBeGreaterThanOrEqual(53)
      expect(m.altura).toBeLessThanOrEqual(60)
      expect(m.fio).toBe("1px solid")
      if (info.project.name.endsWith("390") && m.gutter !== null) expect(Math.abs(m.gutter - 18)).toBeLessThanOrEqual(2)
    })
  }
})

async function botoes(page: Page) {
  return page.evaluate(() => {
    const vh = innerHeight
    const lista = [...document.querySelectorAll<HTMLElement>("button, a[role=button], [data-slot=button], input[type=submit]")].filter((b) => {
      const r = b.getBoundingClientRect()
      return r.width > 0 && r.height > 0 && !b.closest("[aria-hidden=true], [inert], .sr-only") && getComputedStyle(b).visibility !== "hidden"
    })
    const tuplas = new Map<string, string>()
    const baixos: string[] = []
    let pretasNoViewport = 0
    for (const b of lista) {
      const cs = getComputedStyle(b)
      const r = b.getBoundingClientRect()
      const transparente = cs.backgroundColor === "rgba(0, 0, 0, 0)" && cs.borderTopWidth === "0px"
      // Botões sem fundo nem fio são texto/ícone (links de ação), não tipo visual de botão.
      if (!transparente) {
        const raio = parseFloat(cs.borderTopLeftRadius) >= r.height / 2 - 1 ? "pilula" : cs.borderTopLeftRadius
        const t = [cs.backgroundColor, cs.borderTopWidth, raio, cs.boxShadow !== "none" ? "sombra" : ""].join("|")
        if (!tuplas.has(t)) tuplas.set(t, (b.getAttribute("aria-label") || b.textContent || "").trim().slice(0, 30))
        if (cs.backgroundColor === "rgb(0, 0, 0)" && raio === "pilula" && r.top < vh && r.bottom > 0 && !b.dataset.flutuante) pretasNoViewport++
      }
      // Alvo de toque: o próprio botão ou um ::after que amplia a área.
      const after = getComputedStyle(b, "::after")
      const alvo = Math.max(r.height, after.content !== "none" && after.position === "absolute" ? parseFloat(after.height) || 0 : 0)
      if (alvo < 44) baixos.push(`${Math.round(r.height)}px "${(b.getAttribute("aria-label") || b.textContent || "").trim().slice(0, 30)}"`)
    }
    return { total: lista.length, tuplas: Object.fromEntries(tuplas), baixos, pretasNoViewport }
  })
}

test.describe("IDV-04 botões", () => {
  for (const url of ["/", "/livro/01", "/contos/amara", "/mundo", "/personagens/temiku", "/entrar"]) {
    test(`tuplas, pílula preta e 44px em ${url}`, async ({ page }, info) => {
      expect((await page.goto(url))?.ok()).toBe(true)
      const m = await botoes(page)
      gravar("IDV-04", `${info.project.name}${url.replace(/\//g, "_") || "_"}.json`, { url, ...m })
      expect(Object.keys(m.tuplas).length).toBeLessThanOrEqual(4)
      expect(m.pretasNoViewport).toBeLessThanOrEqual(1)
      if (info.project.name.endsWith("390")) expect(m.baixos).toEqual([])
    })
  }
})

test.describe("IDV-06 slots de imagem sem salto", () => {
  for (const url of ["/", "/livro/01", "/contos/amara", "/personagens/temiku", "/mundo"]) {
    test(`CLS = 0 e alt presente em ${url}`, async ({ page }, info) => {
      await page.addInitScript(() => {
        ;(window as unknown as { __cls: number }).__cls = 0
        new PerformanceObserver((l) => {
          for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[])
            if (!e.hadRecentInput) (window as unknown as { __cls: number }).__cls += e.value
        }).observe({ type: "layout-shift", buffered: true })
      })
      expect((await page.goto(url, { waitUntil: "load" }))?.ok()).toBe(true)
      await page.waitForLoadState("networkidle").catch(() => {})
      await page.evaluate(() => new Promise((r) => setTimeout(r, 800)))
      const m = await page.evaluate(() => ({
        cls: (window as unknown as { __cls: number }).__cls,
        semAlt: [...document.images].filter((i) => !i.hasAttribute("alt")).map((i) => i.src.slice(-40)),
        imagens: document.images.length,
      }))
      gravar("IDV-06", `${info.project.name}${url.replace(/\//g, "_") || "_"}.json`, { url, ...m })
      expect(m.semAlt).toEqual([])
      expect(m.cls).toBeLessThan(0.001)
    })
  }
})
