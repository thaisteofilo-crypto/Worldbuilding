import { mkdirSync, writeFileSync } from "node:fs"

import { expect, test } from "@playwright/test"

import { CORES_OBRA, CORES_PERSONAGEM } from "@/lib/characters"
import { contraste, FUNDO, paradasDe } from "@/lib/grafismo/base"
import { ESTILOS, gerarGrafismo } from "@/lib/grafismo/faixas"
import { CHAVES_GRAFISMO, coresDe, PARES_MARCA } from "@/lib/grafismo/mapa"
import { HEX } from "@/lib/social/cores"

/*
 * Grafismo vigente: série "Faixas" (decisão da autora em 2026-10-28, topo de
 * ux/07-identidade-doppler.md), que substituiu a estrutura Doppler. Regras
 * conferidas aqui (IDV-05): só o par A→B da obra (mais o papel), fundo claro,
 * grão feTurbulence cobrindo 100% da área, degradês lineares ou radiais,
 * nunca fundo preto, hash único por chave, SVG ≤ 60 KB, e o grafismo
 * ocupando toda a área destinada (card, abertura, player, templates).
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

const medidas = (svg: string) => {
  const [, W, H] = /viewBox="0 0 (\d+) (\d+)"/.exec(svg)!
  return { W, H }
}
const coresDoSvg = (svg: string) =>
  new Set([...svg.matchAll(/(?:fill|stop-color)="(#[0-9a-f]{6})"/gi)].map((m) => m[1].toLowerCase()))
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
/** Distância RGB (0–255) da cor c ao triângulo A, B, papel: 0 = mistura exata. */
function distanciaAoTriangulo(c: string, a: string, b: string, p: string): number {
  const [C, A, B, P] = [c, a, b, p].map(rgb)
  const u = A.map((v, i) => v - P[i])
  const v = B.map((x, i) => x - P[i])
  const w = C.map((x, i) => x - P[i])
  const melhor = (s: number, t: number) => Math.hypot(...w.map((wi, i) => wi - s * u[i] - t * v[i]))
  // mínimo sobre o triângulo (s, t ≥ 0, s + t ≤ 1) por varredura fina: robusto a pares degenerados
  let min = Infinity
  for (let s = 0; s <= 1.0001; s += 0.01) for (let t = 0; t <= 1.0001 - s; t += 0.01) min = Math.min(min, melhor(s, t))
  return min
}

test.describe("grafismo · emenda 2026-10-28", () => {
  test.setTimeout(300_000)
  test("cada obra usa o par A/B da capa anterior; nenhum par novo", () => {
    for (const chave of CHAVES_GRAFISMO) expect(coresDe(chave), chave).toEqual(parAntigo(chave))
    const existentes = new Set([...Object.values(CORES_PERSONAGEM).map((c) => c.capa), ...Object.values(CORES_OBRA)].map((p) => p.map(tok).join(">")))
    for (const p of PARES_MARCA) expect(existentes.has(p.join(">")), p.join(">")).toBe(true)
  })

  test("SVG Faixas: fundo claro, só o par A→B + papel, degradê, grão em 100%, sem preto", async ({ request }) => {
    expect(lum(FUNDO)).toBeGreaterThan(0.8)
    const papel = HEX.paper
    for (const chave of CHAVES_GRAFISMO) {
      const svg = await (await request.get(`/grafismo/${chave}.m0.svg`)).text()
      const [a, b] = paradasDe(coresDe(chave))
      const { W, H } = medidas(svg)
      // fundo claro de ponta a ponta, nunca preto
      expect(svg, chave).toContain(`<rect width="${W}" height="${H}" fill="${FUNDO}"/>`)
      expect(svg).not.toMatch(/fill="#000(000)?"/i)
      expect(svg).toContain(`preserveAspectRatio="xMidYMid slice"`)
      // degradê (linear ou radial) e grão cobrindo a área toda
      expect(svg).toMatch(/<(linear|radial)Gradient/)
      expect(svg).toContain("feTurbulence")
      expect(svg, `${chave}: camada de grão sobre 100%`).toMatch(new RegExp(`<rect width="${W}" height="${H}" filter="url\\(#[a-z0-9]+n\\)"`))
      // toda cor do desenho é mistura de A, B e papel (sem par novo)
      for (const cor of coresDoSvg(svg)) {
        if (cor === FUNDO.toLowerCase()) continue
        expect(distanciaAoTriangulo(cor, a, b, papel), `${chave}: ${cor} fora do par ${a}→${b}`).toBeLessThanOrEqual(3)
      }
      expect(contraste(a, FUNDO), chave).toBeGreaterThan(1.2)
    }
  })

  test("variação única por chave (hash), determinística e ≤ 60 KB; os 6 estilos aparecem", () => {
    const hashes = new Map<string, string>()
    const estilos = new Set<string>()
    for (const chave of CHAVES_GRAFISMO) {
      const g = gerarGrafismo({ slug: chave })
      expect(Buffer.byteLength(g.svg, "utf-8"), chave).toBeLessThanOrEqual(60 * 1024)
      expect(hashes.has(g.hash), `${chave} repete ${hashes.get(g.hash)}`).toBe(false)
      hashes.set(g.hash, chave)
      estilos.add(g.estilo)
      // mesma chave, mesmo desenho (sem Math.random), também em outra proporção
      expect(gerarGrafismo({ slug: chave, proporcao: 1.5 }).hash).toBe(gerarGrafismo({ slug: chave, proporcao: 1.5 }).hash)
    }
    expect(hashes.size).toBe(CHAVES_GRAFISMO.length)
    expect([...estilos].sort()).toEqual([...ESTILOS].sort())
    // obra nova (fora do catálogo) também ganha variação própria
    expect(gerarGrafismo({ slug: "contos/obra-nova-teste" }).hash).not.toBe(gerarGrafismo({ slug: "contos/outra-obra-teste" }).hash)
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
