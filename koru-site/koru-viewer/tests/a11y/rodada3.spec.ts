import { appendFileSync, mkdirSync } from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { varrerAxe } from "../e2e/_helpers/axe"

/*
 * Rodada 3 da área a11y-mobile. Cada bloco grava evidência em ../ux/evidencias/<ID>/.
 *   E2E_BASE_URL=http://localhost:3200 npx playwright test tests/a11y/rodada3.spec.ts --project=chromium-390 --project=chromium-1440
 * (O pior pixel do texto sobre as capas fica em rodada2.spec.ts, bloco A11Y-02.)
 */

const EVID = path.join("..", "ux", "evidencias")

function registrar(id: string, dados: Record<string, unknown>) {
  const pasta = path.join(EVID, id)
  mkdirSync(pasta, { recursive: true })
  appendFileSync(path.join(pasta, `r3-${test.info().project.name}.jsonl`), JSON.stringify(dados) + "\n")
}

async function abrir(page: Page, rota: string) {
  // Dev server compartilhado com HMR: recarga no meio do goto dá ERR_ABORTED/frame detached.
  for (let tentativa = 1; ; tentativa++) {
    try {
      await page.goto(rota, { waitUntil: "domcontentloaded" })
      break
    } catch (e) {
      if (tentativa >= 3 || !/ERR_ABORTED|detached|interrupted/i.test(String(e))) throw e
    }
  }
  await page.waitForLoadState("networkidle").catch(() => {})
}

const inertos = (page: Page) => page.evaluate(() => document.querySelectorAll("[inert]").length)

/* ─── A11Y-01: termo do glossário com alvo ≥ 44px sem mudar a linha ─── */

test("A11Y-01 termos do glossário têm alvo de 44px", async ({ page }) => {
  await abrir(page, "/livro/01")
  const medidas = await page.evaluate(() => {
    const termos = [...document.querySelectorAll<HTMLElement>("[data-glossario-termo]")]
    return termos.slice(0, 20).map((b) => {
      const r = b.getBoundingClientRect()
      const linha = parseFloat(getComputedStyle(b.parentElement!).lineHeight)
      const pai = b.parentElement!.getBoundingClientRect()
      return { termo: b.dataset.glossarioTermo, altura: Math.round(r.height), linha, alturaPai: Math.round(pai.height) }
    })
  })
  registrar("A11Y-01", { rota: "/livro/01", termos: medidas.length, menor: Math.min(...medidas.map((m) => m.altura)) })
  test.skip(medidas.length === 0, "sem termos marcados nesta rota")
  for (const m of medidas) expect.soft(m.altura, m.termo).toBeGreaterThanOrEqual(44)
})

/* ─── A11Y-02: contraste não textual ≥ 3:1 (bordas de campo, trilhos, bolinhas) ─── */

test("A11Y-02 componentes com contraste não textual >= 3:1", async ({ page }) => {
  const falhas: string[] = []
  for (const rota of ["/entrar", "/admin", "/admin/leitoras", "/admin/texto/contos/amara", "/livro/01"]) {
    await abrir(page, rota)
    if (rota.startsWith("/admin") && new URL(page.url()).pathname === "/entrar") continue
    const pares = await page.evaluate(() => {
      const lum = (c: number[]) => {
        const [r, g, b] = c.map((v) => {
          const s = v / 255
          return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
        })
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
      }
      const rgb = (css: string) => (css.match(/[\d.]+/g) ?? ["0", "0", "0", "1"]).map(Number)
      const transparente = (css: string) => /rgba\(.*,\s*0\)$/.test(css) || css === "transparent"
      const fundo = (el: Element | null) => {
        let p = el?.parentElement ?? null
        while (p && transparente(getComputedStyle(p).backgroundColor)) p = p.parentElement
        return getComputedStyle(p ?? document.body).backgroundColor
      }
      const razao = (a: string, b: string) => {
        const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((m, n) => n - m)
        return (x + 0.05) / (y + 0.05)
      }
      const out: { alvo: string; tipo: string; razao: number }[] = []
      const visivel = (el: Element) => {
        const r = el.getBoundingClientRect()
        return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"
      }
      // Bordas de campo: o contorno é o único indicador do campo.
      for (const el of document.querySelectorAll<HTMLElement>("input:not([type=hidden]):not([type=file]), select, textarea")) {
        if (!visivel(el)) continue
        const cs = getComputedStyle(el)
        if (parseFloat(cs.borderBottomWidth) === 0) continue
        out.push({ alvo: el.id || el.getAttribute("aria-label") || el.tagName, tipo: "borda-campo", razao: razao(cs.borderBottomColor, fundo(el)) })
      }
      // Trilhos de barra/progresso: o preenchimento contra o trilho.
      for (const trilho of document.querySelectorAll<HTMLElement>("span.bg-mist-200 > span.bg-ink, [role=progressbar], [role=slider]")) {
        if (!visivel(trilho)) continue
        const cor = getComputedStyle(trilho).backgroundColor
        if (transparente(cor)) continue
        out.push({ alvo: trilho.getAttribute("aria-label") || "barra", tipo: "trilho", razao: razao(cor, getComputedStyle(trilho.parentElement!).backgroundColor) })
      }
      // Bolinhas de personagem/estado: contra o fundo onde estão.
      for (const dot of document.querySelectorAll<HTMLElement>('[data-slot="character-dot"]')) {
        if (!visivel(dot)) continue
        const cs = getComputedStyle(dot)
        const borda = parseFloat(cs.borderTopWidth) > 0 ? cs.borderTopColor : cs.backgroundColor
        out.push({ alvo: dot.parentElement?.textContent?.trim().slice(0, 20) || "bolinha", tipo: "bolinha", razao: razao(borda, fundo(dot)) })
      }
      return out.map((o) => ({ ...o, razao: Number(o.razao.toFixed(2)) }))
    })
    for (const p of pares) {
      registrar("A11Y-02", { rota, ...p })
      if (p.razao < 3) falhas.push(`${rota} ${p.tipo} ${p.alvo}: ${p.razao}`)
    }
  }
  expect(falhas).toEqual([])
})

/* ─── A11Y-03: a barra fixa de publicação entra no scroll-padding-bottom ─── */

test("A11Y-03 barra de publicar não cobre o controle focado", async ({ page }) => {
  await abrir(page, "/admin/texto/contos/amara")
  test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login")
  const barra = page.locator('[data-slot="barra-publicar"]')
  await expect(barra).toBeVisible({ timeout: 30_000 })
  const info = await page.evaluate(() => {
    const raiz = getComputedStyle(document.documentElement)
    const b = document.querySelector<HTMLElement>('[data-slot="barra-publicar"]')!
    return { publicarH: raiz.getPropertyValue("--publicar-h").trim(), barraH: b.offsetHeight, scrollPadding: raiz.scrollPaddingBottom }
  })
  expect(parseFloat(info.publicarH)).toBe(info.barraH)
  expect(parseFloat(info.scrollPadding)).toBeGreaterThanOrEqual(info.barraH)
  // Percorre os focáveis acima da barra e confere que nenhum fica coberto por ela.
  const cobertos: string[] = []
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press("Tab")
    const r = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      const b = document.querySelector<HTMLElement>('[data-slot="barra-publicar"]')
      if (!el || !b || b.contains(el) || el.closest("[data-slot=editor-docs]")) return null
      const re = el.getBoundingClientRect()
      // Alvo de "pular para o conteúdo" (região inteira com tabindex=-1) não é controle.
      if (re.height > innerHeight / 2) return null
      const rb = b.getBoundingClientRect()
      const sobra = Math.max(0, Math.min(re.bottom, rb.bottom) - Math.max(re.top, rb.top))
      return { nome: el.getAttribute("aria-label") || el.textContent?.trim().slice(0, 30) || el.tagName, coberto: re.height ? sobra / re.height : 0 }
    })
    if (r && r.coberto > 0) cobertos.push(`${r.nome}: ${Math.round(r.coberto * 100)}%`)
  }
  registrar("A11Y-03", { rota: "/admin/texto/contos/amara", ...info, cobertos })
  await page.screenshot({ path: path.join(EVID, "A11Y-03", `r3-publicar-${test.info().project.name}.png`) })
  expect(cobertos).toEqual([])
  // Sai da rota: a variável volta a 0.
  await abrir(page, "/admin")
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--publicar-h").trim())).toBe("0px")
})

/* ─── A11Y-05: fundo inert enquanto o painel está aberto, limpo ao fechar ─── */

test.describe("A11Y-05 fundo inert", () => {
  const paineis: { nome: string; rota: string; abrir: (p: Page) => Promise<void> }[] = [
    { nome: "busca", rota: "/", abrir: async (p) => p.keyboard.press("Control+k") },
    { nome: "menu", rota: "/", abrir: async (p) => { const m = p.getByRole("button", { name: /menu/i }).first(); test.skip(!(await m.isVisible()), "sem menu neste viewport"); await m.click() } },
    { nome: "galeria", rota: "/galeria", abrir: async (p) => { await p.locator("main button:has(img)").first().click() } },
    { nome: "glossário", rota: "/livro/01", abrir: async (p) => { const b = p.locator("[data-glossario-termo]").first(); test.skip(!(await b.count()), "sem termo"); await b.scrollIntoViewIfNeeded(); await b.click() } },
    { nome: "publicar (sheet do admin)", rota: "/admin/texto/contos/amara", abrir: async (p) => { await p.locator("[data-gatilho-publicar]").click() } },
  ]
  for (const pn of paineis) {
    test(pn.nome, async ({ page }) => {
      await abrir(page, pn.rota)
      expect(await inertos(page)).toBe(0)
      await pn.abrir(page)
      await expect(page.getByRole("dialog").first()).toBeVisible()
      await expect.poll(() => inertos(page)).toBeGreaterThan(0)
      const aberto = await inertos(page)
      await page.keyboard.press("Escape")
      await expect(page.getByRole("dialog")).toHaveCount(0)
      await expect.poll(() => inertos(page)).toBe(0)
      registrar("A11Y-05", { painel: pn.nome, inertAberto: aberto, inertFechado: 0 })
    })
  }
})

/* ─── A11Y-06: títulos de leitura e tabelas do admin ─── */

test("A11Y-06 hierarquia de títulos na leitura", async ({ page }) => {
  // Exceção documentada: o rótulo "Capítulo I" acima do H1 é um <p> de contexto
  // (ficaria um h2 antes do h1). Os rótulos de capítulo DENTRO do texto são h2
  // (RotuloCapitulo) e nunca há salto de nível.
  for (const rota of ["/livro/01", "/contos/amara"]) {
    await abrir(page, rota)
    const niveis = await page.evaluate(() => [...document.querySelectorAll("main h1, main h2, main h3, main h4")].map((h) => Number(h.tagName[1])))
    registrar("A11Y-06", { rota, niveis })
    expect(niveis.filter((n) => n === 1).length, `${rota}: 1 h1`).toBe(1)
    for (let i = 1; i < niveis.length; i++) expect(niveis[i] - niveis[i - 1], `${rota}: salto de nível`).toBeLessThanOrEqual(1)
  }
})

test("A11Y-06 tabelas do admin (th-has-data-cells, table-duplicate-name)", async ({ page }) => {
  for (const rota of ["/admin/leitoras", "/admin"]) {
    await abrir(page, rota)
    if (new URL(page.url()).pathname === "/entrar") continue
    const v = await varrerAxe(page, { regras: ["th-has-data-cells", "table-duplicate-name", "td-headers-attr", "scope-attr-valid"] })
    const tabelas = await page.locator("table").count()
    registrar("A11Y-06", { rota, tabelas, violacoes: v.map((x) => `${x.id}:${x.nodes.length}`) })
    expect(v.map((x) => x.id)).toEqual([])
  }
})

/* ─── A11Y-07: acromatopsia em estados de publicação, Bomi Veh e audiência ─── */

test("A11Y-07 acromatopsia no admin e na bíblia", async ({ page }) => {
  const pasta = path.join(EVID, "A11Y-07")
  mkdirSync(pasta, { recursive: true })
  for (const rota of ["/admin", "/admin/leitoras", "/mundo#biblia"]) {
    await abrir(page, rota)
    if (rota.startsWith("/admin") && new URL(page.url()).pathname === "/entrar") continue
    await page.addStyleTag({ content: "html{filter:grayscale(1)!important}" })
    const r = await page.evaluate(() => {
      const semTexto = (el: Element) => !(el.closest("a, li, p, button, figure, tr, section, dd, div[data-slot]") ?? el.parentElement)?.textContent?.trim()
      // Estados de publicação: grupos com título em texto (Rascunhos, Agendados, No ar).
      const grupos = [...document.querySelectorAll('section[aria-labelledby^="grupo-"]')].map((s) => document.getElementById(s.getAttribute("aria-labelledby")!)?.textContent?.trim() ?? "")
      // Gráficos de barra: cada barra tem tabela ou rótulo em texto por perto.
      const barras = [...document.querySelectorAll("span.bg-mist-200 > span.bg-ink")]
      const barrasSemRotulo = barras.filter((b) => semTexto(b.parentElement!)).length
      const tabelas = document.querySelectorAll("table").length
      // Bolinhas de cor (personagem, estado do Bomi Veh) sempre com nome ao lado.
      const bolinhasSemRotulo = [...document.querySelectorAll('[data-slot="character-dot"]')].filter(semTexto).length
      const bomi = /Bomi Veh/.test(document.body.innerText)
      return { grupos, barras: barras.length, barrasSemRotulo, tabelas, bolinhasSemRotulo, bomi }
    })
    const nome = `r3-${test.info().project.name}-${rota.replace(/\W+/g, "_")}.png`
    await page.screenshot({ path: path.join(pasta, nome), fullPage: false })
    registrar("A11Y-07", { rota, ...r, captura: nome })
    if (rota === "/admin") expect(r.grupos.filter(Boolean).length).toBeGreaterThan(0)
    if (rota === "/admin/leitoras" && r.barras > 0) expect(r.tabelas, "gráfico com tabela equivalente").toBeGreaterThan(0)
    expect(r.barrasSemRotulo).toBe(0)
    expect(r.bolinhasSemRotulo).toBe(0)
  }
})

/* ─── A11Y-09: campos ≥ 16px no mobile e input de arquivo com nome ─── */

test("A11Y-09 campos do admin ≥ 16px e com nome", async ({ page }) => {
  test.skip((page.viewportSize()?.width ?? 0) >= 768, "zoom do iOS só importa no mobile")
  const falhas: string[] = []
  for (const rota of ["/entrar", "/admin", "/admin/texto/contos/amara"]) {
    await abrir(page, rota)
    if (rota.startsWith("/admin") && new URL(page.url()).pathname === "/entrar") continue
    await page.waitForTimeout(800)
    const campos = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("input:not([type=hidden]), select, textarea")].map((el) => ({
        alvo: el.id || el.getAttribute("aria-label") || el.getAttribute("type") || el.tagName,
        fonte: parseFloat(getComputedStyle(el).fontSize),
        nome: Boolean(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || (el.id && document.querySelector(`label[for="${el.id}"]`)) || el.closest("label")),
        arquivo: ["file", "checkbox", "radio"].includes((el as HTMLInputElement).type),
        visivel: el.getBoundingClientRect().width > 0,
      })),
    )
    for (const c of campos) {
      if (!c.nome) falhas.push(`${rota} ${c.alvo}: sem nome`)
      if (c.visivel && !c.arquivo && c.fonte < 16) falhas.push(`${rota} ${c.alvo}: ${c.fonte}px`)
    }
    registrar("A11Y-09", { rota, campos: campos.length, menorFonte: Math.min(...campos.filter((c) => c.visivel && !c.arquivo).map((c) => c.fonte)) })
  }
  expect(falhas).toEqual([])
})
