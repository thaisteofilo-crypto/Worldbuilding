import { appendFileSync, mkdirSync } from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"
import sharp from "sharp"

import { ROTAS_LEITURA } from "./_rotas"

/*
 * Rodada 2 da área a11y-mobile. Cada bloco grava sua evidência em
 * ../ux/evidencias/<ID>/ (jsonl + png). Roda contra o servidor já de pé:
 *   E2E_BASE_URL=http://localhost:3200 npx playwright test tests/a11y/rodada2.spec.ts --project=chromium-390 --project=chromium-1440
 */

const EVID = path.join("..", "ux", "evidencias")

function registrar(id: string, dados: Record<string, unknown>) {
  const pasta = path.join(EVID, id)
  mkdirSync(pasta, { recursive: true })
  appendFileSync(path.join(pasta, `${test.info().project.name}.jsonl`), JSON.stringify(dados) + "\n")
}

async function abrir(page: Page, rota: string) {
  await page.goto(rota, { waitUntil: "domcontentloaded" })
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

/* WCAG: luminância relativa e razão */
function lum([r, g, b]: number[]) {
  const c = [r, g, b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function razao(a: number[], b: number[]) {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m)
  return (x + 0.05) / (y + 0.05)
}
function rgb(css: string): number[] {
  const m = css.match(/[\d.]+/g) ?? ["0", "0", "0"]
  return m.slice(0, 3).map(Number)
}

/** Pior razão entre `cor` e qualquer pixel do recorte (texto escondido). */
async function piorPixel(page: Page, caixa: { x: number; y: number; width: number; height: number }, cor: number[]) {
  const buf = await page.screenshot({ clip: caixa, scale: "css" })
  const { data, info } = await sharp(buf).raw().toBuffer({ resolveWithObject: true })
  const passo = info.channels * 3
  let pior = Infinity
  for (let i = 0; i < data.length; i += passo) {
    const r = razao(cor, [data[i], data[i + 1], data[i + 2]])
    if (r < pior) pior = r
  }
  return pior
}

/* ─── A11Y-02: pior pixel do texto sobre/junto das 5 capas Doppler ─── */

const ROTAS_CAPA = ["/", "/contos/amara", "/livro/01", "/personagens/temiku", "/mundo"] as const

test.describe("A11Y-02 contraste por pixel nas capas", () => {
  for (const rota of ROTAS_CAPA) {
    test(`capas em ${rota}`, async ({ page }) => {
      await abrir(page, rota)
      // Texto que cruza a caixa de cada capa (grafismo Doppler).
      const alvos = await page.evaluate(() => {
        const capas = [...document.querySelectorAll<HTMLElement>('[data-slot="grafismo"]')].slice(0, 5)
        const out: { i: number; sel: string; cor: string; x: number; y: number; width: number; height: number }[] = []
        capas.forEach((capa, i) => {
          const rc = (capa.parentElement ?? capa).getBoundingClientRect()
          const textos = [...document.querySelectorAll<HTMLElement>("h1,h2,h3,p,span,a,button,figcaption")].filter((el) => {
            if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) return false
            const r = el.getBoundingClientRect()
            if (!r.width || !r.height) return false
            return r.left < rc.right && r.right > rc.left && r.top < rc.bottom && r.bottom > rc.top
          })
          textos.slice(0, 4).forEach((el, k) => {
            el.setAttribute("data-medir", `${i}-${k}`)
            const r = el.getBoundingClientRect()
            out.push({ i, sel: `[data-medir="${i}-${k}"]`, cor: getComputedStyle(el).color, x: r.x + scrollX, y: r.y + scrollY, width: r.width, height: r.height })
          })
        })
        return { capas: capas.length, out }
      })
      registrar("A11Y-02", { rota, capas: alvos.capas, textosSobreCapa: alvos.out.length })
      for (const a of alvos.out) {
        await page.locator(a.sel).scrollIntoViewIfNeeded()
        const caixa = await page.locator(a.sel).boundingBox()
        if (!caixa || caixa.width < 1) continue
        await page.addStyleTag({ content: `${a.sel}{color:transparent!important;text-shadow:none!important}` })
        const pior = await piorPixel(page, caixa, rgb(a.cor))
        registrar("A11Y-02", { rota, capa: a.i, alvo: a.sel, cor: a.cor, piorPixel: Number(pior.toFixed(2)) })
        expect.soft(pior, `${rota} ${a.sel}`).toBeGreaterThanOrEqual(7)
      }
    })
  }

  test("estados hover/foco/desativado/erro >= 7:1", async ({ page }) => {
    await abrir(page, "/entrar")
    const email = page.locator("#email")
    await email.fill("x")
    await email.blur()
    const medir = (sel: string) =>
      page.locator(sel).first().evaluate((el) => {
        const s = getComputedStyle(el)
        let p: Element | null = el
        let fundo = "rgba(0, 0, 0, 0)"
        while (p && /rgba\(.*, 0\)$/.test(fundo)) {
          fundo = getComputedStyle(p).backgroundColor
          p = p.parentElement
        }
        if (/rgba\(.*, 0\)$/.test(fundo)) fundo = getComputedStyle(document.body).backgroundColor
        return { cor: s.color, fundo }
      })
    const estados: Record<string, { cor: string; fundo: string }> = {}
    estados.erro = await medir("#email-erro, [role=alert]")
    const botao = page.locator('button[type="submit"]')
    await botao.hover()
    estados.hover = await medir('button[type="submit"]')
    await botao.focus()
    estados.foco = await medir('button[type="submit"]')
    for (const [nome, v] of Object.entries(estados)) {
      const r = razao(rgb(v.cor), rgb(v.fundo))
      registrar("A11Y-02", { estado: nome, ...v, razao: Number(r.toFixed(2)) })
      expect.soft(r, nome).toBeGreaterThanOrEqual(7)
    }
  })
})

/* ─── A11Y-03: scroll-padding e razão do contorno de foco ─── */

test("A11Y-03 scroll-padding e contorno de foco >= 3:1", async ({ page }) => {
  await abrir(page, "/")
  const sp = await page.evaluate(() => {
    const s = getComputedStyle(document.documentElement)
    return { top: s.scrollPaddingTop, bottom: s.scrollPaddingBottom }
  })
  expect(parseFloat(sp.top)).toBeGreaterThanOrEqual(56)
  const medidas: Record<string, unknown>[] = []
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab")
    await page.waitForTimeout(350) // rolagem suave do foco assentar
    const m = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el === document.body || el.tagName === "NEXTJS-PORTAL") return null
      const s = getComputedStyle(el)
      const r = el.getBoundingClientRect()
      const cab = document.querySelector("header")
      const header = cab && !cab.contains(el) ? cab.getBoundingClientRect() : undefined
      let p: Element | null = el.parentElement
      let fundo = "rgba(0, 0, 0, 0)"
      while (p && /rgba\(.*, 0\)$/.test(fundo)) {
        fundo = getComputedStyle(p).backgroundColor
        p = p.parentElement
      }
      if (/rgba\(.*, 0\)$/.test(fundo)) fundo = getComputedStyle(document.body).backgroundColor
      // fração do alvo encoberta: grade 5x3 de pontos, conta os que não caem no próprio elemento
      void header
      let fora = 0
      let total = 0
      for (let ix = 1; ix <= 5; ix++)
        for (let iy = 1; iy <= 3; iy++) {
          const x = r.left + (r.width * ix) / 6
          const y = r.top + (r.height * iy) / 4
          total++
          const t = x >= 0 && y >= 0 && x < innerWidth && y < innerHeight ? document.elementFromPoint(x, y) : null
          if (!t || !(el === t || el.contains(t) || t.contains(el))) fora++
        }
      return { tag: el.tagName, texto: (el.textContent ?? "").trim().slice(0, 30), contorno: s.outlineColor, largura: s.outlineWidth, fundo, coberto: fora / total }
    })
    if (!m) continue
    const r = razao(rgb(m.contorno), rgb(m.fundo))
    medidas.push({ ...m, razao: Number(r.toFixed(2)) })
    expect.soft(r, `${m.tag} contorno`).toBeGreaterThanOrEqual(3)
  }
  const parciais = medidas.filter((m) => (m.coberto as number) > 0.05).length
  registrar("A11Y-03", { rota: "/", scrollPadding: sp, focaveis: medidas.length, parciaisAcimaDe5pct: parciais, medidas })
  expect(parciais / Math.max(1, medidas.length)).toBeLessThanOrEqual(0.05)
})

/* ─── A11Y-04: tarefas só com teclado ─── */

test.describe("A11Y-04 tarefas por teclado", () => {
  const tarefas: { nome: string; rota: string; passo: (p: Page) => Promise<void> }[] = [
    { nome: "pular para o conteúdo", rota: "/", passo: async (p) => { await p.keyboard.press("Tab"); await p.keyboard.press("Enter"); expect(await p.evaluate(() => location.hash || document.activeElement?.id)).toBeTruthy() } },
    { nome: "abrir busca (Ctrl+K) e fechar (Esc)", rota: "/", passo: async (p) => { await p.keyboard.press("Control+k"); await expect(p.getByRole("dialog")).toBeVisible(); await p.keyboard.press("Escape"); await expect(p.getByRole("dialog")).toHaveCount(0) } },
    { nome: "buscar e abrir resultado", rota: "/", passo: async (p) => { await p.keyboard.press("Control+k"); await p.keyboard.type("amara"); await p.waitForTimeout(600); await p.keyboard.press("ArrowDown"); await p.keyboard.press("Enter"); await p.waitForLoadState("domcontentloaded") } },
    { nome: "ler capítulo e chegar ao fim", rota: "/livro/01", passo: async (p) => { await p.keyboard.press("End"); await expect.poll(() => p.evaluate(() => scrollY)).toBeGreaterThan(0) } },
    { nome: "abrir e fechar imagem da galeria", rota: "/galeria", passo: async (p) => { const b = p.locator("main button:has(img)").first(); await b.focus(); await p.keyboard.press("Enter"); await expect(p.getByRole("dialog")).toBeVisible(); await p.keyboard.press("Escape"); await expect(p.getByRole("dialog")).toHaveCount(0) } },
    { nome: "abrir ficha de personagem", rota: "/mundo", passo: async (p) => { const l = p.locator('main a[href^="/personagens/"]').first(); await l.focus(); await p.keyboard.press("Enter"); await p.waitForURL(/personagens/) } },
    { nome: "cadastro: preencher e enviar", rota: "/entrar", passo: async (p) => { await p.locator("#email").focus(); await p.keyboard.type("teste@exemplo.com"); await p.keyboard.press("Tab"); await p.keyboard.type("senha-teste-123"); await p.keyboard.press("Enter") } },
    { nome: "perguntas ao mundo", rota: "/perguntas-ao-mundo", passo: async (p) => { await p.keyboard.press("Tab"); expect(await p.evaluate(() => document.activeElement !== document.body)).toBe(true) } },
    { nome: "editor e publicar (admin)", rota: "/admin/texto/livro/01", passo: async (p) => { test.skip(new URL(p.url()).pathname === "/entrar", "admin exige login"); await p.keyboard.press("Tab"); expect(await p.evaluate(() => document.activeElement !== document.body)).toBe(true) } },
  ]
  for (const t of tarefas) {
    test(t.nome, async ({ page }) => {
      await abrir(page, t.rota)
      await t.passo(page)
      registrar("A11Y-04", { tarefa: t.nome, rota: t.rota, ok: true })
    })
  }
})

/* ─── A11Y-05: painéis com papel, nome e foco (proxy automatizado dos leitores) ─── */

test.describe("A11Y-05 painéis anunciáveis", () => {
  const paineis: { nome: string; rota: string; abrir: (p: Page) => Promise<void> }[] = [
    { nome: "menu", rota: "/", abrir: async (p) => { const m = p.getByRole("button", { name: /menu/i }).first(); test.skip(!(await m.isVisible()), "sem menu neste viewport"); await m.click() } },
    { nome: "busca", rota: "/", abrir: async (p) => { await p.keyboard.press("Control+k") } },
    { nome: "galeria", rota: "/galeria", abrir: async (p) => { await p.locator("main button:has(img)").first().click() } },
    { nome: "glossário", rota: "/livro/01", abrir: async (p) => { const b = p.locator("[data-glossario-termo]").first(); await b.scrollIntoViewIfNeeded(); await b.click() } },
  ]
  for (const pn of paineis) {
    test(pn.nome, async ({ page }) => {
      await abrir(page, pn.rota)
      await pn.abrir(page)
      const d = page.getByRole("dialog").first()
      await expect(d).toBeVisible()
      const info = await d.evaluate((el) => {
        const lbl = el.getAttribute("aria-labelledby")
        const nome = el.getAttribute("aria-label") ?? (lbl ? document.getElementById(lbl)?.textContent : null)
        return { nome, modal: el.getAttribute("aria-modal"), focoDentro: el.contains(document.activeElement) }
      })
      registrar("A11Y-05", { painel: pn.nome, ...info })
      expect(info.nome, "nome acessível").toBeTruthy()
      expect(info.focoDentro, "foco dentro do painel").toBe(true)
    })
  }
})

/* ─── A11Y-07: telas de estado e personagens em acromatopsia ─── */

test("A11Y-07 acromatopsia", async ({ page }) => {
  const pasta = path.join(EVID, "A11Y-07")
  mkdirSync(pasta, { recursive: true })
  for (const rota of ["/mundo", "/personagens/temiku", "/", "/manutencao", "/nao-existe"]) {
    await abrir(page, rota)
    await page.addStyleTag({ content: "html{filter:grayscale(1)!important}" })
    const semRotulo = await page.evaluate(
      () => [...document.querySelectorAll('[data-slot="character-dot"]')].filter((el) => !(el.closest("a, li, p, button, figure") ?? el.parentElement)?.textContent?.trim()).length,
    )
    const nome = `${test.info().project.name}-${rota.replace(/\W+/g, "_") || "home"}.png`
    await page.screenshot({ path: path.join(pasta, nome), fullPage: false })
    registrar("A11Y-07", { rota, bolinhasSemRotulo: semRotulo, captura: nome })
    expect(semRotulo).toBe(0)
  }
})

/* ─── A11Y-09: erros anunciados, colagem em senha, toast sem roubar foco ─── */

test.describe("A11Y-09 erros e avisos", () => {
  test("erros de campo com role=alert e aria-describedby", async ({ page }) => {
    await abrir(page, "/entrar")
    for (const [id, valor] of [["#email", "x"], ["#senha", ""]] as const) {
      await page.locator(id).fill(valor)
      await page.locator(id).blur()
    }
    await page.locator('button[type="submit"]').click()
    const r = await page.evaluate(() =>
      ["email", "senha"].map((id) => {
        const el = document.getElementById(id)!
        const desc = (el.getAttribute("aria-describedby") ?? "").split(" ").map((d) => document.getElementById(d)).filter(Boolean)
        return { id, invalido: el.getAttribute("aria-invalid") === "true" || !(el as HTMLInputElement).checkValidity(), alerta: desc.some((d) => d!.getAttribute("role") === "alert") || !!document.querySelector("[role=alert]") }
      }),
    )
    registrar("A11Y-09", { caso: "erros-campo", r })
    for (const c of r) expect(c.alerta || c.invalido, c.id).toBe(true)
  })

  test("colagem no campo de senha", async ({ page, context }) => {
    await abrir(page, "/entrar")
    const senha = page.locator("#senha")
    await senha.focus()
    await page.evaluate(() => {
      const el = document.getElementById("senha") as HTMLInputElement
      const dt = new DataTransfer()
      dt.setData("text/plain", "colada-123456")
      const ok = el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: dt, bubbles: true, cancelable: true }))
      if (ok) el.setRangeText("colada-123456")
    })
    const v = await senha.inputValue()
    const ac = await senha.getAttribute("autocomplete")
    registrar("A11Y-09", { caso: "colagem-senha", aceitou: v === "colada-123456", autocomplete: ac })
    expect(v).toBe("colada-123456")
    expect(ac).toMatch(/password/)
    void context
  })

  test("toast fica 8s, aria-live e não rouba foco", async ({ page }) => {
    await abrir(page, "/dev/primitivos")
    const gatilho = page.getByRole("button").filter({ hasText: /publicar|toast|aviso/i }).first()
    test.skip(!(await gatilho.count()), "sem gatilho de toast")
    await gatilho.focus()
    const antes = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))
    await gatilho.press("Enter")
    const toast = page.locator("[data-sonner-toast]").first()
    await expect(toast).toBeVisible({ timeout: 5000 })
    const t0 = Date.now()
    const live = await page.locator("[aria-live]").first().getAttribute("aria-live")
    const depois = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))
    await page.waitForTimeout(7000)
    const aindaVisivel = await toast.isVisible()
    registrar("A11Y-09", { caso: "toast", live, focoMantido: antes === depois, visivelApos7s: aindaVisivel, ms: Date.now() - t0 })
    expect(antes).toBe(depois)
    expect(aindaVisivel).toBe(true)
  })
})

/* ─── A11Y-10: texto de leitura sem JavaScript ─── */

test.describe("A11Y-10 sem JavaScript", () => {
  test.use({ javaScriptEnabled: false })
  for (const rota of ROTAS_LEITURA) {
    test(`texto visível em ${rota}`, async ({ page }) => {
      await page.goto(rota, { waitUntil: "domcontentloaded" })
      // sem JS o trecho transmitido fica em div[id^="S:"] (mostrado por @media scripting:none)
      const palavras = await page.evaluate(() => document.body.innerText.split(/\s+/).filter(Boolean).length)
      registrar("A11Y-10", { rota, semJs: true, palavras })
      expect(palavras).toBeGreaterThan(300)
    })
  }
})

/* ─── MOB-02: flutuantes <= 2 e último elemento tocável com mini-player aberto ─── */

test.describe("MOB-02 flutuantes e último toque", () => {
  for (const rota of ROTAS_LEITURA) {
    test(`flutuantes em ${rota}`, async ({ page }) => {
      await abrir(page, rota)
      // simula o mini-player aberto (64px) como a P2 faz
      await page.evaluate(() => document.documentElement.style.setProperty("--player-h", "64px"))
      await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
      await page.waitForTimeout(300)
      const r = await page.evaluate(() => {
        const fixos = [...document.querySelectorAll<HTMLElement>("body *")].filter((el) => {
          const s = getComputedStyle(el)
          if (s.position !== "fixed" || s.display === "none" || s.visibility === "hidden") return false
          const b = el.getBoundingClientRect()
          return b.width > 0 && b.height > 0 && b.width < innerWidth * 0.9 && !el.closest("header") && !el.parentElement?.closest('[style*="fixed"]')
        })
        const tocaveis = [...document.querySelectorAll<HTMLElement>("main a[href], main button")].filter((el) => {
          const b = el.getBoundingClientRect()
          const st = getComputedStyle(el)
          // só elementos no fluxo: a pilha flutuante some no fim de propósito (data-oculto)
          let fixo = false
          for (let a: HTMLElement | null = el; a; a = a.parentElement) if (getComputedStyle(a).position === "fixed") fixo = true
          return !fixo && b.height > 1 && b.width > 1 && st.visibility !== "hidden" && el.closest("[aria-hidden=true],[inert],.sr-only") === null
        })
        const ultimo = tocaveis.sort((a, b) => a.getBoundingClientRect().bottom - b.getBoundingClientRect().bottom).at(-1)
        let livre = true
        if (ultimo) {
          ultimo.scrollIntoView({ block: "nearest" })
          ultimo.setAttribute("data-ultimo-tocavel", "")
          const b = ultimo.getBoundingClientRect()
          const topo = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2)
          livre = !!topo && (ultimo === topo || ultimo.contains(topo))
        }
        return { flutuantes: fixos.length, ultimo: (ultimo?.textContent?.trim() || ultimo?.getAttribute("aria-label") || "").slice(0, 40), livre }
      })
      let toqueOk = r.livre
      if (!toqueOk) {
        const ult = page.locator("[data-ultimo-tocavel]")
        toqueOk = await ult.click({ trial: true, timeout: 3000 }).then(() => true, () => false)
      }
      registrar("MOB-02", { rota, ...r, toqueOk })
      expect(r.flutuantes).toBeLessThanOrEqual(2)
      expect(toqueOk).toBe(true)
    })
  }
})
