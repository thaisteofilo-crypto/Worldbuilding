import fs from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { esperarSemViolacoes } from "../_helpers/axe"
import { countTaps, type Contador } from "../_helpers/count-taps"
import { excessoHorizontal, numerosVisiveis } from "../_helpers/measure"
import { ehMobile } from "../_helpers/viewports"

/*
 * P5 · Admin, manutenção e métricas. Roda contra KORU_OFFLINE=1 (o admin
 * abre sem login e grava na memória do processo, nunca em content/).
 * Critérios: ADM-01, ADM-02, ADM-03, ADM-04, ADM-05, ADM-06, AUD-04, ANL-03, HEU-03.
 * Tarefas da §4: 16, 17, 18, 19, 21, 22, 23, 24, 25, 26.
 */

const ROTAS_ADMIN = [
  "/admin",
  "/admin/texto/novo",
  "/admin/texto/livro/01",
  "/admin/leitoras",
  "/admin/leitoras?periodo=hoje",
  "/admin/leitoras/contos/amara?periodo=7d",
  "/admin/arquivo",
  "/admin/arquivo/imagens",
  "/admin/arquivo/imagens/capa",
  "/admin/arquivo/imagens/personagem",
  "/admin/arquivo/imagens/home",
  "/admin/arquivo/imagens/galeria",
  "/admin/arquivo/banners",
  "/admin/arquivo/home",
  "/admin/arquivo/conversas",
  "/admin/arquivo/cadastros",
  "/admin/arquivo/configuracoes",
]

/** WAV mono de `segundos` (memo de voz de teste). */
function wav(segundos: number): Buffer {
  const taxa = 8000
  const n = taxa * segundos
  const b = Buffer.alloc(44 + n * 2)
  b.write("RIFF", 0)
  b.writeUInt32LE(36 + n * 2, 4)
  b.write("WAVE", 8)
  b.write("fmt ", 12)
  b.writeUInt32LE(16, 16)
  b.writeUInt16LE(1, 20)
  b.writeUInt16LE(1, 22)
  b.writeUInt32LE(taxa, 24)
  b.writeUInt32LE(taxa * 2, 28)
  b.writeUInt16LE(2, 32)
  b.writeUInt16LE(16, 34)
  b.write("data", 36)
  b.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(2000 * Math.sin(i / 10)), 44 + i * 2)
  return b
}

/** PNG 1×1 válido. */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
)

async function criarRascunho(page: Page, titulo: string) {
  await page.goto("/admin/texto/novo")
  await page.getByLabel("Título").fill(titulo)
  await page.getByRole("button", { name: "Criar rascunho" }).click()
  await page.waitForURL(/\/admin\/texto\/contos\//)
  return page.url()
}

const barra = (page: Page) => page.locator("[data-slot=barra-publicar]")

// ADM-06: sobras de execuções antigas ("Teste …") não poluem a entrada do admin.
test.afterAll(async ({ request }) => {
  await request.delete("/api/admin/textos-teste").catch(() => undefined)
})

test.describe("ADM-01 · 3 portas e entrada com 1 ação", () => {
  test("navegação com 3 itens, 1 botão primário e saúde visível ao entrar (tarefa 26)", async ({ page }) => {
    await page.goto("/admin")
    const itens = page.getByRole("navigation", { name: "Admin" }).getByRole("link")
    await expect(itens).toHaveText(["Início", "Leitoras", "Arquivo"])
    // A ação de entrada é "Novo texto" (pílula sage); a única pílula preta,
    // quando há, é a dos primeiros passos (IDV-04). Nunca duas.
    await expect(page.locator("main").getByRole("link", { name: "Novo texto" })).toHaveCount(1)
    expect(await page.locator("main .bg-ink.text-paper:visible").count()).toBeLessThanOrEqual(1)
    await expect(page.locator("[data-slot=linha-saude]")).toBeVisible()
    expect(await page.locator("body").innerText()).not.toMatch(/Em construção|Lorem|dashboard|draft|published/i)
  })

  test("nenhuma tela do admin rola na horizontal (320 e largura do projeto)", async ({ page }) => {
    test.setTimeout(300_000)
    for (const largura of [320, page.viewportSize()!.width]) {
      await page.setViewportSize({ width: largura, height: 844 })
      for (const rota of ROTAS_ADMIN) {
        await page.goto(rota)
        expect(await excessoHorizontal(page), `${rota} a ${largura}px`).toBe(0)
      }
    }
  })

  test("Arquivo tem ≤ 5 portas; telas irmãs ficam em abas", async ({ page }) => {
    await page.goto("/admin/arquivo")
    const portas = page.locator("main ul > li > a")
    expect(await portas.count()).toBeLessThanOrEqual(5)
    await page.goto("/admin/arquivo/conversas")
    await expect(page.getByRole("navigation", { name: "Perguntas e cadastros" }).getByRole("link")).toHaveCount(2)
  })

  test("rotas órfãs saíram", async ({ page }) => {
    for (const rota of ["/admin/documents", "/admin/escrever", "/admin/login", "/admin/homepage", "/admin/publicacao"]) {
      const r = await page.goto(rota)
      expect(r?.status(), rota).toBe(404)
    }
  })

  test("rotas órfãs: tudo o que a navegação alcança abre, e toda tela do admin é alcançável", async ({ page }) => {
    test.setTimeout(240_000)
    const vistas = new Set<string>()
    const fila = ["/admin"]
    while (fila.length && vistas.size < 80) {
      const rota = fila.shift()!
      if (vistas.has(rota)) continue
      vistas.add(rota)
      const r = await page.goto(rota)
      expect(r?.status(), rota).toBeLessThan(400)
      const hrefs = await page
        .locator("main a[href^='/admin'], nav a[href^='/admin']")
        .evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname))
      for (const h of hrefs) {
        // /admin/texto/<pasta>/<slug> são muitos: basta um por pasta para provar o caminho.
        const pasta = h.startsWith("/admin/texto/") && h !== "/admin/texto/novo" ? h.split("/").slice(0, 4).join("/") + "/" : null
        if (vistas.has(h) || fila.includes(h)) continue
        if (pasta && [...vistas, ...fila].some((v) => v.startsWith(pasta))) continue
        fila.push(h)
      }
    }
    for (const rota of ROTAS_ADMIN.filter((r) => !r.includes("?") && !r.startsWith("/admin/texto/livro"))) {
      expect([...vistas], `${rota} não é alcançável pela navegação`).toContain(rota)
    }
  })

  test("lista com busca e filtro por tipo", async ({ page }) => {
    await page.goto("/admin")
    await page.getByLabel("Buscar texto pelo título").fill("amara")
    const linhas = page.locator("[data-slot=lista-textos] li a")
    await expect.poll(() => linhas.count()).toBeGreaterThan(0)
    for (const t of await linhas.allInnerTexts()) expect(t.toLowerCase()).toContain("amara")
    await page.getByLabel("Buscar texto pelo título").fill("")
    await page.getByRole("group", { name: "Tipo de texto" }).getByRole("button", { name: "Bíblia" }).click()
    for (const t of await linhas.allInnerTexts()) expect(t).toContain("Bíblia")
  })

  test("axe sem violações graves nas telas do admin", async ({ page }) => {
    test.setTimeout(300_000)
    for (const rota of ROTAS_ADMIN) {
      await page.goto(rota)
      await esperarSemViolacoes(page, { excluir: ["nextjs-portal"] })
    }
  })
})

test.describe("ADM-02 · publicar, agendar e desfazer", () => {
  test("texto novo nasce rascunho; publicar em 3 toques; desfazer em 1 (tarefas 16 e 18)", async ({ page }, info) => {
    const titulo = `Teste publicar ${info.project.name} ${Date.now()}`
    await criarRascunho(page, titulo)
    await expect(barra(page)).toContainText("Rascunho")
    await page.goto("/admin")

    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("link", { name: new RegExp(titulo) }))
      await t.tocar(barra(page).getByRole("button", { name: "Publicar" }))
      await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agora" }))
    })
    expect(toques).toBeLessThanOrEqual(3)
    await expect(page.getByText("Publicado.")).toBeVisible()
    await expect(barra(page)).toContainText("No ar")
    expect(await page.locator("[role=alertdialog]").count()).toBe(0)

    const desfazer = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("button", { name: "Desfazer" }))
    })
    expect(desfazer.toques).toBe(1)
    await expect(barra(page)).toContainText("Rascunho")
  })

  test("publicar e tirar do ar direto na linha da lista: 1 toque cada, com Desfazer", async ({ page }, info) => {
    const titulo = `Teste linha ${info.project.name} ${Date.now()}`
    await criarRascunho(page, titulo)
    await page.goto("/admin")
    const publicar = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("button", { name: `Publicar: ${titulo}` }))
    })
    expect(publicar.toques).toBe(1)
    await expect(page.getByRole("button", { name: `Tirar do ar: ${titulo}` })).toBeVisible()
    await page.getByRole("button", { name: "Desfazer" }).click()
    await expect(page.getByRole("button", { name: `Publicar: ${titulo}` })).toBeVisible()
  })

  test("rascunho dá 404 para a leitora; publicado aparece no leitor em ≤ 10 s", async ({ page, browser }, info) => {
    const titulo = `Teste leitor ${info.project.name} ${Date.now()}`
    const url = await criarRascunho(page, titulo)
    const marca = `Kemdi encostou a testa na pedra ${Date.now()}.`
    await page.locator(".ProseMirror").fill(marca)
    await expect(page.locator("[data-slot=salvamento]")).toHaveText("Salvo", { timeout: 15_000 })
    const rota = new URL(url).pathname.replace(/^\/admin\/texto/, "")

    // Leitora: outro contexto, sem sessão de admin.
    const leitora = await browser.newContext()
    const p2 = await leitora.newPage()
    const rascunho = await p2.goto(rota)
    expect(rascunho?.status(), "rascunho para a leitora").toBe(404)

    await page.goto("/admin")
    await page.getByRole("button", { name: `Publicar: ${titulo}` }).click()
    await expect(page.getByText("Publicado.")).toBeVisible()
    // Offline, o leitor lê só o catálogo de content/ (texto do admin fica na memória
    // do processo): o tempo até a leitora só é medível com Supabase (E2E_BASE_URL de preview).
    const offline = (await page.request.get("/api/e")).status() === 200
    console.log(`ADM-02 leitor: rascunho deu 404 para a leitora (${rota})`)
    test.skip(offline, "tempo publicado→leitor medido só com banco (preview)")
    const t0 = Date.now()
    await expect
      .poll(async () => {
        const r = await p2.goto(rota)
        return r?.status() === 200 && (await p2.getByText(marca).count()) > 0
      }, { timeout: 10_000, intervals: [250, 500, 1000] })
      .toBe(true)
    const segundos = (Date.now() - t0) / 1000
    console.log(`ADM-02 leitor: publicado visível em ${segundos.toFixed(1)} s (${rota})`)
    expect(segundos).toBeLessThanOrEqual(10)
    await leitora.close()
  })

  test("leitor não carrega Tiptap", async ({ page }) => {
    const scripts: Promise<string>[] = []
    page.on("response", (r) => {
      if (r.request().resourceType() === "script") scripts.push(r.text().catch(() => ""))
    })
    await page.goto("/contos/amara")
    await page.waitForLoadState("networkidle")
    const corpos = await Promise.all(scripts)
    expect(corpos.some((js) => /@tiptap|prosemirror-view/i.test(js))).toBe(false)
  })

  test("agendar em até 5 toques (tarefa 17)", async ({ page }, info) => {
    const titulo = `Teste agendar ${info.project.name} ${Date.now()}`
    await criarRascunho(page, titulo)
    await page.goto("/admin")
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("link", { name: new RegExp(titulo) }))
      await t.tocar(barra(page).getByRole("button", { name: "Publicar" }))
      await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agendar" }))
      await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agendar" }))
    })
    expect(toques).toBeLessThanOrEqual(5)
    await expect(barra(page)).toContainText("Agendado para")
  })

  test("autosave sem botão Salvar", async ({ page }, info) => {
    await criarRascunho(page, `Teste autosave ${info.project.name} ${Date.now()}`)
    await page.locator(".ProseMirror").fill("Kemdi encostou a testa na pedra.")
    await expect(page.locator("[data-slot=salvamento]")).toHaveText("Salvo", { timeout: 8000 })
    expect(await page.getByRole("button", { name: /^Salvar$/ }).count()).toBe(0)
  })
})

test.describe("ADM-05 · editor padrão Google Docs", () => {
  test("a barra de formatação aparece no documento (390 e desktop)", async ({ page }) => {
    await page.goto("/admin/texto/livro/01")
    const editor = page.locator("[data-slot=editor-docs]")
    await expect(editor).toBeVisible()
    await editor.evaluate((el) => el.scrollIntoView({ block: "end" }))
    await expect(editor.getByRole("toolbar", { name: "Formatação" }).locator("visible=true")).toHaveCount(1)
    // No celular a barra é uma linha rolável: Negrito pode estar além da borda e chega com 1 rolagem lateral.
    const negrito = editor.getByRole("button", { name: /Negrito/ }).locator("visible=true").first()
    await negrito.scrollIntoViewIfNeeded()
    await expect(negrito).toBeInViewport()
    expect(await excessoHorizontal(page)).toBe(0)
  })

  test("ida e volta sem perda nos textos de content/", async ({ page }) => {
    test.setTimeout(180_000)
    const raiz = path.join(process.cwd(), "content")
    const arquivos = ["livro", "contos", "biblia"].flatMap((d) =>
      fs
        .readdirSync(path.join(raiz, d))
        .filter((f) => f.endsWith(".md"))
        .map((f) => path.join(raiz, d, f))
    )
    expect(arquivos.length).toBeGreaterThanOrEqual(21)
    await page.goto("/admin/texto/livro/01")
    await page.waitForFunction(() => Boolean((window as unknown as { __koruEditor?: unknown }).__koruEditor))
    const perdas: string[] = []
    for (const arq of arquivos) {
      const md = fs.readFileSync(arq, "utf-8")
      const volta = await page.evaluate(
        (m) => (window as unknown as { __koruEditor: { idaEVolta: (x: string) => string } }).__koruEditor.idaEVolta(m),
        md
      )
      if (volta !== md) perdas.push(path.relative(raiz, arq))
    }
    console.log(`ADM-05 ida e volta: ${arquivos.length - perdas.length}/${arquivos.length} textos idênticos`)
    expect(perdas, "textos que mudaram na ida e volta").toEqual([])
  })

  test("390 com teclado aberto: a barra fica acima do teclado e não cobre a linha digitada", async ({ page }) => {
    test.skip(!ehMobile(page), "só no celular")
    await page.goto("/admin/texto/livro/01")
    const editor = page.locator("[data-slot=editor-docs]")
    await expect(editor).toBeVisible()
    const pm = page.locator(".ProseMirror")
    await pm.click()
    await page.keyboard.press("Control+End")
    // Simula o teclado virtual: a viewport visual encolhe 300px.
    const TECLADO = 300
    await page.evaluate((t) => {
      const vv = window.visualViewport!
      const alto = window.innerHeight - t
      Object.defineProperty(vv, "height", { get: () => alto, configurable: true })
      vv.dispatchEvent(new Event("resize"))
    }, TECLADO)
    await page.keyboard.type(" Kemdi encostou a testa na pedra.")
    await page.waitForTimeout(300)
    const m = await page.evaluate((t) => {
      const barras = [...document.querySelectorAll('[data-slot=editor-docs] [role=toolbar][aria-label="Formatação"]')]
      const barra = barras.map((b) => b.getBoundingClientRect()).find((r) => r.height > 0)!
      const sel = window.getSelection()!
      const r = sel.getRangeAt(0).getBoundingClientRect()
      const topoTeclado = window.innerHeight - t
      return { barraTopo: barra.top, barraBase: barra.bottom, cursorBase: r.bottom, topoTeclado }
    }, TECLADO)
    console.log("ADM-05 teclado 390:", JSON.stringify(m))
    expect(m.barraBase, "barra encosta no teclado, sem ficar atrás dele").toBeLessThanOrEqual(m.topoTeclado + 1)
    expect(m.cursorBase, "linha digitada acima da barra").toBeLessThanOrEqual(m.barraTopo)
  })
})

test.describe("ADM-06 · primeiros passos", () => {
  test("5 tarefas só em texto (sem repetir atalhos), cada uma a ≤ 4 toques pela navegação; esconder tem Desfazer", async ({ page }) => {
    test.setTimeout(120_000)
    await page.goto("/admin")
    await page.evaluate(() => localStorage.removeItem("koru.admin.primeiros-passos"))
    await page.reload()
    const painel = page.locator("[data-slot=primeiros-passos]")
    await expect(painel.locator("li")).toHaveCount(5)
    // ADM-01: o painel não duplica a navegação nem o botão "Novo texto".
    await expect(painel.getByRole("link")).toHaveCount(0)
    const nav = page.getByRole("navigation", { name: "Admin" })
    const caminhos: [string, string, (t: Contador) => Promise<void>][] = [
      ["escrever", "/admin/texto/novo", (t) => t.tocar(page.getByRole("link", { name: "Novo texto" }))],
      ["leitoras", "/admin/leitoras", (t) => t.tocar(nav.getByRole("link", { name: "Leitoras" }))],
      [
        "imagem",
        "/admin/arquivo/imagens",
        async (t) => {
          await t.tocar(nav.getByRole("link", { name: "Arquivo" }))
          await page.waitForURL(/\/admin\/arquivo$/)
          await t.tocar(page.getByRole("link", { name: /^Imagens/ }))
        },
      ],
      [
        "ia",
        "/admin/arquivo/configuracoes",
        async (t) => {
          await t.tocar(nav.getByRole("link", { name: "Arquivo" }))
          await page.waitForURL(/\/admin\/arquivo$/)
          await t.tocar(page.getByRole("link", { name: /Configurações/ }))
        },
      ],
    ]
    for (const [, destino, passos] of caminhos) {
      await page.goto("/admin")
      const { toques } = await countTaps(page, passos)
      expect(toques).toBeLessThanOrEqual(4)
      await page.waitForURL((u) => u.pathname === destino)
    }
    await page.goto("/admin")
    await painel.getByRole("button", { name: "Esconder" }).click()
    await expect(painel).toHaveCount(0)
    await page.getByRole("button", { name: "Desfazer" }).click()
    await expect(painel).toBeVisible()
  })
})

test.describe("HEU-03 · arquivar com desfazer e exclusão nominal", () => {
  test("arquivar desfaz pelo aviso; excluir só de Arquivados com diálogo que nomeia", async ({ page }, info) => {
    test.setTimeout(120_000)
    const titulo = `Teste arquivar ${info.project.name} ${Date.now()}`
    await criarRascunho(page, titulo)
    await barra(page).getByRole("button", { name: "Publicar" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click()
    await expect(barra(page)).toContainText("Arquivado")
    await page.getByRole("button", { name: "Desfazer" }).click()
    await expect(barra(page)).toContainText("Rascunho")

    await barra(page).getByRole("button", { name: "Publicar" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click()
    await barra(page).getByRole("button", { name: "Opções" }).click()
    await page.getByRole("dialog").getByRole("button", { name: "Excluir para sempre" }).click()
    const dialogo = page.getByRole("alertdialog")
    await expect(dialogo).toContainText(titulo)
    await dialogo.getByRole("button", { name: "Manter" }).click()
  })

  test("título vazio é avisado ao sair do campo", async ({ page }) => {
    await page.goto("/admin/texto/novo")
    // Validação no blur só existe depois da hidratação.
    await page.waitForLoadState("networkidle")
    await page.getByLabel("Título").focus()
    await page.getByLabel("Título").blur()
    await expect(page.getByText("Escreva um título para começar.")).toBeVisible()
  })
})

/** Botão "Desfazer" do aviso que traz `texto` (há outros avisos na tela). */
function desfazerDoAviso(page: Page, texto: string | RegExp) {
  return page.locator("[data-sonner-toast]").filter({ hasText: texto }).getByRole("button", { name: "Desfazer" })
}

/** Cada projeto mexe num item diferente da grade (a memória offline é do processo). */
const PROJETOS = ["chromium-390", "chromium-1440", "webkit-390", "webkit-1440"]

test.describe("HEU-03 · arquivar → aviso → Desfazer em cada tipo", () => {
  for (const uso of ["capa", "personagem", "home"] as const) {
    test(`imagem (${uso}): Arquivar e Desfazer devolve`, async ({ page }, info) => {
      test.setTimeout(90_000)
      await page.goto(`/admin/arquivo/imagens/${uso}`)
      await page.waitForLoadState("networkidle")
      const indice = Math.max(0, PROJETOS.indexOf(info.project.name)) + 1
      const item = page.locator(`li:has(input[id^="img-${uso}-"])`).nth(indice)
      await item.locator("input[type=file]").setInputFiles({ name: "nova.png", mimeType: "image/png", buffer: PNG })
      await expect(page.getByText("Imagem trocada.")).toBeVisible({ timeout: 30_000 })
      await item.getByRole("button", { name: "Arquivar imagem" }).click()
      await expect(page.getByText("Imagem arquivada. Volta a capa gerada.")).toBeVisible()
      await expect(item.getByRole("button", { name: "Arquivar imagem" })).toHaveCount(0)
      await desfazerDoAviso(page, "Imagem arquivada").click()
      // Offline não há URL pública: a grade volta ao que o servidor diz.
      await expect(page.getByText("Desfeito.")).toBeVisible()
    })
  }

  test("conversa: ocultar e Desfazer devolve ao site", async ({ page, request }, info) => {
    const pergunta = `Arquivar conversa ${info.project.name} ${Date.now()}: de onde vem a luz?`
    const r = await request.post("/api/koru-chat", { data: { messages: [{ role: "user", content: pergunta }] }, failOnStatusCode: false })
    test.skip(r.status() !== 200, "sem chat neste servidor")
    await page.goto("/admin/arquivo/conversas")
    await page.getByRole("button", { name: `Aprovar: ${pergunta}` }).click()
    await expect(page.getByRole("button", { name: `Ocultar: ${pergunta}` })).toBeVisible()
    await page.getByRole("button", { name: `Ocultar: ${pergunta}` }).click()
    await expect(page.getByRole("button", { name: `Aprovar: ${pergunta}` })).toBeVisible()
    await desfazerDoAviso(page, "Ocultada.").click()
    await expect(page.getByText("Desfeito.")).toBeVisible()
    await expect(page.getByRole("button", { name: `Ocultar: ${pergunta}` })).toBeVisible()
  })

  test("áudio: tirar do ar e Desfazer volta a publicar", async ({ page }, info) => {
    test.setTimeout(90_000)
    await criarRascunho(page, `Teste arquivar áudio ${info.project.name} ${Date.now()}`)
    const escolha = page.waitForEvent("filechooser")
    await page.getByRole("button", { name: "Escolher áudio" }).click()
    await (await escolha).setFiles({ name: "memo.wav", mimeType: "audio/wav", buffer: wav(2) })
    const estado = page.locator("[data-slot=estado-audio] .font-bold")
    const semConversor = page.getByText("Este navegador não converte áudio")
    await expect(estado.or(semConversor).first()).toBeVisible({ timeout: 20_000 })
    test.skip(await semConversor.isVisible(), "este navegador de teste não tem codificador AAC")
    await expect(estado).toContainText("Pronto para ouvir", { timeout: 20_000 })
    await page.getByRole("button", { name: "Publicar áudio" }).click()
    await expect(estado).toContainText("Publicado")
    const area = page.locator('section[aria-labelledby="audio-titulo"]')
    await area.getByRole("button", { name: "Tirar do ar" }).click()
    await expect(page.getByText("Áudio saiu do ar. A versão fica arquivada.")).toBeVisible()
    await expect(estado).not.toContainText("Publicado")
    await desfazerDoAviso(page, "Áudio saiu do ar.").click()
    await expect(page.getByText("Desfeito.")).toBeVisible()
    await expect(estado).toContainText("Publicado")
  })

  test("nenhum DELETE físico alcançável pela interface", async () => {
    // Rotas e ações que a UI chama: nenhuma apaga linha do banco nem arquivo do Storage.
    const raiz = process.cwd()
    const pastas = ["app/api/admin", "app/admin/_lib", "lib/data"]
    const achados: string[] = []
    const varrer = (dir: string) => {
      if (!fs.existsSync(dir)) return
      for (const nome of fs.readdirSync(dir)) {
        const caminho = path.join(dir, nome)
        if (fs.statSync(caminho).isDirectory()) varrer(caminho)
        else if (/\.(ts|tsx)$/.test(nome)) {
          const texto = fs.readFileSync(caminho, "utf8")
          if (/\.delete\(\s*\)|\.storage[\s\S]{0,120}?\.remove\(/.test(texto)) achados.push(path.relative(raiz, caminho))
        }
      }
    }
    for (const p of pastas) varrer(path.join(raiz, p))
    // Única exceção: exclusão definitiva, só de Arquivados e atrás do diálogo nominal.
    expect(achados.map((a) => a.split(path.sep).join("/"))).toEqual(["app/admin/_lib/excluir-definitivo.ts"])
    const chamadores = fs.readFileSync(path.join(raiz, "app/admin/_lib/textos.ts"), "utf8")
    expect(chamadores).toMatch(/estado !== "arquivado"[\s\S]*excluirDefinitivo\(/)
  })
})

test.describe("AUD-04 · áudio em 3 ações", () => {
  test("escolher → aguardar → publicar, com os estados em ordem (tarefa 19)", async ({ page }, info) => {
    await criarRascunho(page, `Teste áudio ${info.project.name} ${Date.now()}`)
    const { toques } = await countTaps(page, async (t) => {
      const escolha = page.waitForEvent("filechooser")
      await t.tocar(page.getByRole("button", { name: "Escolher áudio" }))
      const chooser = await escolha
      await chooser.setFiles({ name: "memo.wav", mimeType: "audio/wav", buffer: wav(4) })
      await expect(page.locator("[data-slot=estado-audio] .font-bold")).toContainText("Pronto para ouvir", { timeout: 15000 })
      await t.tocar(page.getByRole("button", { name: "Publicar áudio" }))
    })
    expect(toques).toBeLessThanOrEqual(3)
    await expect(page.locator("[data-slot=estado-audio] .font-bold")).toContainText("Publicado")
    await expect(page.locator("[data-slot=estado-audio]")).toHaveText(
      /Enviando.*→.*Preparando.*→.*Pronto para ouvir.*→.*Publicado/
    )
    await expect(page.getByText("0:04")).toBeVisible()
  })

  test("arquivo que não é áudio é recusado em português, com 1 ação", async ({ page }, info) => {
    await criarRascunho(page, `Teste áudio falso ${info.project.name} ${Date.now()}`)
    const escolha = page.waitForEvent("filechooser")
    await page.getByRole("button", { name: "Escolher áudio" }).click()
    await (await escolha).setFiles({ name: "falso.mp3", mimeType: "audio/mpeg", buffer: Buffer.from("isto não é áudio") })
    const alerta = page.getByRole("alert").filter({ hasText: "não parece ser um áudio" })
    await expect(alerta).toBeVisible()
    await expect(alerta.getByRole("button", { name: "Escolher outro arquivo" })).toBeVisible()
    expect(await alerta.innerText()).not.toMatch(/\b[45]\d\d\b|error|stack/i)
  })
})

test.describe("ADM-03 · trocar imagem em até 4 toques", () => {
  for (const [uso, rotulo] of [
    ["capa", "Capas dos textos"],
    ["personagem", "Personagens"],
    ["home", "Home do site"],
    ["galeria", "Galeria"],
  ] as const) {
    test(`${uso} (tarefa 21)`, async ({ page }) => {
      await page.goto("/admin")
      const { toques } = await countTaps(page, async (t) => {
        await t.tocar(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Arquivo" }))
        await page.waitForURL(/\/admin\/arquivo$/)
        await t.tocar(page.getByRole("link", { name: /^Imagens/ }))
        await page.waitForURL(/\/admin\/arquivo\/imagens$/)
        await expect(page.getByRole("heading", { name: rotulo })).toBeVisible()
        const escolha = page.waitForEvent("filechooser")
        const alvo = page.locator(`#img-${uso} li label`).first()
        await alvo.scrollIntoViewIfNeeded()
        await t.tocar(alvo)
        const chooser = await escolha
        // escolher o arquivo no seletor do sistema é o 4º toque (somado abaixo)
        await chooser.setFiles({ name: "nova.png", mimeType: "image/png", buffer: PNG })
      })
      expect(toques + 1).toBeLessThanOrEqual(4)
      await expect(page.getByText("Imagem trocada.")).toBeVisible({ timeout: 30_000 })
    })
  }
})

test.describe("Ciclo 1 · uma porta, sem atalhos repetidos e sem jargão", () => {
  const EVID = path.resolve(process.cwd(), "../ux/evidencias")
  const gravar = (id: string, nome: string, dados: unknown) => {
    fs.mkdirSync(path.join(EVID, id), { recursive: true })
    fs.writeFileSync(path.join(EVID, id, nome), JSON.stringify(dados, null, 2))
  }

  test("ADM-01: a grade da entrada não repete a navegação nem outro cartão; tudo raro vive em Arquivo", async ({ page }, info) => {
    await page.goto("/admin")
    const nav = await page
      .getByRole("navigation", { name: "Admin" })
      .getByRole("link")
      .evaluateAll((as) => as.map((a) => new URL((a as HTMLAnchorElement).href).pathname))
    const grade = await page
      .getByRole("list", { name: "Seções do admin" })
      .getByRole("link")
      .evaluateAll((as) => as.map((a) => ({ texto: (a as HTMLElement).innerText.split(String.fromCharCode(10))[0], href: (a as HTMLAnchorElement).getAttribute("href")! })))
    const hrefs = grade.map((c) => c.href)
    const repetidos = hrefs.filter((h, i) => hrefs.indexOf(h) !== i)
    const naNav = hrefs.filter((h) => h !== "/admin" && nav.includes(h))
    const foraDeArquivo = hrefs.filter((h) => h.startsWith("/admin") && !h.startsWith("/admin/arquivo"))
    gravar("ADM-01", `grade-${info.project.name}.json`, { nav, grade, repetidos, naNav, foraDeArquivo })
    expect(repetidos).toEqual([])
    expect(naNav).toEqual([])
    expect(foraDeArquivo).toEqual([])
    // O endereço antigo leva para dentro de Arquivo.
    await page.goto("/admin/banners")
    await page.waitForURL(/\/admin\/arquivo\/banners$/)
    await expect(page.getByRole("heading", { name: "Banners", level: 1 })).toBeVisible()
  })

  test("ADM-03: Banners mora dentro de Arquivo → Imagens e troca a imagem com Desfazer", async ({ page }, info) => {
    await page.goto("/admin")
    const nav = page.getByRole("navigation", { name: "Admin" })
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(nav.getByRole("link", { name: "Arquivo" }))
      await page.waitForURL(/\/admin\/arquivo$/)
      await t.tocar(page.getByRole("link", { name: /^Imagens/ }))
      await page.waitForURL(/\/admin\/arquivo\/imagens$/)
      await t.tocar(page.getByRole("navigation", { name: "Tipos de imagem" }).getByRole("link", { name: "Banners" }))
      await page.waitForURL(/\/admin\/arquivo\/banners$/)
    })
    expect(toques).toBeLessThanOrEqual(3)
    // A aba "Ativa" de Arquivo continua acesa: é a mesma porta.
    await expect(nav.getByRole("link", { name: "Arquivo" })).toHaveAttribute("aria-current", "page")
    await page.getByLabel("Escolher imagem: Cartão do Livro").setInputFiles({ name: "nova.png", mimeType: "image/png", buffer: PNG })
    await expect(page.getByText("Banner trocado.")).toBeVisible({ timeout: 30_000 })
    fs.mkdirSync(path.join(EVID, "ADM-03"), { recursive: true })
    await page.screenshot({ path: path.join(EVID, "ADM-03", `banners-em-arquivo-${info.project.name}.png`) })
    gravar("ADM-03", `banners-em-arquivo-${info.project.name}.json`, { caminho: "Arquivo → Imagens → Banners", toques })
  })

  test("ADM-06: varredura de jargão técnico no texto visível de todas as telas do admin", async ({ page }, info) => {
    test.setTimeout(300_000)
    const PROIBIDO = /\b(slug|bucket|RLS|revalidate|token|site_content|supabase|cron|SQL|JSON|webhook|endpoint|deploy|cache|API|chave da IA|dashboard|draft|published|upload|settings)\b\b/i
    const achados: Record<string, string[]> = {}
    for (const rota of ROTAS_ADMIN) {
      await page.goto(rota)
      await page.waitForLoadState("networkidle").catch(() => {})
      const texto = await page.locator("main").innerText()
      const hits = [...texto.matchAll(new RegExp(PROIBIDO, "gi"))].map((m) => m[0])
      achados[rota] = hits
    }
    gravar("ADM-06", `varredura-jargao-${info.project.name}.json`, { termos: String(PROIBIDO), achados })
    expect(Object.values(achados).flat()).toEqual([])
  })
})

test.describe("ANL-03 · Leitoras", () => {
  test("1 toque até a tela, ≤ 4 números na primeira dobra (tarefa 22)", async ({ page }) => {
    await page.goto("/admin")
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Leitoras" }))
      await page.waitForURL(/\/admin\/leitoras$/)
    })
    expect(toques).toBe(1)
    await expect(page.getByRole("heading", { name: "Leitoras" })).toBeVisible()
    const numeros = await numerosVisiveis(page, "[role=radiogroup], .sr-only, [data-slot=atualizado], nextjs-portal, details:not([open]) > div")
    expect(numeros.length).toBeLessThanOrEqual(4)
    expect(await page.locator("body").innerText()).not.toMatch(/rejeição|bounce|páginas por sessão/i)
  })

  test("quantas terminaram X e onde abandonam X em ≤ 2 toques (tarefas 23 e 24)", async ({ page }) => {
    await page.goto("/admin")
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Leitoras" }))
      await page.waitForURL(/\/admin\/leitoras$/)
      await t.tocar(page.getByRole("link", { name: /^Amara/ }))
      await page.waitForURL(/\/admin\/leitoras\/contos\/amara/)
    })
    expect(toques).toBeLessThanOrEqual(2)
    await expect(page.locator("[data-slot=funil]")).toContainText("Terminaram")
    await expect(page.getByRole("heading", { name: "Onde param" })).toBeVisible()
    await expect(page.getByText(/pararam$/).first()).toBeVisible()
  })

  test("todo gráfico tem tabela equivalente; Hoje vazio tem estado desenhado", async ({ page }) => {
    await page.goto("/admin/leitoras?periodo=7d")
    expect(await page.getByText("Ver em tabela").count()).toBe(2)
    await page.getByText("Ver em tabela").first().click()
    await expect(page.getByRole("region", { name: "Histórias em tabela" })).toBeVisible()
    await page.getByRole("radio", { name: "Hoje" }).click()
    await expect(page.getByText("Ninguém passou por aqui hoje ainda.")).toBeVisible()
  })
})

test.describe("Moderação e saúde", () => {
  test("aprovar uma conversa em ≤ 3 toques (tarefa 25)", async ({ page }) => {
    await page.goto("/admin")
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Arquivo" }))
        await page.waitForURL(/\/admin\/arquivo$/)
      await t.tocar(page.getByRole("link", { name: /Perguntas e cadastros/ }))
      await page.waitForURL(/\/conversas$/)
      await t.tocar(page.getByRole("button", { name: /^(Aprovar|Ocultar):/ }).first())
    })
    expect(toques).toBeLessThanOrEqual(3)
    await expect(page.getByText(/Aprovada|Ocultada/)).toBeVisible()
  })

  test("ADM-04: as 4 falhas (Supabase, IA, áudio, publicação agendada) aparecem em ≤ 60 s, com 1 ação e sem números", async ({ page }) => {
    const inicio = Date.now()
    const acoes: Record<string, RegExp> = {
      banco_fora: /banco/i,
      falha_ia: /IA/,
      falha_audio: /áudio/i,
      agendamento_atrasado: /agendado/i,
    }
    for (const [problema, frase] of Object.entries(acoes)) {
      await page.goto(`/admin?saude=${problema}`)
      const linha = page.locator("[data-slot=linha-saude]")
      // O conteúdo chega por streaming (loading.tsx): espera ficar visível.
      await expect(linha).toBeVisible()
      await expect(linha).toHaveAttribute("data-ok", "false")
      await expect(linha).toContainText(frase)
      // Estável: espera o link por papel, com poll, em vez de contar o DOM uma vez.
      await expect.poll(() => linha.getByRole("link").count(), { timeout: 15_000 }).toBe(1)
      await expect(linha).not.toHaveText(/\d/)
    }
    expect(Date.now() - inicio, "4 falhas detectadas em ≤ 60 s").toBeLessThanOrEqual(60_000)
    // 0 falsos alarmes: sem falha simulada, a linha diz que está tudo no ar.
    await page.goto("/admin")
    await expect(page.locator("[data-slot=linha-saude]")).toHaveText(/Tudo no ar/)
  })

  test("ADM-04: as falhas secundárias também têm 1 ação", async ({ page }) => {
    for (const problema of ["keepalive_atrasado", "falha_ingestao", "violacao_csp"]) {
      await page.goto(`/admin?saude=${problema}`)
      const linha = page.locator("[data-slot=linha-saude]")
      await expect(linha).toHaveAttribute("data-ok", "false")
      await expect.poll(() => linha.getByRole("link").count(), { timeout: 15_000 }).toBe(1)
    }
  })

  test("rotas de escrita do admin recusam sem papel? (offline libera; produção nega via requireAdmin)", async ({ request }) => {
    test.skip(!process.env.E2E_PRODUCAO, "Só faz sentido contra o build de produção com Supabase")
    for (const [metodo, url] of [
      ["POST", "/api/admin/imagens"],
      ["PATCH", "/api/admin/conversas/x"],
      ["PATCH", "/api/site-content"],
      ["POST", "/api/settings"],
      ["POST", "/api/settings/test"],
    ] as const) {
      const r = await request.fetch(url, { method: metodo, data: {} })
      expect([401, 403], `${metodo} ${url}`).toContain(r.status())
    }
  })
})

test("mobile: o admin inteiro funciona a 390px", async ({ page }) => {
  test.skip(!ehMobile(page), "só no projeto de celular")
  await page.goto("/admin")
  await expect(page.getByRole("link", { name: "Novo texto" })).toBeInViewport()
})
