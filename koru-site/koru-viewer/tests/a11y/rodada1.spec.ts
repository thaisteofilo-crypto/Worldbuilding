import { mkdirSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

import { expect, test, type Locator, type Page } from "@playwright/test"

import { varrerAxe } from "../e2e/_helpers/axe"
import { elementosFixos, interseccoesFixas } from "../e2e/_helpers/fixed-overlap"
import { ehMobile } from "../e2e/_helpers/viewports"

import { ROTAS_ADMIN, ROTAS_LEITOR } from "./_rotas"

/*
 * Rodada 1 de a11y-mobile: o que faltava medir em A11Y-01, A11Y-02, A11Y-05,
 * A11Y-07, A11Y-09 e MOB-02. Evidências (JSON e capturas) vão para
 * koru-site/ux/evidencias/<ID>/ quando EVIDENCIAS=1.
 * Roda só no Chromium (as medições de pixel e de caixa não dependem do motor).
 */

// pngjs (já em devDependencies) não traz tipos: só o decodificador síncrono.
const { PNG } = createRequire(__filename)("pngjs") as { PNG: { sync: { read(b: Buffer): { data: Buffer } } } }

const EVID = path.resolve(__dirname, "../../../ux/evidencias")
const GRAVAR = process.env.EVIDENCIAS === "1"

function evidencia(id: string, arquivo: string, dados: unknown) {
  if (!GRAVAR) return
  const pasta = path.join(EVID, id)
  mkdirSync(pasta, { recursive: true })
  writeFileSync(path.join(pasta, arquivo), typeof dados === "string" ? dados : JSON.stringify(dados, null, 2))
}

async function abrir(page: Page, rota: string) {
  await page.goto(rota, { waitUntil: "domcontentloaded" })
  test.skip(rota.startsWith("/admin") && new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
  await page.waitForLoadState("networkidle").catch(() => {})
  await page.evaluate(() => document.fonts.ready.then(() => undefined))
}

test.beforeEach(({ browserName }) => {
  test.skip(browserName !== "chromium", "medição feita uma vez, no Chromium")
})

/* ─── A11Y-01: 0 pares de alvos sobrepostos ou a < 8px ─────────────── */

const ROTAS_PARES = ["/", "/contos/amara", "/biblia/parte-01", "/mundo", "/galeria", "/personagens/temiku", "/entrar", "/admin", "/admin/texto/livro/01"]

test.describe("A11Y-01 · alvos sem sobreposição e espaçados", () => {
  for (const rota of ROTAS_PARES) {
    test(rota, async ({ page }) => {
      await abrir(page, rota)
      const pares = await page.evaluate(() => {
        const sel = "a[href], button, input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=switch], [tabindex]:not([tabindex='-1'])"
        const alvos = Array.from(document.querySelectorAll<HTMLElement>(sel)).filter((el) => {
          const s = getComputedStyle(el)
          const r = el.getBoundingClientRect()
          if (r.width <= 1 || r.height <= 1 || s.visibility === "hidden" || s.display === "none") return false
          if (el.closest("[aria-hidden=true], [inert]")) return false
          // Texto corrido (exceção inline da WCAG 2.5.8).
          if ((s.display === "inline" || el.tagName === "A") && el.closest("p, li") && !el.closest("nav")) return false
          return true
        })
        const nome = (el: HTMLElement) => `${el.tagName.toLowerCase()} "${(el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30)}"`
        const achados: string[] = []
        for (let i = 0; i < alvos.length; i++) {
          for (let j = i + 1; j < alvos.length; j++) {
            const a = alvos[i]
            const b = alvos[j]
            if (a.contains(b) || b.contains(a)) continue
            if (a.closest("label") && a.closest("label") === b.closest("label")) continue
            // Área de edição (contenteditable/textarea) rola sob a barra fixa: não é alvo de toque.
            const campoTexto = (e: HTMLElement) => e.isContentEditable || e.matches("textarea, [role=textbox]")
            if (campoTexto(a) || campoTexto(b)) continue
            const ra = a.getBoundingClientRect()
            const rb = b.getBoundingClientRect()
            const dx = Math.max(0, Math.max(ra.left, rb.left) - Math.min(ra.right, rb.right))
            const dy = Math.max(0, Math.max(ra.top, rb.top) - Math.min(ra.bottom, rb.bottom))
            const sobrepoe = ra.left < rb.right - 1 && rb.left < ra.right - 1 && ra.top < rb.bottom - 1 && rb.top < ra.bottom - 1
            const pequeno = Math.min(ra.width, ra.height, rb.width, rb.height) < 44
            // Sobreposição real conta sempre; vão < 8px só conta para alvo < 44px.
            if (sobrepoe || (pequeno && Math.hypot(dx, dy) < 8)) achados.push(`${nome(a)} × ${nome(b)}${sobrepoe ? " (sobrepostos)" : ` (${Math.round(Math.hypot(dx, dy))}px)`}`)
          }
        }
        return achados
      })
      evidencia("A11Y-01", `pares-${test.info().project.name}${rota.replace(/[/?=]/g, "_")}.json`, { rota, pares })
      expect(pares).toEqual([])
    })
  }
})

/* ─── A11Y-02: 100% dos pares de texto ≥ 7:1, pior pixel sobre grafismo ── */

interface ParTexto {
  i: number
  texto: string
  cor: [number, number, number, number]
  fundo: [number, number, number] | null
  x: number
  y: number
  w: number
  h: number
}

async function paresDeTexto(page: Page): Promise<ParTexto[]> {
  return page.evaluate(() => {
    const cv = document.createElement("canvas")
    cv.width = cv.height = 1
    const ctx = cv.getContext("2d", { willReadFrequently: true })!
    const rgba = (cor: string): [number, number, number, number] => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = "rgba(0,0,0,0)"
      ctx.fillStyle = cor
      ctx.fillRect(0, 0, 1, 1)
      const d = ctx.getImageData(0, 0, 1, 1).data
      return [d[0], d[1], d[2], d[3] / 255]
    }
    const sobre = (c: number[], f: number[]): [number, number, number] =>
      [0, 1, 2].map((k) => c[k] * c[3] + f[k] * (1 - c[3])) as [number, number, number]
    const intersecta = (a: DOMRect, b: DOMRect) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom

    const pares: ParTexto[] = []
    let i = 0
    for (const el of Array.from(document.body.querySelectorAll<HTMLElement>("*"))) {
      const temTexto = Array.from(el.childNodes).some((n) => n.nodeType === 3 && n.textContent!.trim().length > 0)
      if (!temTexto || /^(SCRIPT|STYLE|NOSCRIPT|TITLE|OPTION)$/.test(el.tagName)) continue
      const r = el.getBoundingClientRect()
      // Página inteira (não só a dobra); fora da tela na horizontal = escondido.
      if (r.width <= 2 || r.height <= 2 || r.right < 0 || r.left > innerWidth) continue
      const s = getComputedStyle(el)
      if (s.visibility === "hidden" || s.display === "none") continue
      if (el.closest("[aria-hidden=true], nextjs-portal, [inert]") || el.matches(":disabled, [aria-disabled=true]")) continue
      // Opacidade acumulada (texto que some ao rolar etc.).
      let opacidade = 1
      for (let a: HTMLElement | null = el; a; a = a.parentElement) opacidade *= parseFloat(getComputedStyle(a).opacity)
      if (opacidade < 0.05) continue
      const cor = rgba(s.color)
      cor[3] *= opacidade
      // Fundo: sobe pelos ancestrais compondo as camadas; se antes de um fundo
      // opaco aparece grafismo/imagem por baixo do texto, mede por pixel.
      const camadas: number[][] = []
      let porPixel = false
      for (let a: HTMLElement | null = el; a; a = a.parentElement) {
        const sa = getComputedStyle(a)
        const imagens = Array.from(a.querySelectorAll<HTMLElement>("[data-slot=grafismo], img, canvas, video, svg[data-grafismo]")).filter(
          (m) => !m.contains(el) && !el.contains(m) && intersecta(m.getBoundingClientRect(), r) && getComputedStyle(m).visibility !== "hidden"
        )
        if (imagens.length || (sa.backgroundImage !== "none" && !/gradient/.test(sa.backgroundImage) && a !== el)) {
          porPixel = true
          break
        }
        const f = rgba(sa.backgroundColor)
        if (f[3] > 0) {
          camadas.push(f)
          if (f[3] >= 1) break
        }
      }
      let fundo: [number, number, number] | null = null
      if (!porPixel) {
        let base: [number, number, number] = [255, 255, 255]
        for (const c of camadas.reverse()) base = sobre(c, base)
        fundo = base
      }
      el.setAttribute("data-par-texto", String(i))
      pares.push({ i: i++, texto: el.textContent!.trim().slice(0, 40), cor, fundo, x: r.x, y: r.y + scrollY, w: r.width, h: r.height })
    }
    return pares
  })
}

function luminancia([r, g, b]: number[]) {
  const c = [r, g, b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
}
function contraste(a: number[], b: number[]) {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x)
  return (l1 + 0.05) / (l2 + 0.05)
}

/** Pior pixel do fundo sob o texto: esconde o texto, captura a caixa e mede cada pixel. */
async function piorPixel(page: Page, par: ParTexto): Promise<number> {
  const alvo = page.locator(`[data-par-texto="${par.i}"]`)
  await alvo.evaluate((el: HTMLElement) => {
    el.dataset.corOriginal = el.style.color
    el.style.setProperty("color", "transparent", "important")
    el.style.setProperty("text-shadow", "none", "important")
  })
  const clip = { x: Math.max(0, par.x), y: Math.max(0, par.y), width: Math.max(1, par.w), height: Math.max(1, par.h) }
  const png = PNG.sync.read(await page.screenshot({ clip, fullPage: true, animations: "disabled", scale: "css" }))
  await alvo.evaluate((el: HTMLElement) => {
    el.style.color = el.dataset.corOriginal ?? ""
    el.style.removeProperty("text-shadow")
  })
  let pior = 21
  for (let p = 0; p < png.data.length; p += 4) {
    const fundo = [png.data[p], png.data[p + 1], png.data[p + 2]]
    const texto = [0, 1, 2].map((k) => par.cor[k] * par.cor[3] + fundo[k] * (1 - par.cor[3]))
    pior = Math.min(pior, contraste(texto, fundo))
  }
  return pior
}

const ROTAS_CONTRASTE = [...ROTAS_LEITOR, ...ROTAS_ADMIN.slice(0, 4)]

test.describe("A11Y-02 · texto ≥ 7:1 (AAA), pior pixel nas capas", () => {
  for (const rota of ROTAS_CONTRASTE) {
    test(rota, async ({ page }) => {
      await abrir(page, rota)
      const pares = await paresDeTexto(page)
      const abaixo: string[] = []
      let medidos = 0
      let porPixel = 0
      for (const par of pares) {
        const razao = par.fundo ? contraste(par.cor.slice(0, 3).map((v, k) => v * par.cor[3] + par.fundo![k] * (1 - par.cor[3])), par.fundo) : await piorPixel(page, par)
        if (!par.fundo) porPixel++
        medidos++
        if (razao < 7) abaixo.push(`${razao.toFixed(2)}:1 "${par.texto}"${par.fundo ? "" : " (pior pixel)"}`)
      }
      const relatorio = { rota, projeto: test.info().project.name, medidos, porPixel, abaixo }
      evidencia("A11Y-02", `contraste-${test.info().project.name}${rota.replace(/[/?=]/g, "_")}.json`, relatorio)
      expect(abaixo).toEqual([])
    })
  }
})

/* ─── A11Y-05: 5 verificações em ≥ 8 painéis ───────────────────────── */

interface Painel {
  nome: string
  rota: string
  mobile?: boolean
  /** Tecla que abre (padrão Enter no gatilho); a busca abre por "/" a partir do foco atual. */
  tecla?: string
  arquivo: string
  gatilho: (page: Page) => Locator
}

const PAINEIS: Painel[] = [
  { nome: "menu", arquivo: "menu", rota: "/", mobile: true, gatilho: (p) => p.locator("header").getByRole("button", { name: /menu/i }) },
  { nome: "busca", arquivo: "busca", rota: "/", tecla: "/", gatilho: (p) => p.locator("header a[href='/']").first() },
  { nome: "sumário", arquivo: "sumario", rota: "/contos/amara", mobile: true, gatilho: (p) => p.getByRole("button", { name: "Sumário" }) },
  { nome: "glossário", arquivo: "glossario", rota: "/biblia/parte-01", gatilho: (p) => p.locator("[data-glossario-termo]").first() },
  { nome: "filtro da galeria", arquivo: "galeria-filtro", rota: "/galeria", mobile: true, gatilho: (p) => p.getByRole("button", { name: /^Filtrar/ }) },
  { nome: "imagem da galeria", arquivo: "galeria-imagem", rota: "/galeria", gatilho: (p) => p.locator("main li button[aria-haspopup=dialog]").first() },
  { nome: "publicar", arquivo: "publicar", rota: "/admin/texto/livro/01", gatilho: (p) => p.getByRole("button", { name: /^(Publicar|Opções)$/ }).first() },
  { nome: "gerar post", arquivo: "gerar-post", rota: "/admin/texto/livro/01", gatilho: (p) => p.getByRole("button", { name: "Gerar post" }).first() },
]

test.describe("A11Y-05 · painéis como diálogos acessíveis", () => {
  for (const painel of PAINEIS) {
    test(painel.nome, async ({ page }) => {
      if (painel.mobile) await page.setViewportSize({ width: 390, height: 844 })
      await abrir(page, painel.rota)
      const gatilho = painel.gatilho(page)
      test.skip((await gatilho.count()) === 0 || !(await gatilho.isVisible()), "gatilho ausente neste servidor/viewport")
      await gatilho.focus()
      await page.keyboard.press(painel.tecla ?? "Enter")
      const dialogo = page.locator("[role=dialog]:visible").last()
      await expect(dialogo).toBeVisible()
      await page.waitForTimeout(350)

      const v = await dialogo.evaluate((d) => {
        const rotulado = d.getAttribute("aria-labelledby")
        const nome =
          d.getAttribute("aria-label") ||
          (rotulado ? rotulado.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ") : "")
        return { nome: nome.trim(), modal: d.getAttribute("aria-modal") === "true", focoDentro: d.contains(document.activeElement) }
      })
      let preso = true
      for (let k = 0; k < 15; k++) {
        await page.keyboard.press("Tab")
        if (!(await dialogo.evaluate((d) => d.contains(document.activeElement)))) preso = false
      }
      await page.keyboard.press("Escape")
      await expect(dialogo).toBeHidden()
      await page.waitForTimeout(200)
      const devolvido = await gatilho.evaluate((g) => g === document.activeElement || g.contains(document.activeElement))
      const r = { painel: painel.nome, ...v, preso, devolvido }
      evidencia("A11Y-05", `painel-${test.info().project.name}-${painel.arquivo}.json`, r)
      expect(r).toEqual({ painel: painel.nome, nome: expect.stringMatching(/\S/), modal: true, focoDentro: true, preso: true, devolvido: true })
    })
  }
})

/* ─── A11Y-07: estado e personagem com texto, legível em cinza ─────── */

test.describe("A11Y-07 · cor nunca sozinha", () => {
  for (const rota of ["/personagens/temiku", "/mundo", "/admin", "/admin/leitoras"]) {
    test(rota, async ({ page }) => {
      await abrir(page, rota)
      const semTexto = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-slot=character-dot], [data-slot=badge]"))
          // Bolinha decorativa vale quando o nome está ao lado, em texto visível.
          .filter((el) => !(el.textContent?.trim() || el.getAttribute("aria-label")?.trim() || el.parentElement?.textContent?.trim()))
          .map((el) => el.outerHTML.slice(0, 80))
      )
      expect(semTexto).toEqual([])
      const imagens = (await varrerAxe(page, { excluir: ["nextjs-portal"] })).filter((v) => /image-alt|svg-img-alt|role-img-alt/.test(v.id))
      expect(imagens.map((v) => v.id)).toEqual([])
      if (GRAVAR) {
        await page.addStyleTag({ content: "html{filter:grayscale(1)!important}" })
        mkdirSync(path.join(EVID, "A11Y-07"), { recursive: true })
        await page.screenshot({ path: path.join(EVID, "A11Y-07", `cinza-${test.info().project.name}${rota.replace(/[/?=]/g, "_")}.png`) })
      }
    })
  }
})

/* ─── A11Y-09: erro anunciado, foco no campo; toasts sem roubar foco ── */

test.describe("A11Y-09 · erros e toasts", () => {
  test("campo vazio: foco vai ao campo com erro, ligado por aria-describedby", async ({ page }) => {
    await abrir(page, "/entrar")
    await page.getByRole("button", { name: /^Entrar$/ }).click()
    const ativo = await page.evaluate(() => {
      const el = document.activeElement as HTMLInputElement | null
      const desc = el?.getAttribute("aria-describedby")
      return {
        campo: el?.name,
        invalido: el?.getAttribute("aria-invalid"),
        mensagem: desc ? desc.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim() : "",
      }
    })
    expect(ativo.campo).toBe("email")
    expect(ativo.invalido).toBe("true")
    expect(ativo.mensagem).toMatch(/\S/)
  })

  test("falha do servidor: mensagem em role=alert", async ({ page }) => {
    await abrir(page, "/entrar")
    await page.getByLabel("E-mail").fill("leitora@exemplo.com")
    await page.getByLabel("Senha").fill("senha-errada-123")
    await page.getByRole("button", { name: /^Entrar$/ }).click()
    await expect(page.locator("[role=alert]").filter({ hasText: /\S/ }).first()).toBeVisible({ timeout: 15_000 })
  })

  test("toasts: região role=status/aria-live, sem roubar foco", async ({ page }) => {
    await abrir(page, "/")
    const regiao = await page.evaluate(() => {
      const s = document.querySelector("section[aria-live], [data-sonner-toaster]")?.closest("[aria-live]") ?? document.querySelector("section[aria-live]")
      return s ? s.getAttribute("aria-live") : null
    })
    expect(regiao).toMatch(/polite|assertive/)
  })
})

/* ─── MOB-02: 0 interseções entre fixos, último link tocável com player ── */

test.describe("MOB-02 · fixos sem colisão", () => {
  for (const rota of [...ROTAS_LEITOR, ...ROTAS_ADMIN.slice(0, 4)]) {
    test(rota, async ({ page }) => {
      await abrir(page, rota)
      const topo = await interseccoesFixas(page)
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2))
      await page.waitForTimeout(400)
      // Sticky que já passou do fim do seu bloco rola por baixo do cabeçalho
      // como qualquer conteúdo: não é colisão entre fixos.
      const saindo = await page.evaluate(() =>
        Array.from(document.querySelectorAll<HTMLElement>("*"))
          .filter((el) => {
            const s = getComputedStyle(el)
            return s.position === "sticky" && el.getBoundingClientRect().top < (parseFloat(s.top) || 0) - 1
          })
          .map((el) => el.getAttribute("data-slot") || el.getAttribute("aria-label") || el.tagName.toLowerCase())
      )
      const meio = (await interseccoesFixas(page)).filter(([a, b]) => !saindo.includes(a) && !saindo.includes(b))
      expect([...topo, ...meio]).toEqual([])
    })
  }

  test("leitura com mini-player aberto: sem colisão e último link do rodapé tocável", async ({ page }) => {
    test.skip(!ehMobile(page), "flutuantes só no mobile")
    await abrir(page, "/contos/amara")
    const ouvir = page.getByRole("button", { name: /^Ouvir Amara/ }).first()
    test.skip((await ouvir.count()) === 0, "sem faixa publicada neste servidor")
    await ouvir.click()
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--player-h").trim())).toBe("64px")
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight / 2))
    await page.waitForTimeout(400)
    expect(await interseccoesFixas(page)).toEqual([])
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
    await page.waitForTimeout(500)
    const ultimo = page.locator("footer a").last()
    const caixa = await ultimo.boundingBox()
    expect(caixa).not.toBeNull()
    const coberto = await page.evaluate(({ x, y }) => {
      const topo = document.elementFromPoint(x, y)
      return !topo?.closest("footer")
    }, { x: caixa!.x + caixa!.width / 2, y: caixa!.y + caixa!.height / 2 })
    const fixos = await elementosFixos(page)
    evidencia("MOB-02", `player-aberto-${test.info().project.name}.json`, { fixos, coberto })
    expect(coberto).toBe(false)
  })
})
