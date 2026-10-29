import fs from "node:fs"
import path from "node:path"
import { test, expect } from "@playwright/test"

/*
 * MUN-02 · verificação das 9 fichas sobre o código atual.
 * Para cada ficha: blocos visíveis na primeira dobra, details[open], termos
 * proibidos no HTML renderizado da ficha, <img> (Oruku = 0), rótulos sem
 * acento e o botão "Ler o conto de [nome]". Grava o JSON datado em
 * ../ux/evidencias/MUN-02/verificacao-fichas-<data>-<projeto>.json.
 *
 * Uso: E2E_BASE_URL=http://localhost:3200 npx playwright test tests/e2e/mundo/mun02-fichas.spec.ts
 */

const FICHAS = ["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"] as const
const PROIBIDOS = /(^|[^\p{L}])(m[ãa]os?|palmas?|antebra[çc]os?)(?![\p{L}])/iu
const SEM_ACENTO = /\b(Especie|Conexoes)\b/
const RAIZ = process.cwd()
const SAIDA = path.join(RAIZ, "..", "ux", "evidencias", "MUN-02")

/** Arquivos de código da ficha, para o equivalente ao `rg "Especie|Conexoes"`. */
function arquivosDaFicha(): string[] {
  const dirs = ["app/(viewer)/personagens", "components/lore"]
  const out: string[] = []
  const andar = (d: string) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name)
      if (e.isDirectory()) andar(p)
      else if (/\.(tsx?|mdx?)$/.test(e.name)) out.push(p)
    }
  }
  for (const d of dirs) if (fs.existsSync(path.join(RAIZ, d))) andar(path.join(RAIZ, d))
  return out
}

test("MUN-02 · as 9 fichas: dobra ≤ 4 blocos, details fechados, 0 proibidos, Oruku sem imagem", async ({
  page,
}, info) => {
  test.setTimeout(180_000)
  const mobile = (page.viewportSize()?.width ?? 0) < 768
  const resultado: Record<string, unknown> = {}

  for (const slug of FICHAS) {
    const resp = await page.goto(`/personagens/${slug}`)
    expect(resp?.status(), slug).toBe(200)
    const ficha = page.locator("[data-slot=ficha]")
    await expect(ficha.getByRole("heading", { level: 1 })).toBeVisible()

    const m = await ficha.evaluate((f) => {
      const alturaTela = innerHeight
      const SEL = "[data-slot=ficha-capa], h1, p, a, details, img, figure"
      const blocos = [...f.querySelectorAll<HTMLElement>(SEL)].filter((el) => {
        const r = el.getBoundingClientRect()
        if (r.height === 0 || r.top >= alturaTela) return false
        // Conta só o bloco mais externo (um <p> dentro da capa não é bloco novo).
        return !el.parentElement?.closest(SEL)
      })
      const nome = f.querySelector("h1")?.textContent?.trim() ?? ""
      const botao = [...f.querySelectorAll("a")].some((a) => a.textContent?.trim() === `Ler o conto de ${nome}`)
      const primeiroDetails = f.querySelector("details")?.getBoundingClientRect().top ?? null
      return {
        nome,
        blocos_primeira_dobra: blocos.length,
        blocos: blocos.map((b) => b.getAttribute("data-slot") || b.tagName.toLowerCase()),
        details_total: f.querySelectorAll("details").length,
        details_abertos: f.querySelectorAll("details[open]").length,
        imgs: f.querySelectorAll("img").length,
        botao_ler_conto: botao,
        topo_primeiro_details: primeiroDetails === null ? null : Math.round(primeiroDetails),
        altura_tela: alturaTela,
        html: f.outerHTML,
        texto: (f as HTMLElement).innerText,
      }
    })

    const proibidos = (m.html.match(new RegExp(PROIBIDOS.source, "giu")) ?? []).length
    const rotuloSemAcento = SEM_ACENTO.test(m.texto)
    resultado[slug] = {
      nome: m.nome,
      blocos_primeira_dobra: m.blocos_primeira_dobra,
      blocos: m.blocos,
      details_total: m.details_total,
      details_abertos: m.details_abertos,
      proibidos,
      imgs: m.imgs,
      rotulo_sem_acento: rotuloSemAcento,
      botao_ler_conto: m.botao_ler_conto,
      topo_primeiro_details: m.topo_primeiro_details,
    }

    expect(m.details_abertos, slug).toBe(0)
    expect(proibidos, slug).toBe(0)
    expect(rotuloSemAcento, slug).toBe(false)
    expect(m.botao_ler_conto, slug).toBe(true)
    if (slug === "oruku") expect(m.imgs, slug).toBe(0)
    if (mobile) {
      expect(m.blocos_primeira_dobra, slug).toBeLessThanOrEqual(4)
      if (m.topo_primeiro_details !== null) expect(m.topo_primeiro_details, slug).toBeGreaterThanOrEqual(m.altura_tela)
    }
  }

  // Equivalente ao `rg "Especie|Conexoes"` no código da ficha.
  const semAcentoNoCodigo = arquivosDaFicha().filter((f) => SEM_ACENTO.test(fs.readFileSync(f, "utf8")))
  expect(semAcentoNoCodigo).toEqual([])

  // Data local da autora (o toISOString daria o dia seguinte depois das 21h).
  const data = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" })
  fs.mkdirSync(SAIDA, { recursive: true })
  fs.writeFileSync(
    path.join(SAIDA, `verificacao-fichas-${data}-${info.project.name}.json`),
    JSON.stringify(
      {
        data,
        commit_base: process.env.MUN02_COMMIT ?? null,
        base_url: info.project.use.baseURL,
        projeto: info.project.name,
        viewport: page.viewportSize(),
        regex_proibidos: PROIBIDOS.source + " (flags iu) sobre o outerHTML de [data-slot=ficha]",
        regex_rotulos: SEM_ACENTO.source + " no texto da ficha e em app/(viewer)/personagens/** e components/lore/**",
        arquivos_codigo_com_rotulo_sem_acento: semAcentoNoCodigo,
        resultado,
      },
      null,
      2
    ) + "\n"
  )
})
