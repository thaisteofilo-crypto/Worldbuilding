import { mkdirSync, writeFileSync } from "node:fs"

import { expect, test } from "@playwright/test"

import { CORES_OBRA, CORES_PERSONAGEM } from "@/lib/characters"
import { contraste, FUNDO, paradasDe } from "@/lib/grafismo/doppler"
import { CHAVES_GRAFISMO, coresDe, PARES_MARCA } from "@/lib/grafismo/mapa"

/*
 * Emenda da autora de 2026-10-28 em 07-identidade-doppler.md (IDV-05, IDV-09,
 * SOC-01): estrutura Doppler, degradê linear com o MESMO par A/B das capas
 * anteriores, fundo claro, grão por cima, e o grafismo cobrindo toda a área
 * destinada (card, abertura, player, templates).
 */

const EVID = "../ux/evidencias/GRAF-c1"
mkdirSync(EVID, { recursive: true })
const tok = (v: string) => v.replace(/^var\(--color-([a-z0-9-]+)\)$/, "$1")
const parAntigo = (chave: string): string[] => {
  const [secao, slug = ""] = chave.split("/")
  if ((secao === "contos" || secao === "personagens") && slug in CORES_PERSONAGEM)
    return CORES_PERSONAGEM[slug as keyof typeof CORES_PERSONAGEM].capa.map(tok)
  if (secao === "livro") return (slug === "epilogo" ? CORES_OBRA.epilogo : CORES_OBRA.livro).map(tok)
  if (secao === "biblia") return CORES_OBRA.biblia.map(tok)
  return CORES_OBRA.mundo.map(tok)
}
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

test.describe("grafismo · emenda 2026-10-28", () => {
  test.setTimeout(300_000)
  test("cada obra usa o par A/B da capa anterior; nenhum par novo", () => {
    for (const chave of CHAVES_GRAFISMO) expect(coresDe(chave), chave).toEqual(parAntigo(chave))
    const existentes = new Set([...Object.values(CORES_PERSONAGEM).map((c) => c.capa), ...Object.values(CORES_OBRA)].map((p) => p.map(tok).join(">")))
    for (const p of PARES_MARCA) expect(existentes.has(p.join(">")), p.join(">")).toBe(true)
  })

  test("SVG: fundo claro, degradê linear A→B, grão, sem preto de fundo", async ({ request }) => {
    expect(lum(FUNDO)).toBeGreaterThan(0.8)
    for (const chave of CHAVES_GRAFISMO) {
      const svg = await (await request.get(`/grafismo/${chave}.m0.svg`)).text()
      expect(svg, chave).toContain(`<rect width=`)
      expect(svg).toMatch(new RegExp(`fill="${FUNDO}"`, "i"))
      expect(svg).not.toMatch(/fill="#000(000)?"/i)
      const [a, b] = paradasDe(coresDe(chave))
      expect(svg).toContain(`<linearGradient`)
      expect(svg).toContain(`stop-color="${a}"`)
      expect(svg).toContain(`stop-color="${b}"`)
      expect(svg).toContain("feTurbulence")
      expect(contraste(a, FUNDO), chave).toBeGreaterThan(1.2)
    }
  })

  for (const largura of [390, 1440]) {
    test(`ocupa toda a área destinada · ${largura}`, async ({ browser }) => {
      const page = await browser.newPage({ viewport: { width: largura, height: 900 } })
      for (const rota of ["/", "/mundo", "/livro/01", "/contos/amara"]) {
        await page.goto(rota, { waitUntil: "load" })
        await page.evaluate(async () => {
          for (const i of document.querySelectorAll<HTMLImageElement>("[data-slot=grafismo] img")) {
            i.loading = "eager"
            await i.decode().catch(() => {})
          }
        })
        const folgas = await page.evaluate(() =>
          [...document.querySelectorAll("[data-slot=grafismo]")].map((g) => {
            const a = g.parentElement!.getBoundingClientRect()
            const i = g.querySelector("img")!.getBoundingClientRect()
            return Math.max(Math.abs(i.left - a.left), Math.abs(i.right - a.right), Math.abs(i.top - a.top), Math.abs(i.bottom - a.bottom))
          })
        )
        expect(folgas.length, rota).toBeGreaterThan(0)
        for (const f of folgas) expect(f, rota).toBeLessThanOrEqual(1)
        await page.screenshot({ path: `${EVID}/${largura}${rota.replace(/\//g, "_")}.png` })
      }
      await page.close()
    })
  }

  test("templates sociais e capa do player: PNG gerado", async ({ request }) => {
    for (const url of ["/og/og/contos/amara", "/og/feed/livro/01", "/og/story/biblia/parte-02"]) {
      const r = await request.get(`${url}?semcache`)
      expect(r.status(), url).toBe(200)
      expect(r.headers()["content-type"]).toContain("image/png")
      writeFileSync(`${EVID}/${url.slice(4).replace(/\//g, "_")}.png`, await r.body())
    }
  })
})
