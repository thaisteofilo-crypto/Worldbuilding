import fs from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { interseccoesFixas, elementosFixos } from "../_helpers/fixed-overlap"
import { SAFE_AREA_IPHONE_15 } from "../_helpers/viewports"

/*
 * MOB-02 com o mini-player aberto (ciclo 1, frente visual).
 * 390×844 com os insets do iPhone 15 (CDP Emulation.setSafeAreaInsetsOverride)
 * e 320×568 sem insets. Em cada rota: abre o áudio, mede os fixos par a par,
 * rola até o fim e confere que o último interativo recebe o toque (não fica
 * sob o mini-player). Grava ../ux/evidencias/MOB-02/player-*.json.
 * Rodar: E2E_BASE_URL=http://localhost:3200 npx playwright test mob02-player --project=chromium-390
 */

test.describe.configure({ timeout: 300_000 })

const ROTAS = [
  { url: "/", ouvir: /^Ouvir as regras/ },
  { url: "/contos/amara", ouvir: /^Ouvir Amara/ },
  { url: "/livro/01", ouvir: /^Ouvir/ },
  { url: "/mundo", ouvir: /^Ouvir/ },
]
const TAMANHOS = [
  { nome: "390x844-iphone15", width: 390, height: 844, insets: SAFE_AREA_IPHONE_15 },
  { nome: "320x568", width: 320, height: 568, insets: null },
]
const evid = path.resolve(__dirname, "../../../../ux/evidencias/MOB-02")

async function aplicarInsets(page: Page, insets: typeof SAFE_AREA_IPHONE_15 | null): Promise<boolean> {
  if (!insets) return false
  try {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send("Emulation.setSafeAreaInsetsOverride" as never, { insets } as never)
    return true
  } catch {
    return false
  }
}

test.describe("MOB-02 · fixos com o mini-player aberto", () => {
  for (const t of TAMANHOS) {
    test(`0 colisões e último interativo tocável em ${t.nome}`, async ({ page, browserName }) => {
      test.skip(browserName !== "chromium", "insets via CDP só no Chromium")
      await page.setViewportSize({ width: t.width, height: t.height })
      const insetsAplicados = await aplicarInsets(page, t.insets)
      const resultado: Record<string, unknown>[] = []
      for (const r of ROTAS) {
        await page.goto(r.url, { waitUntil: "domcontentloaded", timeout: 150_000 })
        await page.waitForLoadState("load", { timeout: 150_000 }).catch(() => null)
        // Medição em dev: o selo do Next ("N", canto inferior esquerdo) não
        // existe em produção e cobria o "Korú" do rodapé.
        await page.addStyleTag({ content: "nextjs-portal{display:none!important}" })
        const botao = page.locator("main").getByRole("button", { name: r.ouvir }).filter({ visible: true }).first()
        const temAudio = (await botao.count()) > 0
        if (temAudio) {
          await botao.click()
          await page.locator('[data-slot="mini-player"]').waitFor({ state: "visible", timeout: 20_000 }).catch(() => null)
        } else if (r.url !== "/") {
          // Estado simulado (nenhuma obra tem narração real, "Áudio em breve"):
          // o player global começa na faixa de demonstração da home e segue
          // aberto na navegação do cliente até a rota medida.
          await page.goto("/", { waitUntil: "load", timeout: 150_000 })
          await page.addStyleTag({ content: "nextjs-portal{display:none!important}" })
          await page.locator("main").getByRole("button", { name: /^Ouvir as regras/ }).filter({ visible: true }).first().click()
          await page.locator('[data-slot="mini-player"]').waitFor({ state: "visible", timeout: 20_000 }).catch(() => null)
          await page.evaluate((href) => document.querySelector<HTMLAnchorElement>(`a[href="${href}"]`)?.click(), r.url)
          await page.waitForURL((u) => u.pathname === r.url, { timeout: 150_000 })
          await page.locator("main").first().waitFor({ timeout: 60_000 })
          await page.waitForTimeout(800)
        }
        const player = await page.locator('[data-slot="mini-player"]').isVisible()
        const antes = await interseccoesFixas(page)
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
        await page.waitForTimeout(500)
        const fim = await interseccoesFixas(page)
        const fixos = (await elementosFixos(page)).map((c) => c.descricao)
        const ultimo = await page.evaluate(() => {
          const els = Array.from(document.querySelectorAll<HTMLElement>("main a[href], main button, footer a[href], footer button")).filter(
            (e) => e.getBoundingClientRect().width > 0 && !e.closest("[inert]")
          )
          const el = els[els.length - 1]
          el.scrollIntoView({ block: "end" })
          const q = el.getBoundingClientRect()
          const topo = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2)
          return { ok: Boolean(topo && (topo === el || el.contains(topo))), texto: (el.textContent ?? el.getAttribute("aria-label") ?? "").trim().slice(0, 40) }
        })
        resultado.push({ rota: r.url, player, colisoesTopo: antes, colisoesFim: fim, fixos, ultimo })
        expect(antes, `${r.url} topo`).toEqual([])
        expect(fim, `${r.url} fim`).toEqual([])
        expect(ultimo.ok, `${r.url}: último interativo "${ultimo.texto}" coberto`).toBe(true)
        if (r.url !== "/mundo") expect(player, `${r.url}: mini-player não abriu`).toBe(true)
      }
      fs.mkdirSync(evid, { recursive: true })
      fs.writeFileSync(path.join(evid, `player-${t.nome}.json`), JSON.stringify({ insetsAplicados, insets: t.insets, rotas: resultado }, null, 2))
      await page.screenshot({ path: path.join(evid, `player-${t.nome}-fim.png`) })
    })
  }
})
