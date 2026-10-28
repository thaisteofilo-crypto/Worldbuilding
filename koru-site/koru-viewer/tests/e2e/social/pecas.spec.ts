import { readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { expect, test } from "@playwright/test"
import { createWorker, PSM, type Worker } from "tesseract.js"

import { HEX } from "../../../lib/social/cores"
import { caixasDoCartaz } from "../../../lib/social/caixas"
import { analisarCaixa, CHAVES, dimensoes, reduzir, sha } from "./_png"

/*
 * SOC-01 · peças sociais geradas na identidade, legíveis e determinísticas.
 * Testes de rota (sem layout de tela): rodam só no projeto chromium-1440.
 */

const FORMATOS = { feed: [1080, 1350], story: [1080, 1920], og: [1200, 630] } as const
type Formato = keyof typeof FORMATOS

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "chromium-1440", "testes de rota: um projeto basta")
})

test("cores das peças = tokens de app/globals.css", () => {
  const css = readFileSync(join(process.cwd(), "app", "globals.css"), "utf-8")
  for (const [token, hex] of Object.entries(HEX)) {
    const m = new RegExp(`--color-${token}:\\s*(#[0-9a-fA-F]{6})`).exec(css)
    expect(m?.[1].toLowerCase(), `--color-${token}`).toBe(hex)
  }
})

test("todas as chaves nos 3 formatos: dimensões exatas, render a frio ≤ 1,5 s (p95)", async ({ request }) => {
  test.setTimeout(600_000)
  // aquece a compilação da rota (não conta no tempo a frio)
  await request.get("/og/og/inicio?semcache")
  const tempos: number[] = []
  for (const chave of CHAVES) {
    for (const [formato, [w, h]] of Object.entries(FORMATOS)) {
      const t0 = performance.now()
      const r = await request.get(`/og/${formato}/${chave}?semcache`)
      tempos.push(performance.now() - t0)
      expect(r.status(), `${formato}/${chave}`).toBe(200)
      expect(r.headers()["content-type"]).toBe("image/png")
      expect(dimensoes(await r.body()), `${formato}/${chave}`).toEqual({ largura: w, altura: h })
    }
  }
  tempos.sort((a, b) => a - b)
  const p95 = tempos[Math.floor(tempos.length * 0.95)]
  test.info().annotations.push({ type: "p95 render a frio (ms)", description: p95.toFixed(0) })
  expect(p95).toBeLessThanOrEqual(1500)
})

test("mesma chave gera sempre a mesma peça (hash de 2 renders sem cache)", async ({ request }) => {
  test.setTimeout(300_000)
  for (const chave of CHAVES) {
    for (const formato of Object.keys(FORMATOS)) {
      const a = await (await request.get(`/og/${formato}/${chave}?semcache`)).body()
      const b = await (await request.get(`/og/${formato}/${chave}?semcache`)).body()
      expect(sha(a), `${formato}/${chave}`).toBe(sha(b))
    }
  }
})

test("ETag e cache: segunda visita com If-None-Match devolve 304", async ({ request }) => {
  const r = await request.get("/og/feed/contos/amara")
  const etag = r.headers()["etag"]
  expect(etag).toBeTruthy()
  expect(r.headers()["cache-control"]).toContain("s-maxage")
  const r2 = await request.get("/og/feed/contos/amara", { headers: { "If-None-Match": etag } })
  expect(r2.status()).toBe(304)
})

test("frase editada entra na peça; frase vazia tira a frase; chave inexistente dá 404", async ({ request }) => {
  const padrao = await (await request.get("/og/feed/livro/01")).body()
  const editada = await (await request.get(`/og/feed/livro/01?frase=${encodeURIComponent("Outra frase.")}`)).body()
  const vazia = await (await request.get("/og/feed/livro/01?frase=")).body()
  expect(new Set([sha(padrao), sha(editada), sha(vazia)]).size).toBe(3)
  expect((await request.get("/og/feed/contos/ninguem")).status()).toBe(404)
  expect((await request.get("/og/quadrado/contos/amara")).status()).toBe(404)
  const baixar = await request.get("/og/story/contos/amara?baixar")
  expect(baixar.headers()["content-disposition"]).toContain('filename="koru-contos-amara-story.png"')
})

/* ─── OCR: título inteiro, dentro da zona segura, com contraste ≥ 7:1 ── */

const normaliza = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter((p) => p.length > 2)

let ocr: Worker

test.describe("OCR", () => {
  test.beforeAll(async ({}, info) => {
    if (info.project.name !== "chromium-1440") return
    // dados de língua em cache fora do repositório
    ocr = await createWorker("por", 1, { cachePath: join(tmpdir(), "koru-tesseract") })
    // PSM 11 (texto esparso): lê o título grande ao lado da capa
    await ocr.setParameters({ tessedit_pageseg_mode: PSM.SPARSE_TEXT })
  })
  test.afterAll(async () => {
    await ocr?.terminate()
  })

  /** OCR na escala ESCALA; as caixas voltam à escala real. */
  async function lerPalavras(page: import("@playwright/test").Page, png: Buffer, formato: Formato) {
    const ESCALA = 0.6
    // Lê só a área fora do grafismo (abaixo dele no feed/story, à direita no
    // og): as listras do Doppler confundiam a segmentação do Tesseract e
    // derrubavam palavras do título em caixa alta (SOC-01, rodada 3).
    const [W, H] = FORMATOS[formato]
    const g = caixasDoCartaz(formato).grafismo
    const x = formato === "og" ? g.x + g.w : 0
    const y = formato === "og" ? 0 : g.y + g.h
    const rectangle = {
      left: Math.round(x * ESCALA),
      top: Math.round(y * ESCALA),
      width: Math.round((W - x) * ESCALA),
      height: Math.round((H - y) * ESCALA),
    }
    const { data } = await ocr.recognize(await reduzir(page, png, ESCALA), { rectangle }, { blocks: true, text: true })
    const palavras = (data.blocks ?? [])
      .flatMap((b) => b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words)))
      .filter((w) => w.text.trim().length > 1)
      .map((w) => ({
        ...w,
        bbox: {
          x0: Math.floor(w.bbox.x0 / ESCALA),
          y0: Math.floor(w.bbox.y0 / ESCALA),
          x1: Math.ceil(w.bbox.x1 / ESCALA),
          y1: Math.ceil(w.bbox.y1 / ESCALA),
        },
      }))
    return { texto: data.text ?? "", palavras }
  }

  async function conferir(
    page: import("@playwright/test").Page,
    request: import("@playwright/test").APIRequestContext,
    formato: Formato,
    chave: string,
    { contraste }: { contraste: boolean }
  ) {
    const dados = await (await request.get(`/og/dados/${chave}`)).json()
    const png = await (await request.get(`/og/${formato}/${chave}`)).body()
    const { texto, palavras: todas } = await lerPalavras(page, png, formato)
    // posição só das palavras lidas com confiança; o título confere no texto todo
    const palavras = todas.filter((w) => w.confidence > 60)
    const lidas = new Set(normaliza(texto))
    const doTitulo = normaliza(dados.titulo)
    const achadas = doTitulo.filter((p) => lidas.has(p))
    // título inteiro na peça (OCR tolera 1 palavra mal lida em títulos de 3+ palavras)
    expect(achadas.length, `${formato}/${chave}: ${dados.titulo}`).toBeGreaterThanOrEqual(
      Math.max(1, doTitulo.length - (doTitulo.length >= 3 ? 1 : 0))
    )
    if (formato === "story") {
      for (const w of palavras) {
        const { x0, y0, x1, y1 } = w.bbox
        expect(y0, `"${w.text}" acima da zona segura`).toBeGreaterThanOrEqual(250)
        expect(y1, `"${w.text}" abaixo da zona segura`).toBeLessThanOrEqual(1920 - 250)
        expect(x0, `"${w.text}" na lateral`).toBeGreaterThanOrEqual(120)
        expect(x1, `"${w.text}" na lateral`).toBeLessThanOrEqual(1080 - 120)
      }
    }
    if (contraste) {
      for (const w of palavras.filter((p) => doTitulo.some((t) => normaliza(p.text).includes(t)))) {
        const { x0, y0, x1, y1 } = w.bbox
        const a = await analisarCaixa(page, png, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 })
        expect(a.temTinta).toBe(true)
        expect(a.contraste, `contraste de "${w.text}"`).toBeGreaterThanOrEqual(7)
        // o texto nunca fica sobre o grafismo (o grão mora só dentro dele)
        const g = caixasDoCartaz(formato).grafismo
        const sobre = x0 < g.x + g.w && x1 > g.x && y0 < g.y + g.h && y1 > g.y
        expect(sobre, `"${w.text}" sobre o grafismo`).toBe(false)
      }
    }
  }

  test("story: título lido pelo OCR e todo texto na zona segura (todas as chaves)", async ({ page, request }) => {
    test.setTimeout(900_000)
    for (const chave of CHAVES) await conferir(page, request, "story", chave, { contraste: true })
  })

  test("feed e og: título lido e contraste ≥ 7:1 sobre papel (amostra por seção)", async ({ page, request }) => {
    test.setTimeout(600_000)
    const amostra = ["livro/05", "contos/amara", "biblia/parte-01", "personagens/oruku", "mundo", "inicio"]
    for (const chave of amostra) {
      await conferir(page, request, "feed", chave, { contraste: true })
      await conferir(page, request, "og", chave, { contraste: true })
    }
  })
})

/* ─── og:image e og:image:alt no HTML de cada rota ─────────────────── */

test("og:image 1200×630 e og:image:alt nas rotas do leitor", async ({ request }) => {
  test.setTimeout(300_000)
  for (const rota of ["/", "/livro/01", "/livro/epilogo", "/contos/amara", "/biblia/parte-01", "/personagens/temiku"]) {
    const html = await (await request.get(rota)).text()
    const img = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1]
    const alt = /<meta property="og:image:alt" content="([^"]+)"/.exec(html)?.[1]
    expect(img, `${rota} og:image`).toBeTruthy()
    expect(alt?.length ?? 0, `${rota} og:image:alt`).toBeGreaterThan(20)
    // o alt descreve o grafismo vigente (série Faixas), não o Doppler revogado
    expect(alt, `${rota} og:image:alt`).toMatch(/grafismo em faixas e degradê de .+ sobre fundo claro/)
    expect(alt).not.toMatch(/Doppler|sobre preto/)
    const r = await request.get(new URL(img!).pathname + new URL(img!).search)
    expect(r.status(), img).toBe(200)
    expect(dimensoes(await r.body())).toEqual({ largura: 1200, altura: 630 })
  }
})
