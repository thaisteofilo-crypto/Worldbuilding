import fs from "node:fs"
import path from "node:path"
import { expect, test, type Page } from "@playwright/test"

import { CATALOGO } from "../../../lib/navigation"
import { varrerAxe } from "../_helpers/axe"
import { ehMobile } from "../_helpers/viewports"
import {
  SEGUNDOS_POR_PARAGRAFO,
  TEXTOS_P2,
  SEM_AUDIO,
  abrir,
  audioTocando,
  instrumentarPlay,
  paragrafoNoTopo,
  rolarAte,
  tempoDoAudio,
  colisoesDeFixos,
  rolarComoLeitora,
} from "./_comum"

/*
 * P2 · Áudio: AUD-01, AUD-02, AUD-05 e MOB-02 com o mini-player aberto.
 * Usa a faixa de demonstração do modo KORU_OFFLINE (um tom por parágrafo,
 * 5 s cada), servida com Range pelo próprio app.
 */

async function ouvir(page: Page) {
  if (ehMobile(page)) await page.getByRole("button", { name: /^Ouvir Amara/ }).tap()
  else await page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ }).click()
}

/**
 * Mobile, na leitura: o mini-player é fundido ao Sumário (LEI-05); o player
 * completo (trilho, ±15 s, velocidade, imersivo) mora no topo do sheet.
 */
async function abrirPlayerMobile(page: Page) {
  await page.locator('[data-slot="mini-player"]').getByRole("button", { name: "Sumário" }).tap()
  await expect(page.getByRole("dialog")).toBeVisible()
}

async function tocar(page: Page, alvo: ReturnType<Page["getByRole"]>) {
  if (ehMobile(page)) await alvo.tap()
  else await alvo.click()
}

test.describe("AUD-01 · ouvir em 1 toque, áudio que segue entre páginas", () => {
  test("1 toque toca; mini-player ≤ 64px com ≤ 4 controles; segue no Próximo e na ficha", async ({ page }) => {
    await instrumentarPlay(page)
    // next dev recompila rotas sob demanda e recarrega a página; aquece antes.
    for (const rota of ["/contos/oruku", "/personagens/amara"]) await page.goto(rota)
    await abrir(page, "/contos/amara")
    expect(await page.locator("audio").getAttribute("preload")).toBe("none")
    expect(await page.locator("audio").evaluate((a: HTMLAudioElement) => a.currentSrc)).toBe("")

    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)

    if (ehMobile(page)) {
      const mini = page.locator('[data-slot="mini-player"]')
      await expect(mini).toBeVisible()
      const m = await mini.evaluate((el) => ({
        altura: el.getBoundingClientRect().height,
        controles: Array.from(el.querySelectorAll("button, a")).filter((b) => b.getBoundingClientRect().width > 0).length,
        numeros: /\d/.test(el.textContent ?? ""),
      }))
      expect(m.altura).toBeLessThanOrEqual(64)
      expect(m.controles).toBeLessThanOrEqual(4)
      expect(m.numeros).toBe(false)
    }

    const meta = await page.evaluate(() => {
      if (!("mediaSession" in navigator)) return "sem-suporte"
      const md = navigator.mediaSession.metadata
      return md ? { title: md.title, artist: md.artist, artwork: md.artwork.map((a) => a.sizes) } : null
    })
    // O WebKit do Playwright no Windows não expõe a Media Session (no Safari do iOS ela existe).
    if (meta !== "sem-suporte") {
      expect(meta).toEqual({ title: "Amara · Conto de Origem", artist: "Thais Teofilo", artwork: ["512x512", "192x192"] })
    }
    const capa = await page.request.get("/contos/amara/capa-som?t=192")
    expect(capa.headers()["content-type"]).toContain("image/png")

    // Navegação client-side pelo "Próximo": o áudio continua.
    // Fim da página: o espaçador do mini-player deixa o Próximo livre.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(400)
    await expect(page.locator('[data-slot="proximo"]')).toBeInViewport({ ratio: 1 })
    await tocar(page, page.getByRole("link", { name: /^Próximo: Oruku/ }))
    await expect(page).toHaveURL(/\/contos\/oruku$/)
    const t1 = await tempoDoAudio(page)
    await page.waitForTimeout(3000)
    const diag = await page.evaluate(() => {
      const a = document.querySelector("audio")!
      return { src: a.currentSrc, paused: a.paused, t: a.currentTime, err: a.error?.code ?? null, ready: a.readyState, net: a.networkState }
    })
    expect(await audioTocando(page), JSON.stringify(diag)).toBe(true)
    expect(await tempoDoAudio(page)).toBeGreaterThan(t1 + 1.5)
    // Em Oruku, o "Ouvir" é da faixa de Oruku: o de Amara segue no mini-player.
    if (meta !== "sem-suporte") {
      expect(await page.evaluate(() => navigator.mediaSession.metadata?.title)).toBe("Amara · Conto de Origem")
    }

    // Navegação client-side para a ficha da personagem (P3) também não interrompe.
    await page.evaluate(() => (window as unknown as { next: { router: { push: (h: string) => void } } }).next.router.push("/personagens/amara"))
    await expect(page).toHaveURL(/\/personagens\/amara$/)
    const t2 = await tempoDoAudio(page)
    await page.waitForTimeout(3000)
    expect(await tempoDoAudio(page)).toBeGreaterThan(t2 + 1.5)

    const plays = await page.evaluate(() => (window as unknown as { __plays: { gesto: boolean }[] }).__plays)
    expect(plays.length).toBeGreaterThan(0)
    expect(plays.every((p) => p.gesto)).toBe(true)
  })

  test("texto sem áudio não mostra Ouvir nem player", async ({ page }) => {
    await abrir(page, SEM_AUDIO)
    expect(await page.getByRole("button", { name: /^Ouvir/ }).count()).toBe(0)
    expect(await page.locator('[data-slot="player"], [data-slot="mini-player"]').count()).toBe(0)
  })

  test("arquivo com 404 mostra o estado de erro em português", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "o WebKit do Playwright não intercepta requisições de mídia")
    await page.route("**/som-demo**", (r) => r.fulfill({ status: 404, body: "" }))
    await abrir(page, "/contos/amara")
    await ouvir(page)
    await expect(page.getByText(/Não foi possível tocar o áudio/).locator("visible=true").first()).toBeVisible()
  })

  test("rede lenta mostra o indicador de carregamento", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "o WebKit do Playwright não intercepta requisições de mídia")
    await page.route("**/som-demo**", async (r) => {
      await new Promise((ok) => setTimeout(ok, 2500))
      await r.continue()
    })
    await abrir(page, "/contos/amara")
    await ouvir(page)
    await expect(page.getByRole("button", { name: /carregando o áudio/i }).first()).toBeVisible()
    await expect.poll(() => audioTocando(page), { timeout: 15_000 }).toBe(true)
  })

  test("no fim da faixa oferece o próximo texto sem tocar sozinho", async ({ page }) => {
    test.skip(!ehMobile(page), "mini-player do mobile")
    await abrir(page, "/contos/amara")
    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    await expect.poll(() => page.evaluate(() => Number.isFinite(document.querySelector("audio")!.duration))).toBe(true)
    await page.evaluate(() => {
      const a = document.querySelector("audio")!
      a.currentTime = a.duration - 0.5
    })
    await expect(page.locator('[data-slot="mini-player"]').getByRole("link", { name: /^Próximo: Oruku/ })).toBeVisible({ timeout: 10_000 })
    expect(await audioTocando(page)).toBe(false)
    expect(page.url()).toMatch(/\/contos\/amara$/)
  })
})

test.describe("AUD-02 · player acessível", () => {
  test("rótulos, trilho por extenso, setas de 5 s, espaço só no player, alvos ≥ 44px, axe", async ({ page }) => {
    await abrir(page, "/contos/amara")
    // Parado.
    let violacoes = await varrerAxe(page, { incluir: ehMobile(page) ? '[data-slot="flutuantes-leitura"]' : "aside" })
    expect(violacoes.map((v) => v.id)).toEqual([])

    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    if (ehMobile(page)) {
      await abrirPlayerMobile(page)
    }
    const escopo = ehMobile(page) ? page.getByRole("dialog").locator('[data-slot="player"]') : page.locator("aside")
    await expect(escopo.getByRole("button", { name: "Pausar" })).toBeVisible()

    // Tocando + expandido.
    violacoes = await varrerAxe(page, { incluir: ehMobile(page) ? '[role="dialog"]' : "aside" })
    expect(violacoes.map((v) => v.id)).toEqual([])
    // Tocando + recolhido (mini-player do mobile / painel do desktop).
    if (ehMobile(page)) {
      await page.keyboard.press("Escape")
      await expect(page.getByRole("dialog")).toHaveCount(0)
      violacoes = await varrerAxe(page, { incluir: '[data-slot="mini-player"]' })
      expect(violacoes.map((v) => v.id)).toEqual([])
      await abrirPlayerMobile(page)
    }
    expect(violacoes.map((v) => v.id)).toEqual([])

    const trilho = escopo.getByRole("slider", { name: "Posição no áudio" })
    await trilho.focus()
    const antes = Number(await trilho.inputValue())
    await page.keyboard.press("ArrowRight")
    await page.keyboard.press("ArrowRight")
    expect(Number(await trilho.inputValue())).toBeGreaterThanOrEqual(antes + 10)
    expect(await trilho.getAttribute("aria-valuetext")).toMatch(/segundos? de \d+ minutos?/)

    await page.keyboard.press(" ")
    await expect.poll(() => audioTocando(page)).toBe(false)
    await expect(escopo.getByRole("button", { name: /^Ouvir Amara/ })).toBeVisible()

    // Velocidade cíclica.
    const vel = escopo.getByRole("button", { name: /^Velocidade/ })
    await vel.click()
    expect(await page.evaluate(() => document.querySelector("audio")!.playbackRate)).toBe(1.25)

    // Alvos.
    const pequenos = await escopo.locator("button, input").evaluateAll((els) =>
      els
        .map((e) => e.getBoundingClientRect())
        .filter((r) => r.width > 0 && (r.width < 44 || r.height < 44))
        .map((r) => `${Math.round(r.width)}×${Math.round(r.height)}`)
    )
    expect(pequenos).toEqual([])
    // O relógio não é anunciado.
    expect(await escopo.locator("[aria-live]").filter({ hasText: /\d:\d\d/ }).count()).toBe(0)
  })

  test("nunca há autoplay: abrir e navegar não chama play()", async ({ page }) => {
    await instrumentarPlay(page)
    for (const rota of ["/contos/amara", "/contos/oruku", "/livro/01", "/livro/02"]) {
      await abrir(page, rota)
      await page.waitForTimeout(300)
      expect(await page.evaluate(() => (window as unknown as { __plays: unknown[] }).__plays.length)).toBe(0)
    }
  })
})

test.describe("AUD-05 · texto e voz por parágrafo", () => {
  test("Ouvir daqui em ≤ 2 toques a ±1 parágrafo do visível", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await rolarAte(page, 25)
    await page.waitForTimeout(300)
    const visivel = await paragrafoNoTopo(page)
    let toques = 0
    if (ehMobile(page)) {
      await rolarComoLeitora(page, -30)
      await page.waitForTimeout(400)
      await page.getByRole("button", { name: "Sumário" }).tap()
      toques++
      await page.getByRole("dialog").getByRole("button", { name: "Ouvir daqui" }).tap()
    } else {
      await page.locator("aside").getByRole("button", { name: "Ouvir daqui" }).click()
    }
    toques++
    await expect.poll(() => audioTocando(page)).toBe(true)
    const t = await tempoDoAudio(page)
    const paragrafoDaVoz = Math.floor(t / SEGUNDOS_POR_PARAGRAFO) + 1
    expect(toques).toBeLessThanOrEqual(2)
    expect(Math.abs(paragrafoDaVoz - visivel)).toBeLessThanOrEqual(1)
  })

  test("imersivo marca o parágrafo certo em 20 instantes, sem roubar foco nem opacidade", async ({ page }) => {
    test.setTimeout(120_000)
    await abrir(page, "/contos/amara")
    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    if (ehMobile(page)) {
      await abrirPlayerMobile(page)
      await page.getByRole("dialog").getByRole("button", { name: "Modo imersivo" }).tap()
      await expect(page.getByRole("dialog")).toHaveCount(0)
    } else {
      await page.locator("aside").getByRole("button", { name: "Modo imersivo" }).click()
    }
    await page.waitForTimeout(300)
    const foco = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))
    const total = await page.locator('[data-slot="leitura-corpo"] p[id^="p-"]').count()
    let acertos = 0
    const instantes: { t: number; esperado: number; marcado: number }[] = []
    for (let i = 0; i < 20; i++) {
      const alvo = 1 + Math.floor(((i * 37) % 97) / 97 * (total - 2))
      await page.evaluate((t) => {
        document.querySelector("audio")!.currentTime = t
      }, (alvo - 1) * SEGUNDOS_POR_PARAGRAFO + 2)
      await page.waitForTimeout(450)
      const marcado = await page.evaluate(() => document.querySelector("[data-voz]")?.id ?? "")
      if (Math.abs(Number(marcado.slice(2)) - alvo) <= 1) acertos++
      instantes.push({ t: (alvo - 1) * SEGUNDOS_POR_PARAGRAFO + 2, esperado: alvo, marcado: Number(marcado.slice(2)) })
    }
    const focoDepois = await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))
    const saida = path.join(__dirname, "../../../../ux/evidencias/AUD-05")
    fs.mkdirSync(saida, { recursive: true })
    fs.writeFileSync(
      path.join(saida, `sincronia-${test.info().project.name}.json`),
      JSON.stringify({ data: new Date().toISOString(), baseURL: test.info().project.use.baseURL, acertos, instantes, focoMudou: focoDepois !== foco }, null, 2) + "\n"
    )
    expect(acertos).toBe(20)
    // A página acompanha a voz: o parágrafo marcado está na tela.
    await expect(page.locator("[data-voz]")).toBeInViewport()
    expect(await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 80))).toBe(foco)
    const opacos = await page.evaluate(
      () => Array.from(document.querySelectorAll('[data-slot="leitura-corpo"] p')).filter((p) => Number(getComputedStyle(p).opacity) < 1).length
    )
    expect(opacos).toBe(0)
  })

  test("rolagem manual desliga o acompanhamento; Voltar à voz religa; pausar rola até a voz", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    if (ehMobile(page)) {
      await abrirPlayerMobile(page)
      await page.getByRole("dialog").getByRole("button", { name: "Modo imersivo" }).tap()
    } else {
      await page.locator("aside").getByRole("button", { name: "Modo imersivo" }).click()
    }
    await page.evaluate(() => {
      document.querySelector("audio")!.currentTime = 30 * 5 + 1
    })
    await page.waitForTimeout(1200)
    await rolarComoLeitora(page, 2500)
    await page.waitForTimeout(600)
    const voltar = page.getByRole("button", { name: "Voltar à voz" }).locator("visible=true")
    await expect(voltar).toBeVisible()
    await tocar(page, voltar)
    await page.waitForTimeout(1200)
    await expect(page.locator("[data-voz]")).toBeInViewport()

    // Pausar longe da voz: o texto volta até ela.
    await rolarComoLeitora(page, 3000)
    await page.waitForTimeout(500)
    await page.evaluate(() => document.querySelector("audio")!.pause())
    await page.waitForTimeout(1200)
    const voz = await page.evaluate(() => Number(document.querySelector("[data-voz]")!.id.slice(2)))
    expect(Math.abs((await paragrafoNoTopo(page)) - voz)).toBeLessThanOrEqual(1)
  })
})

test.describe("MOB-02 · fixos sem colisão com o mini-player", () => {
  test("0 interseções, ≤ 2 flutuantes e o último interativo tocável", async ({ page }) => {
    test.skip(!ehMobile(page))
    await abrir(page, "/contos/amara")
    expect(await colisoesDeFixos(page)).toEqual([])
    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    await rolarComoLeitora(page, -50)
    await page.waitForTimeout(400)
    expect(await colisoesDeFixos(page)).toEqual([])
    const flutuantes = await page.locator('[data-slot="floating-button"], [data-slot="abrir-sumario"], [data-slot="ouvir"]').evaluateAll(
      (els) => els.filter((e) => e.getBoundingClientRect().width > 0 && Number(getComputedStyle(e.closest("[data-slot=flutuantes-leitura]") ?? e).opacity) > 0).length
    )
    expect(flutuantes).toBeLessThanOrEqual(2)
    // Último interativo da página tocável com o player aberto.
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(400)
    const ultimo = await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll<HTMLElement>("main a[href], main button, footer a[href]")).filter(
        (e) => e.getBoundingClientRect().width > 0
      )
      const el = els[els.length - 1]
      const r = el.getBoundingClientRect()
      const topo = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return { ok: Boolean(topo && (topo === el || el.contains(topo))), texto: el.textContent?.trim() }
    })
    expect(ultimo.ok, ultimo.texto).toBe(true)
  })
})

/* ─── Rodada 2 ─────────────────────────────────────────────────────── */

const ROTAS_LEITURA = [
  ...TEXTOS_P2.map((t) => t.href),
  ...CATALOGO.biblia.map((o) => o.href),
]

test.describe("AUD-02 · play() só por gesto, em todas as rotas de leitura", () => {
  test("abrir não chama play(); o 1º play vem de evento confiável", async ({ page }) => {
    test.setTimeout(180_000)
    await page.addInitScript(() => {
      const w = window as unknown as { __playsR2: { confiavel: boolean | null }[] }
      w.__playsR2 = []
      const original = HTMLMediaElement.prototype.play
      HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
        const ev = (window as unknown as { event?: Event }).event
        w.__playsR2.push({ confiavel: ev ? ev.isTrusted : (navigator.userActivation?.isActive ?? null) })
        return original.call(this)
      }
    })
    for (const rota of ROTAS_LEITURA) {
      await abrir(page, rota)
      await page.waitForTimeout(250)
      const n = await page.evaluate(() => (window as unknown as { __playsR2: unknown[] }).__playsR2.length)
      expect(n, rota).toBe(0)
    }
    await abrir(page, "/contos/amara")
    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    const plays = await page.evaluate(() => (window as unknown as { __playsR2: { confiavel: boolean | null }[] }).__playsR2)
    expect(plays.length).toBeGreaterThan(0)
    expect(plays.every((p) => p.confiavel !== false)).toBe(true)
  })
})

test.describe("AUD-02 · 5 tarefas só com teclado", () => {
  test("localizar, tocar, ir a 1:30, mudar velocidade e fechar", async ({ page }) => {
    test.skip(ehMobile(page), "teclado físico: desktop")
    await abrir(page, "/contos/amara")
    const focoAte = async (teste: (rotulo: string) => boolean, tecla = "Tab", max = 80) => {
      for (let i = 0; i < max; i++) {
        await page.keyboard.press(tecla)
        const rotulo = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement | null
          return el?.getAttribute("aria-label") ?? el?.textContent?.trim() ?? ""
        })
        if (teste(rotulo)) return rotulo
      }
      throw new Error(`não chegou ao controle pelo ${tecla}; foco em: ${await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 120))}`)
    }
    // 1. localizar  2. tocar
    await focoAte((r) => /^Ouvir Amara/.test(r))
    await page.keyboard.press("Enter")
    await expect.poll(() => audioTocando(page)).toBe(true)
    // 3. ir a 1:30 (setas de 5 s no trilho)
    // Só Tab (dá a volta na página se preciso).
    await focoAte((r) => r === "Posição no áudio", "Tab", 120)
    await page.keyboard.press("Home")
    for (let i = 0; i < 18; i++) await page.keyboard.press("ArrowRight")
    await expect.poll(() => tempoDoAudio(page)).toBeGreaterThanOrEqual(88)
    expect(Math.abs((await tempoDoAudio(page)) - 90)).toBeLessThanOrEqual(5)
    // 4. velocidade
    const antes = await focoAte((r) => /^Velocidade /.test(r))
    await page.keyboard.press("Enter")
    await expect
      .poll(() => page.evaluate(() => document.activeElement?.getAttribute("aria-label")))
      .not.toBe(antes)
    // 5. fechar: no painel da própria página, o play/pausa encerra a escuta.
    await focoAte((r) => r === "Pausar" || r === "Fechar o player", "Tab", 120)
    await page.keyboard.press("Enter")
    await expect.poll(() => audioTocando(page)).toBe(false)
  })
})

test.describe("AUD-01 · player completo fora do first-load", () => {
  test("o código do PlayerSumario só chega depois do 1º Ouvir", async ({ page }) => {
    // Procura o código do player (trilho "Posição no áudio") nos scripts
    // baixados; o nome do chunk pode aparecer antes como stub de carga.
    const scripts: Promise<string>[] = []
    page.on("response", (r) => {
      if (r.request().resourceType() === "script") scripts.push(r.text().catch(() => ""))
    })
    const temPlayer = async () => (await Promise.all(scripts)).some((t) => t.includes("Posição no áudio"))
    await abrir(page, "/contos/amara")
    await page.waitForTimeout(800)
    expect(await temPlayer()).toBe(false)
    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    await expect.poll(temPlayer, { timeout: 5000 }).toBe(true)
  })
})

test.describe("AUD-05 · destaque da voz sem o modo imersivo", () => {
  test("ao tocar, o parágrafo da voz é marcado sem precisar do imersivo", async ({ page }) => {
    await abrir(page, "/contos/amara")
    await ouvir(page)
    await expect.poll(() => audioTocando(page)).toBe(true)
    await page.evaluate((t) => {
      document.querySelector("audio")!.currentTime = t
    }, 9 * SEGUNDOS_POR_PARAGRAFO + 2)
    await expect
      .poll(() => page.evaluate(() => document.querySelector("[data-voz]")?.id ?? ""))
      .toMatch(/^p-(9|10|11)$/)
  })
})
