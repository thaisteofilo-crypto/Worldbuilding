import fs from "node:fs"
import path from "node:path"
import { expect, test } from "@playwright/test"

import { CATALOGO, TABELA_PROXIMO } from "../../../lib/navigation"
import { ehMobile } from "../_helpers/viewports"
import {
  CORPO,
  TEXTOS_P2,
  abrir,
  colisoesDeFixos,
  controlesForaDoTexto,
  paragrafoNoTopo,
  rolarAte,
  rolarComoLeitora,
} from "./_comum"

/*
 * P2 · Leitura: LEI-01 (rotas diretas), LEI-02, LEI-03, LEI-04, LEI-05,
 * LEI-06, LEI-07 e MOB-02 (sem mini-player; com ele em audio.spec.ts).
 * Rodar contra um servidor já no ar: E2E_BASE_URL=http://localhost:3102.
 */

test.describe("LEI-04 · texto na primeira tela", () => {
  // Um teste por texto (390×844 e 320×568): um texto lento no dev não derruba
  // a varredura inteira. Cada linha vai para ux/evidencias/LEI-04/primeira-tela.tsv.
  const TABELA = path.join(__dirname, "../../../../ux/evidencias/LEI-04/primeira-tela.tsv")
  for (const t of [...TEXTOS_P2, ...CATALOGO.biblia.map((o) => ({ slug: o.slug, href: o.href }))]) {
    test(`primeiro parágrafo visível sem rolagem · ${t.href}`, async ({ page }) => {
      test.skip(!ehMobile(page), "medido no mobile (390×844 e 320×568)")
      const falhas: string[] = []
      for (const tamanho of [
        { width: 390, height: 844 },
        { width: 320, height: 568 },
      ]) {
        await page.setViewportSize(tamanho)
        await page.goto(t.href, { waitUntil: "domcontentloaded" })
        await expect(page.locator('[data-slot="leitura-corpo"] p').first()).toBeAttached()
        const m = await page.evaluate(() => {
          const p = document.querySelector('[data-slot="leitura-corpo"] p')
          const capa = document.querySelector('[data-slot="capa-leitura"]')
          const h1 = document.querySelector("h1")
          const botoesLer = Array.from(document.querySelectorAll("main a, main button")).filter((b) =>
            /^(ler|começar)$/i.test((b.textContent ?? "").trim())
          ).length
          return {
            p: p?.getBoundingClientRect().top ?? 9999,
            capa: capa?.getBoundingClientRect().height ?? 0,
            h1: h1?.getBoundingClientRect().bottom ?? 9999,
            inner: innerHeight,
            botoesLer,
          }
        })
        const ok = !(m.p >= m.inner || m.capa > 0.55 * m.inner || m.h1 > m.inner || m.botoesLer > 0)
        try {
          fs.mkdirSync(path.dirname(TABELA), { recursive: true })
          if (!fs.existsSync(TABELA)) fs.writeFileSync(TABELA, "texto\tviewport\ttopo_p1\tinnerHeight\tcapa\th1_bottom\tbotoes_ler\tok\n")
          fs.appendFileSync(
            TABELA,
            [t.href, `${tamanho.width}x${tamanho.height}`, Math.round(m.p), m.inner, Math.round(m.capa), Math.round(m.h1), m.botoesLer, ok ? "ok" : "FALHA"].join("\t") + "\n"
          )
        } catch {}
        if (!ok) falhas.push(`${tamanho.width}×${tamanho.height} ${t.href} ${JSON.stringify(m)}`)
      }
      expect(falhas).toEqual([])
    })
  }
})

test.describe("LEI-03 · próximo texto em 1 toque", () => {
  test("bloco final com 1 pílula na ordem canônica, 2 interativos e sem números", async ({ page }) => {
    test.setTimeout(240_000)
    const falhas: string[] = []
    for (const t of TEXTOS_P2) {
      await page.goto(t.href, { waitUntil: "domcontentloaded" })
      const fim = page.locator('[data-slot="fim-de-texto"]')
      await fim.scrollIntoViewIfNeeded()
      const m = await fim.evaluate((el) => {
        const proximo = el.querySelector<HTMLAnchorElement>('[data-slot="proximo"]')
        const interativos = el.querySelectorAll("a, button").length
        const titulo = proximo?.textContent?.replace(/^Próximo:\s*/, "") ?? ""
        const resto = (el.textContent ?? "").replace(titulo, "")
        return {
          href: proximo?.getAttribute("href") ?? null,
          altura: proximo?.getBoundingClientRect().height ?? 0,
          largura: proximo?.getBoundingClientRect().width ?? 0,
          caixa: el.getBoundingClientRect().width,
          interativos,
          digitos: /\d/.test(resto),
        }
      })
      const esperado = TABELA_PROXIMO[t.slug]
      if (m.href !== esperado || m.altura < 48 || m.interativos !== 2 || m.digitos) {
        falhas.push(`${t.href} → ${JSON.stringify({ ...m, esperado })}`)
      }
      if (ehMobile(page) && m.largura < m.caixa - 40) falhas.push(`${t.href} pílula sem largura total (${m.largura})`)
    }
    expect(falhas).toEqual([])
  })

  test("1 toque no Próximo abre o texto seguinte", async ({ page }) => {
    await abrir(page, "/livro/12")
    await page.locator('[data-slot="proximo"]').scrollIntoViewIfNeeded()
    if (ehMobile(page)) await page.locator('[data-slot="proximo"]').tap()
    else await page.locator('[data-slot="proximo"]').click()
    await expect(page).toHaveURL(/\/livro\/epilogo$/)
    await expect(page.locator("h1")).toHaveText("Epílogo")
  })
})

test.describe("LEI-01 · abre sem conta", () => {
  test("5 URLs diretas abrem o texto, sem redirecionar nem modal", async ({ page }) => {
    for (const href of ["/livro/01", "/livro/epilogo", "/contos/amara", "/contos/orike", "/contos/kairo"]) {
      const resposta = await page.goto(href)
      expect(resposta?.status(), href).toBe(200)
      expect(page.url()).not.toContain("/entrar")
      await expect(page.locator(`${CORPO} p`).first()).toBeVisible()
      expect(await page.locator('[role="dialog"], dialog[open]').count()).toBe(0)
    }
  })
})

test.describe("LEI-05 · poucos controles e nenhum número", () => {
  test("meio do texto: ≤ 5 controles fora do texto no mobile, ≤ 3 no cabeçalho, 0 números", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2))
    await rolarComoLeitora(page, -120)
    await page.waitForTimeout(500)
    const controles = await controlesForaDoTexto(page)
    const header = await page.locator('[data-slot="site-header"] a, [data-slot="site-header"] button').evaluateAll((els) =>
      els.filter((e) => e.getBoundingClientRect().width > 2 && getComputedStyle(e).display !== "none").length
    )
    const numeros = await page.evaluate(() => {
      const achados: string[] = []
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
      let no: Node | null
      while ((no = walker.nextNode())) {
        const pai = no.parentElement
        if (!pai || !/\d/.test(no.textContent ?? "")) continue
        if (pai.closest('[data-slot="leitura-corpo"], script, style, [aria-hidden="true"], nextjs-portal')) continue
        const r = pai.getBoundingClientRect()
        if (r.width === 0 || r.bottom < 0 || r.top > innerHeight) continue
        achados.push((no.textContent ?? "").trim())
      }
      return achados
    })
    const saida = path.join(__dirname, "../../../../ux/evidencias/LEI-05")
    fs.mkdirSync(saida, { recursive: true })
    fs.writeFileSync(
      path.join(saida, `controles-${test.info().project.name}.json`),
      JSON.stringify({ data: new Date().toISOString(), baseURL: test.info().project.use.baseURL, controles, cabecalho: header, numeros }, null, 2) + "\n"
    )
    if (ehMobile(page)) expect(controles.length, controles.join(" | ")).toBeLessThanOrEqual(5)
    // Desktop: o cabeçalho compacto da leitura é da P4 (pedido registrado).
    test.info().annotations.push({ type: "cabeçalho", description: `${header} controles no cabeçalho` })
    expect(header, "cabeçalho compacto: marca, menu e conta").toBeLessThanOrEqual(3)
    expect(numeros).toEqual([])
    expect(await page.locator("[data-koru-chat], [data-slot=koru-chat], [data-slot=flutuante-chat]").count()).toBe(0)
    // Dez/26 (pedido da autora): na leitura há um círculo flutuante "Conversar
    // com a história"; "Conversar sobre este texto" segue no painel.
    const chatFlutuante = await page.locator('[data-slot="abrir-chat"]').evaluateAll((els) =>
      els.filter((el) => {
        if (el.closest('[role="dialog"], aside')) return false
        for (let e: Element | null = el; e; e = e.parentElement) if (getComputedStyle(e).position === "fixed") return true
        return false
      }).length
    )
    expect(chatFlutuante).toBeLessThanOrEqual(1)
  })

  test("A−/A+ em 2 toques no mobile, guardado no aparelho", async ({ page }) => {
    test.skip(!ehMobile(page))
    await abrir(page, "/contos/amara")
    const antes = await page.locator(`${CORPO} p`).first().evaluate((p) => parseFloat(getComputedStyle(p).fontSize))
    await page.getByRole("button", { name: "Sumário" }).tap()
    await page.getByRole("button", { name: /aumentar o texto/i }).tap()
    const depois = await page.locator(`${CORPO} p`).first().evaluate((p) => parseFloat(getComputedStyle(p).fontSize))
    expect(depois).toBeGreaterThan(antes)
    await page.reload()
    await abrir(page, "/contos/amara")
    const recarregado = await page.locator(`${CORPO} p`).first().evaluate((p) => parseFloat(getComputedStyle(p).fontSize))
    expect(recarregado).toBeCloseTo(depois, 1)
  })
})

test.describe("LEI-06 · a interface some e a leitura respira", () => {
  test("rolar para baixo esconde em ≤ 300ms; para cima traz de volta", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await rolarAte(page, 10)
    await rolarComoLeitora(page, 400)
    await page.waitForTimeout(320)
    // Somem em ≤ 300ms o cabeçalho e TODOS os flutuantes ("Sumário" e
    // "Ouvir"); o chat não existe na leitura (LEI-05).
    const escondido = await page.evaluate(() => {
      const h = document.querySelector('[data-slot="site-header"]')!.getBoundingClientRect()
      const op = (el: Element | null) => {
        if (!el) return 0
        let o = 1
        for (let e: Element | null = el; e; e = e.parentElement) {
          const cs = getComputedStyle(e)
          if (cs.visibility === "hidden" || cs.display === "none") return 0
          o *= Number(cs.opacity)
        }
        return o
      }
      const pilha = document.querySelector('[data-slot="flutuantes-leitura"]')!
      const todos = Array.from(pilha.querySelectorAll("button, a"))
      return {
        headerBottom: h.bottom,
        ouvirOpacidade: Math.max(0, ...todos.map(op)),
        chatOpacidade: Math.max(0, ...Array.from(document.querySelector('[data-slot="flutuante-chat"]')?.children ?? []).map(op)),
        scrollTop: document.scrollingElement!.scrollTop,
      }
    })
    expect(escondido.headerBottom).toBeLessThanOrEqual(1)
    if (ehMobile(page)) expect(escondido.ouvirOpacidade).toBe(0)
    expect(escondido.chatOpacidade).toBe(0)
    expect(escondido.scrollTop).toBeGreaterThan(0)

    await rolarComoLeitora(page, -100)
    await page.waitForTimeout(320)
    const visivel = await page.evaluate(() => document.querySelector('[data-slot="site-header"]')!.getBoundingClientRect().bottom)
    expect(visivel).toBeGreaterThan(50)
  })

  test("tocar no meio do texto traz a interface de volta", async ({ page }) => {
    test.skip(!ehMobile(page))
    await abrir(page, "/contos/amara")
    await rolarAte(page, 10)
    await rolarComoLeitora(page, 400)
    await page.waitForTimeout(350)
    const oculto = await page.evaluate(() => document.documentElement.hasAttribute("data-cromo-oculto"))
    expect(oculto).toBe(true)
    // Toque no meio da tela, sobre um parágrafo sem termos nem links (um
    // termo do glossário é botão e abre o próprio painel, de propósito).
    const ponto = await page.evaluate(() => {
      for (let y = 300; y < innerHeight - 150; y += 6) {
        for (let x = 30; x < innerWidth - 30; x += 15) {
          const el = document.elementFromPoint(x, y)
          if (!(el?.tagName === "P" && el.closest('[data-slot="leitura-corpo"]'))) continue
          // O toque do Chromium móvel "puxa" para um alvo vizinho: longe ≥ 32px de botões e links.
          const perto = [-32, 0, 32].some((dx) =>
            [-32, 0, 32].some((dy) => document.elementFromPoint(x + dx, y + dy)?.closest("a, button, [data-glossario-termo]"))
          )
          if (!perto) return { x, y }
        }
      }
      return { x: 195, y: 430 }
    })
    await page.touchscreen.tap(ponto.x, ponto.y)
    await page.waitForTimeout(350)
    const bottom = await page.evaluate(() => document.querySelector('[data-slot="site-header"]')!.getBoundingClientRect().bottom)
    expect(bottom).toBeGreaterThan(50)
  })

  test("respiro entre seções de 130 a 180px e nenhum contêiner de rolagem interno", async ({ page }) => {
    await abrir(page, "/contos/amara")
    const respiros = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>('[data-slot="leitura-corpo"] h2'))
        .map((h) => {
          const anterior = h.previousElementSibling
          return anterior ? Math.round(h.getBoundingClientRect().top - anterior.getBoundingClientRect().bottom) : null
        })
        .filter((v): v is number => v !== null)
    )
    expect(respiros.length).toBeGreaterThan(0)
    for (const r of respiros) {
      expect(r).toBeGreaterThanOrEqual(130)
      expect(r).toBeLessThanOrEqual(180)
    }
    const internos = await page.evaluate(() =>
      Array.from(document.querySelectorAll<HTMLElement>("main *")).filter((el) => {
        const s = getComputedStyle(el)
        return /(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 4 && el.clientHeight > 300
      }).length
    )
    expect(internos).toBe(0)
  })

  test("no fim, o último parágrafo e o Próximo ficam visíveis sem sobreposição", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(400)
    const proximo = page.locator('[data-slot="proximo"]')
    await expect(proximo).toBeInViewport({ ratio: 1 })
    expect(await colisoesDeFixos(page)).toEqual([])
  })
})

test.describe("LEI-07 · sumário com progresso", () => {
  test("seção N em 1 toque no desktop e 2 no mobile, com aria-current", async ({ page }) => {
    await abrir(page, "/contos/amara")
    let toques = 0
    if (ehMobile(page)) {
      await page.getByRole("button", { name: "Sumário" }).tap()
      toques++
    }
    const nav = page.getByRole("navigation", { name: "Sumário" }).locator("visible=true")
    const item = nav.getByRole("link", { name: /^IV\./ })
    if (ehMobile(page)) await item.tap()
    else await item.click()
    toques++
    const medirTopo = () =>
      page.evaluate(() => document.getElementById("iv-o-que-chegou-perto-sem-chegar")!.getBoundingClientRect().top)
    // O sheet fecha (≤ 300ms) e solta a rolagem; aí a seção sobe para o topo.
    await expect.poll(medirTopo, { timeout: 3000 }).toBeLessThan(140)
    expect(await medirTopo()).toBeGreaterThanOrEqual(-2)
    expect(toques).toBe(ehMobile(page) ? 2 : 1)
    if (ehMobile(page)) {
      // A interface sumiu com o salto (leitura); um toque no texto a traz de volta.
      await page.touchscreen.tap(195, 430)
      await page.waitForTimeout(350)
      await page.getByRole("button", { name: "Sumário" }).tap()
      await expect(page.getByRole("dialog")).toBeVisible()
    }
    await expect(
      page.getByRole("navigation", { name: "Sumário" }).locator("visible=true").locator('[aria-current="location"]')
    ).toContainText("IV.")
  })

  test("fechar o sumário sem escolher mantém o scrollY (mobile)", async ({ page }) => {
    test.skip(!ehMobile(page))
    await abrir(page, "/contos/amara")
    await rolarAte(page, 30)
    await page.waitForTimeout(300)
    await rolarComoLeitora(page, -60)
    await page.waitForTimeout(400)
    const antes = await page.evaluate(() => window.scrollY)
    await page.getByRole("button", { name: "Sumário" }).tap()
    await expect(page.getByRole("dialog")).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(page.getByRole("dialog")).toHaveCount(0)
    expect(await page.evaluate(() => window.scrollY)).toBe(antes)
  })

  test("item ativo e linha de progresso acompanham 25, 50 e 90%", async ({ page }) => {
    test.skip(ehMobile(page), "painel lateral no desktop")
    await abrir(page, "/contos/amara")
    let ultimo = -1
    for (const fracao of [0.25, 0.5, 0.9]) {
      await page.evaluate((f) => {
        const corpo = document.querySelector('[data-slot="leitura-corpo"]')!
        const r = corpo.getBoundingClientRect()
        window.scrollTo(0, window.scrollY + r.top + r.height * f - 100)
      }, fracao)
      const medir = () => page.evaluate(() => {
        const header = document.querySelector('[data-slot="site-header"]')!.getBoundingClientRect().bottom
        const hs = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="leitura-corpo"] h2'))
        // Linha de leitura do scroll-spy: abaixo do cabeçalho + até 160px.
        const linhaLeitura = Math.max(header, 56) + Math.min(innerHeight * 0.25, 160)
        const visivel = hs.filter((h) => h.getBoundingClientRect().top <= linhaLeitura).pop() ?? hs[0]
        const nav = Array.from(document.querySelectorAll("aside nav[aria-label='Sumário']"))[0]
        const ativo = nav?.querySelector("[aria-current='location']")?.getAttribute("href")
        const linha = Number(nav?.querySelector<HTMLElement>("[data-progresso]")?.dataset.progresso ?? -1)
        const texto = nav?.textContent ?? ""
        return { secao: visivel?.id ?? null, ativo, linha, pct: /%/.test(texto) }
      })
      await expect.poll(async () => { const m = await medir(); return m.ativo === `#${m.secao}` }).toBe(true)
      const m = await medir()
      expect(m.linha).toBeGreaterThan(ultimo)
      expect(m.pct).toBe(false)
      ultimo = m.linha
    }
  })
})

test.describe("LEI-02 · retomada no parágrafo exato", () => {
  test("parar em p-40, sair e voltar: abre em p-40 com aviso de 3 s", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await rolarAte(page, 40)
    await rolarComoLeitora(page, 1)
    await page.waitForTimeout(6000)
    const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem("koru:leitura:v1") ?? "{}")["contos/amara"])
    expect(salvo.paragrafo).toMatch(/^p-(39|40|41)$/)
    await page.goto("about:blank")
    await page.goto("/contos/amara")
    await expect(page.getByText("Você parou aqui")).toBeVisible()
    const topo = await paragrafoNoTopo(page)
    expect(Math.abs(topo - 40)).toBeLessThanOrEqual(1)
    expect(await page.locator('[role="dialog"]').count()).toBe(0)
    await expect(page.getByText("Você parou aqui")).toHaveCount(0, { timeout: 3300 })
  })

  test("abaixo de 3% e acima de 95% o texto abre no topo", async ({ page }) => {
    for (const [pct, p] of [
      [0.02, "p-2"],
      [0.97, "p-77"],
    ] as const) {
      await page.goto("/contos/amara")
      await page.evaluate(
        ({ pct, p }) =>
          localStorage.setItem(
            "koru:leitura:v1",
            JSON.stringify({ "contos/amara": { slug: "contos/amara", paragrafo: p, pct, audioT: null, atualizadoEm: new Date().toISOString() } })
          ),
        { pct, p }
      )
      await page.reload()
      await abrir(page, "/contos/amara")
      await page.waitForTimeout(400)
      expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10)
    }
  })
})

test.describe("A11Y-08 (contribuição) · movimento reduzido na leitura", () => {
  test("a interface some sem deslizar", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" })
    await abrir(page, "/contos/amara")
    await rolarAte(page, 10)
    await rolarComoLeitora(page, 400)
    await page.waitForTimeout(250)
    const m = await page.evaluate(() => {
      const h = getComputedStyle(document.querySelector('[data-slot="site-header"]')!)
      const f = getComputedStyle(document.querySelector('[data-slot="flutuantes-leitura"]')!)
      return { hT: h.transform, hO: h.opacity, fT: f.transform }
    })
    expect(m.hT).toBe("none")
    expect(Number(m.hO)).toBe(0)
    expect(m.fT).toBe("none")
  })
})

test.describe("LEI-02 · retomada (regras de 3% e 95% e áudio)", () => {
  const CHAVE = "koru:leitura:v1"
  async function semear(page: import("@playwright/test").Page, pct: number, paragrafo: string, audioT: number | null = null) {
    await page.addInitScript(
      ([chave, valor]) => {
        if (!sessionStorage.getItem("semeado")) {
          localStorage.setItem(chave as string, valor as string)
          sessionStorage.setItem("semeado", "1")
        }
      },
      [CHAVE, JSON.stringify({ "contos/amara": { slug: "contos/amara", paragrafo, pct, audioT, atualizadoEm: new Date().toISOString() } })]
    )
  }

  for (const [pct, abreNoTopo] of [
    [0.02, true],
    [0.5, false],
    [0.97, true],
  ] as const) {
    test(`progresso de ${Math.round(pct * 100)}% abre ${abreNoTopo ? "no topo" : "no parágrafo salvo"}`, async ({ page }) => {
      await semear(page, pct, "p-20")
      await abrir(page, "/contos/amara")
      await page.waitForTimeout(600)
      const y = await page.evaluate(() => window.scrollY)
      if (abreNoTopo) {
        expect(y).toBeLessThan(10)
        await expect(page.locator('[data-slot="aviso-retomada"]')).toHaveCount(0)
      } else {
        expect(y).toBeGreaterThan(500)
        expect(await paragrafoNoTopo(page)).toBeGreaterThanOrEqual(19)
      }
    })
  }

  test("áudio pausado em 3:12 volta a ±5 s depois de recarregar", async ({ page }) => {
    await semear(page, 0.5, "p-20", 192)
    await abrir(page, "/contos/amara")
    // Em build de produção nenhuma obra tem narração ("Áudio em breve"):
    // a retomada do áudio só se mede com a faixa de demonstração (dev offline).
    test.skip((await page.getByRole("button", { name: /^Ouvir Amara/ }).count()) === 0, "sem narração publicada")
    const ouvir = ehMobile(page)
      ? page.getByRole("button", { name: /^Ouvir Amara/ })
      : page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ })
    if (ehMobile(page)) await ouvir.tap()
    else await ouvir.click()
    await expect.poll(() => page.evaluate(() => document.querySelector("audio")?.currentTime ?? 0), { timeout: 10_000 }).toBeGreaterThan(187)
    const t = await page.evaluate(() => document.querySelector("audio")!.currentTime)
    expect(Math.abs(t - 192)).toBeLessThanOrEqual(5)
  })
})

/* ─── Rodada 2 ─────────────────────────────────────────────────────── */

const BIBLIA = CATALOGO.biblia.map((o) => o.href)

test.describe("LEI-02 · Continuar da home leva ao parágrafo salvo", () => {
  test("1 toque no card: p-40 no topo (±1) e aviso some em ≤ 3 s", async ({ page }) => {
    await page.addInitScript((valor) => {
      if (!sessionStorage.getItem("semeado")) {
        localStorage.setItem("koru:leitura:v1", valor)
        sessionStorage.setItem("semeado", "1")
      }
    }, JSON.stringify({ "contos/amara": { slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() } }))
    await page.goto("/", { waitUntil: "domcontentloaded" })
    const card = page.locator('a[data-acao="continuar"]').first()
    await expect(card).toHaveAttribute("href", "/contos/amara#p-40")
    if (ehMobile(page)) await card.tap()
    else await card.click()
    await expect(page).toHaveURL(/\/contos\/amara#p-40$/)
    await expect(page.getByText("Você parou aqui")).toBeVisible()
    await page.waitForTimeout(600)
    expect(Math.abs((await paragrafoNoTopo(page)) - 40)).toBeLessThanOrEqual(1)
    await expect(page.getByText("Você parou aqui")).toHaveCount(0, { timeout: 3300 })
  })
})

test.describe("LEI-06 · respiro e fim em todas as partes da bíblia", () => {
  for (const rota of BIBLIA) {
    test(`${rota}: respiro 130–180px antes de cada h2 e fim visível`, async ({ page }) => {
      await abrir(page, rota)
      const respiros = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>('[data-slot="leitura-corpo"] h2'))
          .map((h) => {
            const anterior = h.previousElementSibling
            return anterior ? Math.round(h.getBoundingClientRect().top - anterior.getBoundingClientRect().bottom) : null
          })
          .filter((v): v is number => v !== null)
      )
      for (const r of respiros) {
        expect(r).toBeGreaterThanOrEqual(130)
        expect(r).toBeLessThanOrEqual(180)
      }
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await page.waitForTimeout(400)
      expect(await colisoesDeFixos(page)).toEqual([])
    })
  }

  test("a interface volta em ≤ 200ms (transição do cromo)", async ({ page }) => {
    await abrir(page, "/contos/amara")
    const ms = await page.evaluate(() => {
      const h = document.querySelector('[data-slot="site-header"]')!
      return getComputedStyle(h)
        .transitionDuration.split(",")
        .map((v) => parseFloat(v) * (v.trim().endsWith("ms") ? 1 : 1000))
    })
    for (const v of ms) expect(v).toBeLessThanOrEqual(200)
  })
})

test.describe("LEI-07 · item ativo certo em toda a bíblia", () => {
  for (const rota of BIBLIA) {
    test(`${rota}: item ativo em 25, 50 e 90%`, async ({ page }) => {
      test.skip(ehMobile(page), "painel lateral no desktop")
      await abrir(page, rota)
      const temItens = await page.locator("aside nav[aria-label='Sumário'] a[href^='#']").count()
      test.skip(temItens === 0, "parte sem seções")
      for (const fracao of [0.25, 0.5, 0.9]) {
        await page.evaluate((f) => {
          const corpo = document.querySelector('[data-slot="leitura-corpo"]')!
          const r = corpo.getBoundingClientRect()
          window.scrollTo(0, window.scrollY + r.top + r.height * f - 100)
        }, fracao)
        const medir = () =>
          page.evaluate(() => {
            const header = Math.max(document.querySelector('[data-slot="site-header"]')!.getBoundingClientRect().bottom, 56)
            const linha = header + Math.min(innerHeight * 0.25, 160)
            const hs = Array.from(document.querySelectorAll<HTMLElement>('[data-slot="leitura-corpo"] h2[id]'))
            const esperado = hs.filter((h) => h.getBoundingClientRect().top <= linha).pop() ?? hs[0]
            const nav = document.querySelector("aside nav[aria-label='Sumário']")
            const ativo = nav?.querySelector("[aria-current='location']")?.getAttribute("href")
            return ativo === `#${esperado?.id}`
          })
        await expect.poll(medir, { timeout: 2000 }).toBe(true)
      }
    })
  }
})
