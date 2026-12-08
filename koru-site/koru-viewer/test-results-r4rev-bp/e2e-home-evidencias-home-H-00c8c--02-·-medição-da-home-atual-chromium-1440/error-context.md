# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\home\evidencias-home.spec.ts >> HOME-01 / IDV-04 / HOME-02 · medição da home atual
- Location: tests\e2e\home\evidencias-home.spec.ts:64:5

# Error details

```
TimeoutError: page.waitForFunction: Timeout 90000ms exceeded.
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - link "Pular para o texto" [ref=e2] [cursor=pointer]:
    - /url: "#conteudo"
  - banner [ref=e16]:
    - generic [ref=e17]:
      - button "Menu" [ref=e19]
      - link "Korú · início" [ref=e21] [cursor=pointer]:
        - /url: /
        - text: Korú
        - generic [ref=e22]: · início
      - link "Entrar" [ref=e24] [cursor=pointer]:
        - /url: /entrar
  - main [ref=e26]:
    - generic [ref=e28]:
      - region [ref=e29]:
        - heading "Korú" [level=1] [ref=e33]
        - region [ref=e35]:
          - 'heading "Comece por aqui: a ordem de leitura" [level=2] [ref=e36]'
          - list [ref=e37]:
            - listitem [ref=e38]:
              - generic [ref=e39]:
                - paragraph [ref=e40]:
                  - text: 1 ·
                  - generic [ref=e41]: ":"
                  - text: Comece por aqui
                - heading "Bíblia do Mundo" [level=3] [ref=e42]
                - generic [ref=e43]:
                  - link "Começar pela Bíblia" [ref=e44] [cursor=pointer]:
                    - /url: /mundo
                  - button "Ouvir as regras" [ref=e46]
            - listitem [ref=e53]:
              - paragraph [ref=e54]:
                - text: 2 ·
                - generic [ref=e55]: ":"
                - text: Em seguida
              - heading "Contos" [level=3] [ref=e56]
              - paragraph [ref=e57]: 9 personagens, um conto para cada. Comece por Amara e siga na ordem.
              - link "Ler o primeiro conto" [ref=e58] [cursor=pointer]:
                - /url: /contos/amara
            - listitem [ref=e60]:
              - paragraph [ref=e61]:
                - text: 3 ·
                - generic [ref=e62]: ":"
                - text: Depois dos contos
              - heading "A História de Temiku" [level=3] [ref=e63]
              - paragraph [ref=e64]: Doze capítulos e um epílogo, todos publicados.
              - link "Ler o capítulo 1" [ref=e65] [cursor=pointer]:
                - /url: /livro/01
      - region [ref=e69]:
        - generic [ref=e72]:
          - paragraph [ref=e73]: Personagens
          - generic [ref=e74]:
            - heading "Os seres de Korú" [level=2] [ref=e75]
            - generic [aria-hidden] [ref=e77]:
              - button [disabled] [ref=e78]:
                - generic [ref=e79]: Anteriores
              - button [ref=e80]:
                - generic [ref=e81]: Próximos
          - paragraph [ref=e82]: "Os personagens são as ressonâncias do mundo. Amara, Oruku, Temiku, Beku: cada um carrega uma frequência, uma falha, um eco. Conheça-os antes de entrar nas histórias."
        - list [ref=e83]:
          - listitem [ref=e84]:
            - link "Temiku Contos de origem" [ref=e85] [cursor=pointer]:
              - /url: /personagens/temiku
              - heading "Temiku" [level=3] [ref=e88]
              - paragraph [ref=e91]:
                - generic [ref=e94]: Contos de origem
          - listitem [ref=e95]:
            - link "Amara Contos de origem" [ref=e96] [cursor=pointer]:
              - /url: /personagens/amara
              - heading "Amara" [level=3] [ref=e99]
              - paragraph [ref=e102]:
                - generic [ref=e105]: Contos de origem
          - listitem [ref=e106]:
            - link "Oruku Contos de origem" [ref=e107] [cursor=pointer]:
              - /url: /personagens/oruku
              - heading "Oruku" [level=3] [ref=e110]
              - paragraph [ref=e113]:
                - generic [ref=e116]: Contos de origem
          - listitem [ref=e117]:
            - link "Kemdi Contos de contexto" [ref=e118] [cursor=pointer]:
              - /url: /personagens/kemdi
              - heading "Kemdi" [level=3] [ref=e121]
              - paragraph [ref=e124]:
                - generic [ref=e127]: Contos de contexto
          - listitem [ref=e128]:
            - link "Beku Contos de contexto" [ref=e129] [cursor=pointer]:
              - /url: /personagens/beku
              - heading "Beku" [level=3] [ref=e132]
              - paragraph [ref=e135]:
                - generic [ref=e138]: Contos de contexto
          - listitem [ref=e139]:
            - link "Obaru Contos de contexto" [ref=e140] [cursor=pointer]:
              - /url: /personagens/obaru
              - heading "Obaru" [level=3] [ref=e143]
              - paragraph [ref=e146]:
                - generic [ref=e149]: Contos de contexto
          - listitem [ref=e150]:
            - link "Orike Conto especial" [ref=e151] [cursor=pointer]:
              - /url: /personagens/orike
              - heading "Orike" [level=3] [ref=e154]
              - paragraph [ref=e157]:
                - generic [ref=e160]: Conto especial
          - listitem [ref=e161]:
            - link "Kairo Contos de origem" [ref=e162] [cursor=pointer]:
              - /url: /personagens/kairo
              - heading "Kairo" [level=3] [ref=e165]
              - paragraph [ref=e168]:
                - generic [ref=e171]: Contos de origem
          - listitem [ref=e172]:
            - link "Temi Contos de contexto" [ref=e173] [cursor=pointer]:
              - /url: /personagens/temi
              - heading "Temi" [level=3] [ref=e176]
              - paragraph [ref=e179]:
                - generic [ref=e182]: Contos de contexto
  - contentinfo [ref=e183]:
    - generic [ref=e184]:
      - paragraph [ref=e185]: Korú
      - paragraph [ref=e186]: Um mundo cuja física é baseada em memória.
  - button "Conversar com a história" [ref=e188]
  - button "Open Next.js Dev Tools" [ref=e194] [cursor=pointer]:
    - generic [ref=e197]:
      - text: Compiling
      - generic [ref=e198]:
        - generic [ref=e199]: .
        - generic [ref=e200]: .
        - generic [ref=e201]: .
  - alert [ref=e202]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  1   | import fs from "node:fs"
  2   | import path from "node:path"
  3   | 
  4   | import { expect, test, type Page } from "@playwright/test"
  5   | 
  6   | import { contarFocaveis, excessoHorizontal } from "../_helpers/measure"
  7   | 
  8   | /*
  9   |  * Evidências da home atual (Figma 55:150) para HOME-01, HOME-02 e IDV-04.
  10  |  * Grava ux/evidencias/<ID>/ciclo1-*.json e capturas da dobra.
  11  |  * Rodar: E2E_BASE_URL=http://localhost:<porta> npx playwright test tests/e2e/home/evidencias-home.spec.ts --project=chromium-1440 --workers=1
  12  |  */
  13  | 
  14  | test.describe.configure({ timeout: 240_000, mode: "serial" })
  15  | 
  16  | const EVID = path.resolve(__dirname, "../../../../ux/evidencias")
  17  | const TELAS = [
  18  |   { width: 320, height: 568 },
  19  |   { width: 390, height: 844 },
  20  |   { width: 1440, height: 900 },
  21  |   { width: 1920, height: 1080 },
  22  | ] as const
  23  | 
  24  | function gravar(id: string, nome: string, dados: unknown) {
  25  |   fs.mkdirSync(path.join(EVID, id), { recursive: true })
  26  |   fs.writeFileSync(path.join(EVID, id, nome), JSON.stringify(dados, null, 2) + "\n")
  27  | }
  28  | 
  29  | async function abrir(page: Page, progresso?: Record<string, unknown>) {
  30  |   if (progresso) {
  31  |     await page.addInitScript((p) => localStorage.setItem(`koru:progresso:${p.slug}`, JSON.stringify(p)), progresso)
  32  |   }
  33  |   await page.goto("/", { waitUntil: "domcontentloaded", timeout: 150_000 })
> 34  |   await page.waitForFunction(() => document.querySelectorAll("[data-slide][inert]").length > 0, null, { timeout: 90_000 })
      |              ^ TimeoutError: page.waitForFunction: Timeout 90000ms exceeded.
  35  |   await page.waitForTimeout(600)
  36  | }
  37  | 
  38  | /** Pílulas pretas na área visível da tela (inclui slides inert que espiam). */
  39  | async function pretasVisiveis(page: Page) {
  40  |   return page.evaluate(() => {
  41  |     const out: { texto: string; inert: boolean; top: number; bottom: number; left: number }[] = []
  42  |     for (const el of Array.from(document.querySelectorAll<HTMLElement>("a, button"))) {
  43  |       const s = getComputedStyle(el)
  44  |       if (s.backgroundColor !== "rgb(0, 0, 0)" || s.visibility === "hidden" || s.display === "none") continue
  45  |       const r = el.getBoundingClientRect()
  46  |       if (r.width === 0 || r.height === 0) continue
  47  |       // Recorte pelos ancestrais com overflow (trilho do carrossel).
  48  |       let vis = { l: r.left, r: r.right, t: r.top, b: r.bottom }
  49  |       for (let p = el.parentElement; p; p = p.parentElement) {
  50  |         const ps = getComputedStyle(p)
  51  |         if (/(hidden|auto|scroll|clip)/.test(ps.overflowX + ps.overflowY)) {
  52  |           const pr = p.getBoundingClientRect()
  53  |           vis = { l: Math.max(vis.l, pr.left), r: Math.min(vis.r, pr.right), t: Math.max(vis.t, pr.top), b: Math.min(vis.b, pr.bottom) }
  54  |         }
  55  |       }
  56  |       vis = { l: Math.max(vis.l, 0), r: Math.min(vis.r, innerWidth), t: Math.max(vis.t, 0), b: Math.min(vis.b, innerHeight) }
  57  |       if (vis.r - vis.l <= 0 || vis.b - vis.t <= 0) continue
  58  |       out.push({ texto: (el.textContent ?? "").trim(), inert: Boolean(el.closest("[inert]")), top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left) })
  59  |     }
  60  |     return out
  61  |   })
  62  | }
  63  | 
  64  | test("HOME-01 / IDV-04 / HOME-02 · medição da home atual", async ({ page }) => {
  65  |   const medidas: Record<string, unknown>[] = []
  66  |   const pretasPorRolagem: Record<string, unknown>[] = []
  67  |   for (const tela of TELAS) {
  68  |     await page.setViewportSize(tela)
  69  |     await abrir(page)
  70  |     const dobra = await pretasVisiveis(page)
  71  |     // Pretas que existem em todo o DOM da home (para provar que só 1 é preta).
  72  |     const pretasNoDom = await page.evaluate(
  73  |       () => Array.from(document.querySelectorAll<HTMLElement>("main a, main button")).filter((el) => getComputedStyle(el).backgroundColor === "rgb(0, 0, 0)").length
  74  |     )
  75  |     const focaveis = await contarFocaveis(page)
  76  |     const excesso = await excessoHorizontal(page)
  77  |     const autoplay = await page.locator("video[autoplay], [role=dialog], dialog[open]").count()
  78  |     const inert = await page.locator("[data-slide][inert]").count()
  79  |     const linhas = await page.locator("section[aria-labelledby='comece-titulo'] li").evaluateAll((lis) =>
  80  |       lis.map((li) => {
  81  |         const a = li.querySelector("a")!
  82  |         const ra = a.getBoundingClientRect()
  83  |         return { href: a.getAttribute("href"), links: li.querySelectorAll("a").length, larguraLi: Math.round(li.getBoundingClientRect().width), larguraA: Math.round(ra.width), altura: Math.round(ra.height) }
  84  |       })
  85  |     )
  86  |     const trilhos = await page.locator("section[aria-labelledby^='secao-'] ul").evaluateAll((uls) =>
  87  |       uls.map((ul) => {
  88  |         const hrefs = Array.from(ul.querySelectorAll("a")).map((a) => a.getAttribute("href"))
  89  |         return { cards: hrefs.length, unicos: new Set(hrefs).size, paradasTab: ul.querySelectorAll("a[href]:not([tabindex='-1'])").length }
  90  |       })
  91  |     )
  92  |     await page.screenshot({ path: path.join(EVID, "HOME-01", `ciclo1-dobra-${tela.width}x${tela.height}.png`) })
  93  | 
  94  |     // Rola a página inteira, viewport por viewport, contando pretas visíveis.
  95  |     const altura = await page.evaluate(() => document.documentElement.scrollHeight)
  96  |     let maxPretas = 0
  97  |     for (let y = 0; y < altura; y += Math.round(tela.height * 0.8)) {
  98  |       await page.evaluate((yy) => window.scrollTo(0, yy), y)
  99  |       await page.waitForTimeout(80)
  100 |       maxPretas = Math.max(maxPretas, (await pretasVisiveis(page)).length)
  101 |     }
  102 |     pretasPorRolagem.push({ tela: `${tela.width}x${tela.height}`, maxPretasPorViewport: maxPretas })
  103 | 
  104 |     const primaria = dobra[0]
  105 |     medidas.push({ tela: `${tela.width}x${tela.height}`, pretasNaDobra: dobra, pretasNoDomDoMain: pretasNoDom, focaveis, excessoHorizontal: excesso, modaisOuAutoplay: autoplay, slidesInert: inert, linhasComecePorAqui: linhas, trilhos })
  106 | 
  107 |     expect(dobra, `pretas na dobra ${tela.width}`).toHaveLength(1)
  108 |     expect(primaria.texto).toBe("Começar pelo Mundo")
  109 |     expect(primaria.bottom).toBeLessThan(tela.height)
  110 |     expect(pretasNoDom).toBe(1)
  111 |     expect(maxPretas).toBeLessThanOrEqual(1)
  112 |     expect(focaveis).toBeLessThanOrEqual(25)
  113 |     expect(excesso).toBe(0)
  114 |     expect(autoplay).toBe(0)
  115 |     for (const l of linhas) {
  116 |       expect(l.links).toBe(1)
  117 |       expect(Math.abs(l.larguraLi - l.larguraA)).toBeLessThanOrEqual(1)
  118 |       expect(l.altura).toBeGreaterThanOrEqual(44)
  119 |     }
  120 |     for (const t of trilhos) {
  121 |       expect(t.unicos).toBe(t.cards)
  122 |       expect(t.paradasTab).toBe(1)
  123 |     }
  124 |   }
  125 | 
  126 |   // Continuar: com progresso salvo a dobra abre no slide do Livro.
  127 |   const continuar: Record<string, unknown>[] = []
  128 |   for (const tela of [TELAS[0], TELAS[1], TELAS[2]]) {
  129 |     const ctx = await page.context().browser()!.newContext({ viewport: tela })
  130 |     const p = await ctx.newPage()
  131 |     await abrir(p, { slug: "contos/amara", paragrafo: "p-40", pct: 0.42, audioT: null, atualizadoEm: new Date().toISOString() })
  132 |     await p.waitForTimeout(800)
  133 |     const dobra = await pretasVisiveis(p)
  134 |     const href = await p.locator("[data-slide]:not([inert]) [data-acao='continuar']").getAttribute("href")
```