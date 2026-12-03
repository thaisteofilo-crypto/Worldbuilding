import fs from "node:fs"
import path from "node:path"

import { expect, test, type Locator, type Page } from "@playwright/test"

/*
 * IDV-08 entre o leitor e o admin: header (marca, item de menu e a barra),
 * botão primário, botão secundário e campo de texto são o MESMO componente
 * nas duas pontas. O recorte do leitor vira a referência do snapshot e o do
 * admin é comparado contra ela com toHaveScreenshot (< 0,1% de pixels).
 *
 * Os rótulos mudam por tela ("Entrar" × "Criar rascunho"), então antes do
 * recorte cada elemento recebe o mesmo texto de amostra e a mesma largura
 * (só conteúdo; classes e estilos do componente ficam intactos), e o topo e
 * a esquerda são alinhados ao pixel inteiro, como no IDV-08 do rodapé.
 *
 * Roda offline (KORU_OFFLINE=1): o admin abre sem sessão, então não precisa
 * do Supabase. Rodar:
 *   E2E_BASE_URL=http://localhost:3200 npx playwright test idv08-admin-leitor --project=chromium-390 --project=chromium-1440 --workers=1
 * Evidência: ../ux/evidencias/IDV-08/ciclo4-admin-leitor-<projeto>.json
 */

const EVID = path.resolve(process.cwd(), "../ux/evidencias/IDV-08")
const OPCOES = { maxDiffPixelRatio: 0.001, animations: "disabled" as const }

async function preparar(page: Page, rota: string) {
  expect((await page.goto(rota, { timeout: 150_000 }))?.ok()).toBe(true)
  await page.addStyleTag({ content: "nextjs-portal{display:none!important} *{transition:none!important;caret-color:transparent!important}" })
  await page.evaluate(() => document.fonts.ready)
  await page.mouse.move(0, 0)
  // Depois da hidratação: o React não desfaz a amostra.
  await page.waitForLoadState("networkidle").catch(() => undefined)
  await page.waitForTimeout(800)
}

/** Mesmo texto e largura nas duas pontas, alinhado ao pixel inteiro. */
async function amostra(alvo: Locator, o: { texto?: string; largura?: number; campo?: boolean }) {
  await alvo.scrollIntoViewIfNeeded()
  await alvo.evaluate((el, o) => {
    const h = el as HTMLElement
    if (o.campo) {
      const i = h as HTMLInputElement
      i.value = ""
      i.placeholder = ""
      i.blur()
    } else if (o.texto != null) {
      const rotulo = h.querySelector(":scope > span") as HTMLElement | null
      if (rotulo && !rotulo.classList.contains("sr-only")) rotulo.textContent = o.texto
      else h.textContent = o.texto
    }
    if (o.largura) h.style.width = `${o.largura}px`
    // Os cantos arredondados deixam ver o que está atrás (papel no leitor,
    // barra de publicar no admin): mesmo fundo atrás nas duas pontas.
    if (h.parentElement) h.parentElement.style.backgroundColor = "var(--color-paper)"
    const r = h.getBoundingClientRect()
    const fx = r.left % 1
    const fy = r.top % 1
    // Deslocamento de layout (não transform): o recorte cai no pixel inteiro
    // mesmo dentro de barras fixas compostas em camada própria.
    if (fx || fy) {
      if (getComputedStyle(h).position === "static") h.style.position = "relative"
      h.style.left = `${-fx}px`
      h.style.top = `${-fy}px`
    }
  }, o)
}

/** Recorte no pixel inteiro (no celular, dpr 3, a caixa do elemento cai em fração de pixel). */
async function recorte(alvo: Locator) {
  const r = (await alvo.boundingBox())!
  return { x: Math.round(r.x), y: Math.round(r.y), width: Math.round(r.width), height: Math.round(r.height) }
}

interface Par {
  nome: string
  leitor: { rota: string; alvo: (p: Page) => Locator }
  admin: { rota: string; alvo: (p: Page) => Locator }
  o: { texto?: string; largura?: number; campo?: boolean }
  /** Só onde o componente aparece nas duas pontas (o leitor guarda as portas no menu no celular). */
  soDesktop?: boolean
}

const PARES: Par[] = [
  {
    nome: "marca",
    leitor: { rota: "/", alvo: (p) => p.locator("header [data-slot=marca]").first() },
    admin: { rota: "/admin", alvo: (p) => p.locator("header [data-slot=marca]").first() },
    o: {},
  },
  {
    nome: "item-menu",
    leitor: { rota: "/", alvo: (p) => p.locator("header nav a:not([aria-current])").first() },
    admin: { rota: "/admin/arquivo", alvo: (p) => p.locator("nav[aria-label=Admin] a[href='/admin/leitoras']") },
    o: { texto: "Amostra" },
    soDesktop: true,
  },
  {
    nome: "botao-primario",
    leitor: { rota: "/entrar", alvo: (p) => p.locator("form button[type=submit]").first() },
    admin: { rota: "/admin/texto/novo", alvo: (p) => p.locator("main form button[type=submit]").first() },
    o: { texto: "Amostra", largura: 200 },
  },
  {
    nome: "botao-secundario",
    leitor: { rota: "/entrar", alvo: (p) => p.locator("main a[href^='/api/auth/google']").first() },
    // Mesmo tamanho (padrao, 48px) nas duas pontas: o botão Publicar/Opções do cabeçalho do documento.
    admin: { rota: "/admin/texto/livro/01", alvo: (p) => p.locator("[data-slot=barra-publicar] button").first() },
    o: { texto: "Amostra", largura: 200 },
  },
  {
    nome: "campo",
    leitor: { rota: "/entrar", alvo: (p) => p.locator("input#email") },
    admin: { rota: "/admin/texto/novo", alvo: (p) => p.locator("input#novo-titulo") },
    o: { campo: true, largura: 300 },
  },
]

test.describe("IDV-08 · leitor × admin: mesmo componente, mesmo pixel", () => {
  test.skip(({ browserName }) => browserName !== "chromium", "referência só no chromium")

  test("header, botões e campo do admin iguais aos do leitor", async ({ page }, info) => {
    test.setTimeout(300_000)
    const desktop = (page.viewportSize()?.width ?? 0) >= 768
    const resultado: Record<string, unknown>[] = []
    // As fontes usam display "optional": na 1ª visita de um contexto novo a
    // página pode ficar no fallback. Aquece todas as rotas antes de recortar,
    // para leitor e admin pintarem com a fonte da marca.
    for (const rota of new Set(PARES.flatMap((p) => [p.leitor.rota, p.admin.rota]))) {
      await preparar(page, rota)
      await page.waitForTimeout(500)
    }
    for (const par of PARES) {
      if (par.soDesktop && !desktop) continue
      const arquivo = `idv08-${par.nome}.png`
      await preparar(page, par.leitor.rota)
      const doLeitor = par.leitor.alvo(page)
      await expect(doLeitor).toBeVisible()
      await amostra(doLeitor, par.o)
      const ref = info.snapshotPath(arquivo, { kind: "screenshot" })
      fs.mkdirSync(path.dirname(ref), { recursive: true })
      // O leitor é a fonte: a referência é regravada a cada execução.
      fs.writeFileSync(ref, await page.screenshot({ animations: "disabled", scale: "css", clip: await recorte(doLeitor) }))

      await preparar(page, par.admin.rota)
      const doAdmin = par.admin.alvo(page)
      await expect(doAdmin).toBeVisible()
      await amostra(doAdmin, par.o)
      await expect(page, `${par.nome}: admin × leitor`).toHaveScreenshot(arquivo, { ...OPCOES, clip: await recorte(doAdmin) })
      resultado.push({ componente: par.nome, leitor: par.leitor.rota, admin: par.admin.rota, limite: "< 0,1% de pixels", igual: true })
    }

    // A barra do header: mesma altura, fio e fundo nas duas pontas.
    const barra = async (rota: string) => {
      await preparar(page, rota)
      return page.locator("header").first().evaluate((h) => {
        const s = getComputedStyle(h)
        return { altura: h.getBoundingClientRect().height, fio: `${s.borderBottomWidth} ${s.borderBottomStyle} ${s.borderBottomColor}`, fundo: s.backgroundColor, posicao: s.position }
      })
    }
    const barraLeitor = await barra("/")
    const barraAdmin = await barra("/admin")
    expect(barraAdmin).toEqual(barraLeitor)
    resultado.push({ componente: "barra-do-header", leitor: barraLeitor, admin: barraAdmin, igual: true })

    fs.mkdirSync(EVID, { recursive: true })
    fs.writeFileSync(
      path.join(EVID, `ciclo4-admin-leitor-${info.project.name}.json`),
      JSON.stringify({ quando: new Date().toISOString(), base: info.project.use.baseURL, resultado }, null, 2) + "\n"
    )
  })
})
