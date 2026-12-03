import fs from "node:fs"
import path from "node:path"

import { expect, test } from "@playwright/test"

/*
 * IDV-06 ciclo 2: CLS = 0 nas telas de leitura, na primeira visita (dica
 * "Comece pelo Mundo" visível) e na volta (dica escondida antes da pintura).
 * Rodar contra build de produção: E2E_BASE_URL=http://localhost:<porta>.
 */

const PASTA = path.resolve(__dirname, "../../../../ux/evidencias/IDV-06")

function gravar(nome: string, dados: unknown) {
  fs.mkdirSync(PASTA, { recursive: true })
  fs.writeFileSync(path.join(PASTA, nome), JSON.stringify(dados, null, 2) + "\n")
}

const CENARIOS = {
  "primeira-visita": null,
  volta: { "koru:mundo:visto": "1" },
  // ciclo 3: quem já baixou a Newsreader pinta com ela desde o início (face "optional").
  "fonte-em-cache": { "koru:mundo:visto": "1", "koru:fonte-leitura": "1" },
} as const

for (const [cenario, armazenamento] of Object.entries(CENARIOS)) {
  test.describe(`IDV-06 CLS leitura (${cenario})`, () => {
    for (const url of ["/livro/01", "/contos/amara", "/mundo"]) {
      test(`CLS = 0 em ${url}`, async ({ page }, info) => {
        await page.addInitScript((dados) => {
          if (dados) for (const [k, v] of Object.entries(dados)) window.localStorage.setItem(k, v)
          const w = window as unknown as { __cls: number; __fontes: string[] }
          w.__cls = 0
          w.__fontes = []
          new PerformanceObserver((l) => {
            for (const e of l.getEntries() as (PerformanceEntry & {
              value: number
              hadRecentInput: boolean
              sources?: { node?: Node }[]
            })[]) {
              if (e.hadRecentInput) continue
              w.__cls += e.value
              for (const s of e.sources ?? []) {
                const n = s.node as Element | undefined
                w.__fontes.push(n?.getAttribute?.("data-slot") ?? n?.nodeName ?? "?")
              }
            }
          }).observe({ type: "layout-shift", buffered: true })
        }, armazenamento)
        expect((await page.goto(url, { waitUntil: "load" }))?.ok()).toBe(true)
        await page.waitForLoadState("networkidle").catch(() => {})
        await page.evaluate(() => new Promise((r) => setTimeout(r, 3500)))
        const m = await page.evaluate(() => {
          const w = window as unknown as { __cls: number; __fontes: string[] }
          const dica = document.querySelector<HTMLElement>('[data-slot="dica-mundo"]')
          return { cls: w.__cls, fontes: w.__fontes, dicaVisivel: !!dica && dica.offsetHeight > 0 }
        })
        gravar(`ciclo3-${info.project.name}-${cenario}${url.replace(/\//g, "_")}.json`, {
          url,
          cenario,
          base: info.project.use.baseURL,
          ...m,
        })
        expect(m.cls).toBe(0)
        if (url !== "/mundo") expect(m.dicaVisivel).toBe(cenario === "primeira-visita")
      })
    }
  })
}
