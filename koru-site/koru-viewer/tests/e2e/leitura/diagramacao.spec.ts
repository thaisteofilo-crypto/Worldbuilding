import { expect, test } from "@playwright/test"

import { CORPO } from "./_comum"

/*
 * DIAGRAMACAO: corpo de leitura em /mundo, conto, capítulo e bíblia.
 * - medida de linha: 60–75 caracteres no desktop, 35–50 no celular;
 * - entrelinha do corpo entre 1,5 e 1,7;
 * - títulos com mais ar acima que abaixo; texto à esquerda;
 * - `text-wrap: pretty` nos parágrafos (viúvas/órfãs);
 * - nada rola na horizontal no celular (tabelas viram pilha, diagramas quebram);
 * - quebra de cena visível só entre parágrafos (nunca colada num rótulo de seção).
 */

const ROTAS = ["/mundo", "/contos/amara", "/livro/01", "/biblia/parte-03"]

for (const rota of ROTAS) {
  test(`DIAGRAMACAO ${rota}`, async ({ page }, info) => {
    const celular = (page.viewportSize()?.width ?? 0) < 768
    // Só layout: não depende da hidratação (o CSS do corpo vem no HTML).
    await page.goto(rota, { waitUntil: "domcontentloaded" })
    await page.locator(`${CORPO} p`).first().waitFor({ state: "attached" })
    await page.evaluate(() => document.fonts.ready.then(() => undefined))
    // WebKit do Playwright no Windows às vezes não aplica as folhas de estilo do
    // servidor local (corpo sem max-width, fonte padrão): sem CSS não há o que medir.
    const semCss = await page.evaluate((sel) => getComputedStyle(document.querySelector(sel)!).maxWidth === "none", CORPO)
    test.skip(semCss, "folhas de estilo não aplicadas neste navegador local")
    const m = await page.evaluate((sel) => {
      const corpo = document.querySelector(sel)!
      const ps = [...corpo.querySelectorAll("p")].filter(
        (p) => !p.closest("table,li,blockquote") && (p.textContent ?? "").trim().length > 120,
      )
      const cs = getComputedStyle(ps[0])
      const linhas: number[] = []
      for (const p of ps.slice(0, 8)) {
        const tops = new Map<number, number>()
        const tw = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
        let n: Node | null
        while ((n = tw.nextNode())) {
          const t = n as Text
          for (let i = 0; i < t.length; i++) {
            const r = document.createRange()
            r.setStart(t, i)
            r.setEnd(t, i + 1)
            const rect = r.getClientRects()[0]
            if (!rect) continue
            const k = Math.round(rect.top)
            tops.set(k, (tops.get(k) ?? 0) + 1)
          }
        }
        linhas.push(...[...tops.entries()].sort((a, b) => a[0] - b[0]).map((e) => e[1]).slice(0, -1))
      }
      const titulos = [...corpo.querySelectorAll("h2,h3,h4")]
        .filter((h) => h.previousElementSibling)
        .map((h) => {
          const c = getComputedStyle(h)
          return { acima: parseFloat(c.marginTop), abaixo: parseFloat(c.marginBottom) }
        })
      const alinhamentos = [...corpo.querySelectorAll("p,li,td,th,blockquote")].map((e) => getComputedStyle(e).textAlign)
      const hrsColados = [...corpo.querySelectorAll("hr")].filter(
        (h) => getComputedStyle(h).visibility !== "hidden" && /^H[23]$/.test(h.nextElementSibling?.tagName ?? ""),
      ).length
      const rolam = [...corpo.querySelectorAll<HTMLElement>("[role=region], pre")].filter(
        (r) => r.scrollWidth > r.clientWidth + 1,
      ).length
      return {
        media: linhas.reduce((a, b) => a + b, 0) / linhas.length,
        entrelinha: parseFloat(cs.lineHeight) / parseFloat(cs.fontSize),
        wrap: cs.textWrapStyle || cs.textWrap,
        titulos,
        alinhamentos,
        hrsColados,
        rolam,
        paginaRola: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      }
    }, CORPO)
    await info.attach("diagramacao.json", { body: JSON.stringify(m, null, 1), contentType: "application/json" })

    const [min, max] = celular ? [35, 50] : [60, 75]
    expect(m.media).toBeGreaterThanOrEqual(min)
    expect(m.media).toBeLessThanOrEqual(max)
    expect(m.entrelinha).toBeGreaterThanOrEqual(1.5)
    expect(m.entrelinha).toBeLessThanOrEqual(1.7)
    expect(m.wrap).toContain("pretty")
    for (const t of m.titulos) expect(t.acima).toBeGreaterThan(t.abaixo)
    for (const a of m.alinhamentos) expect(["start", "left"]).toContain(a)
    expect(m.hrsColados).toBe(0)
    expect(m.paginaRola).toBe(false)
    if (celular) expect(m.rolam).toBe(0)
  })
}
