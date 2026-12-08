# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e\mundo\mun02-fichas.spec.ts >> MUN-02 · as 9 fichas: dobra ≤ 4 blocos, details fechados, 0 proibidos, Oruku sem imagem
- Location: tests\e2e\mundo\mun02-fichas.spec.ts:36:5

# Error details

```
Error: temiku

expect(received).toBeLessThanOrEqual(expected)

Expected: <= 4
Received:    7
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
    - article [ref=e28]:
      - generic [ref=e30]:
        - paragraph [ref=e31]: Personagem
        - heading [level=1] [ref=e32]
        - paragraph [ref=e35]: "Não nasceu: emergiu do Bomi Veh saturado ao mesmo tempo pela dissolução de Amara e pela Luz Limiar de Oruku."
        - link "Ler o conto de Temiku" [ref=e36] [cursor=pointer]:
          - /url: /contos/temiku
      - region "Sobre Temiku" [ref=e44]:
        - generic [ref=e45]:
          - group [ref=e46]:
            - generic "Espécie" [ref=e47] [cursor=pointer]
          - group [ref=e51]:
            - generic "Corpo" [ref=e52] [cursor=pointer]
          - group [ref=e56]:
            - generic "Marcas" [ref=e57] [cursor=pointer]
          - group [ref=e61]:
            - generic "Estado" [ref=e62] [cursor=pointer]
          - group [ref=e66]:
            - generic "Conexões" [ref=e67] [cursor=pointer]
        - link "Todos os personagens" [ref=e71] [cursor=pointer]:
          - /url: /mundo#personagens
  - contentinfo [ref=e72]:
    - generic [ref=e73]:
      - paragraph [ref=e74]: Korú
      - paragraph [ref=e75]: Um mundo cuja física é baseada em memória.
  - button "Open Next.js Dev Tools" [ref=e81] [cursor=pointer]
  - alert [ref=e85]
  - generic:
    - region "Avisos alt+T"
```

# Test source

```ts
  1   | import fs from "node:fs"
  2   | import path from "node:path"
  3   | import { test, expect } from "@playwright/test"
  4   | 
  5   | /*
  6   |  * MUN-02 · verificação das 9 fichas sobre o código atual.
  7   |  * Para cada ficha: blocos visíveis na primeira dobra, details[open], termos
  8   |  * proibidos no HTML renderizado da ficha, <img> (Oruku = 0), rótulos sem
  9   |  * acento e o botão "Ler o conto de [nome]". Grava o JSON datado em
  10  |  * ../ux/evidencias/MUN-02/verificacao-fichas-<data>-<projeto>.json.
  11  |  *
  12  |  * Uso: E2E_BASE_URL=http://localhost:3200 npx playwright test tests/e2e/mundo/mun02-fichas.spec.ts
  13  |  */
  14  | 
  15  | const FICHAS = ["temiku", "amara", "oruku", "beku", "obaru", "kemdi", "temi", "orike", "kairo"] as const
  16  | const PROIBIDOS = /(^|[^\p{L}])(m[ãa]os?|palmas?|antebra[çc]os?)(?![\p{L}])/iu
  17  | const SEM_ACENTO = /\b(Especie|Conexoes)\b/
  18  | const RAIZ = process.cwd()
  19  | const SAIDA = path.join(RAIZ, "..", "ux", "evidencias", "MUN-02")
  20  | 
  21  | /** Arquivos de código da ficha, para o equivalente ao `rg "Especie|Conexoes"`. */
  22  | function arquivosDaFicha(): string[] {
  23  |   const dirs = ["app/(viewer)/personagens", "components/lore"]
  24  |   const out: string[] = []
  25  |   const andar = (d: string) => {
  26  |     for (const e of fs.readdirSync(d, { withFileTypes: true })) {
  27  |       const p = path.join(d, e.name)
  28  |       if (e.isDirectory()) andar(p)
  29  |       else if (/\.(tsx?|mdx?)$/.test(e.name)) out.push(p)
  30  |     }
  31  |   }
  32  |   for (const d of dirs) if (fs.existsSync(path.join(RAIZ, d))) andar(path.join(RAIZ, d))
  33  |   return out
  34  | }
  35  | 
  36  | test("MUN-02 · as 9 fichas: dobra ≤ 4 blocos, details fechados, 0 proibidos, Oruku sem imagem", async ({
  37  |   page,
  38  | }, info) => {
  39  |   test.setTimeout(180_000)
  40  |   const mobile = (page.viewportSize()?.width ?? 0) < 768
  41  |   const resultado: Record<string, unknown> = {}
  42  | 
  43  |   for (const slug of FICHAS) {
  44  |     const resp = await page.goto(`/personagens/${slug}`)
  45  |     expect(resp?.status(), slug).toBe(200)
  46  |     const ficha = page.locator("[data-slot=ficha]")
  47  |     await expect(ficha.getByRole("heading", { level: 1 })).toBeVisible()
  48  | 
  49  |     const m = await ficha.evaluate((f) => {
  50  |       const alturaTela = innerHeight
  51  |       const SEL = "[data-slot=ficha-capa], h1, p, a, details, img, figure"
  52  |       const blocos = [...f.querySelectorAll<HTMLElement>(SEL)].filter((el) => {
  53  |         const r = el.getBoundingClientRect()
  54  |         if (r.height === 0 || r.top >= alturaTela) return false
  55  |         // Conta só o bloco mais externo (um <p> dentro da capa não é bloco novo).
  56  |         return !el.parentElement?.closest(SEL)
  57  |       })
  58  |       const nome = f.querySelector("h1")?.textContent?.trim() ?? ""
  59  |       const botao = [...f.querySelectorAll("a")].some((a) => a.textContent?.trim() === `Ler o conto de ${nome}`)
  60  |       const primeiroDetails = f.querySelector("details")?.getBoundingClientRect().top ?? null
  61  |       return {
  62  |         nome,
  63  |         blocos_primeira_dobra: blocos.length,
  64  |         blocos: blocos.map((b) => b.getAttribute("data-slot") || b.tagName.toLowerCase()),
  65  |         details_total: f.querySelectorAll("details").length,
  66  |         details_abertos: f.querySelectorAll("details[open]").length,
  67  |         imgs: f.querySelectorAll("img").length,
  68  |         botao_ler_conto: botao,
  69  |         topo_primeiro_details: primeiroDetails === null ? null : Math.round(primeiroDetails),
  70  |         altura_tela: alturaTela,
  71  |         html: f.outerHTML,
  72  |         texto: (f as HTMLElement).innerText,
  73  |       }
  74  |     })
  75  | 
  76  |     const proibidos = (m.html.match(new RegExp(PROIBIDOS.source, "giu")) ?? []).length
  77  |     const rotuloSemAcento = SEM_ACENTO.test(m.texto)
  78  |     resultado[slug] = {
  79  |       nome: m.nome,
  80  |       blocos_primeira_dobra: m.blocos_primeira_dobra,
  81  |       blocos: m.blocos,
  82  |       details_total: m.details_total,
  83  |       details_abertos: m.details_abertos,
  84  |       proibidos,
  85  |       imgs: m.imgs,
  86  |       rotulo_sem_acento: rotuloSemAcento,
  87  |       botao_ler_conto: m.botao_ler_conto,
  88  |       topo_primeiro_details: m.topo_primeiro_details,
  89  |     }
  90  | 
  91  |     expect(m.details_abertos, slug).toBe(0)
  92  |     expect(proibidos, slug).toBe(0)
  93  |     expect(rotuloSemAcento, slug).toBe(false)
  94  |     expect(m.botao_ler_conto, slug).toBe(true)
  95  |     if (slug === "oruku") expect(m.imgs, slug).toBe(0)
  96  |     if (mobile) {
> 97  |       expect(m.blocos_primeira_dobra, slug).toBeLessThanOrEqual(4)
      |                                             ^ Error: temiku
  98  |       if (m.topo_primeiro_details !== null) expect(m.topo_primeiro_details, slug).toBeGreaterThanOrEqual(m.altura_tela)
  99  |     }
  100 |   }
  101 | 
  102 |   // Equivalente ao `rg "Especie|Conexoes"` no código da ficha.
  103 |   const semAcentoNoCodigo = arquivosDaFicha().filter((f) => SEM_ACENTO.test(fs.readFileSync(f, "utf8")))
  104 |   expect(semAcentoNoCodigo).toEqual([])
  105 | 
  106 |   // Data local da autora (o toISOString daria o dia seguinte depois das 21h).
  107 |   const data = new Date().toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" })
  108 |   fs.mkdirSync(SAIDA, { recursive: true })
  109 |   fs.writeFileSync(
  110 |     path.join(SAIDA, `verificacao-fichas-${data}-${info.project.name}.json`),
  111 |     JSON.stringify(
  112 |       {
  113 |         data,
  114 |         commit_base: process.env.MUN02_COMMIT ?? null,
  115 |         base_url: info.project.use.baseURL,
  116 |         projeto: info.project.name,
  117 |         viewport: page.viewportSize(),
  118 |         regex_proibidos: PROIBIDOS.source + " (flags iu) sobre o outerHTML de [data-slot=ficha]",
  119 |         regex_rotulos: SEM_ACENTO.source + " no texto da ficha e em app/(viewer)/personagens/** e components/lore/**",
  120 |         arquivos_codigo_com_rotulo_sem_acento: semAcentoNoCodigo,
  121 |         resultado,
  122 |       },
  123 |       null,
  124 |       2
  125 |     ) + "\n"
  126 |   )
  127 | })
  128 | 
```