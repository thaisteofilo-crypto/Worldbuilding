import { expect, test, type Page } from "@playwright/test"

import { esperarSemViolacoes } from "../_helpers/axe"
import { countTaps } from "../_helpers/count-taps"
import { excessoHorizontal, numerosVisiveis } from "../_helpers/measure"
import { ehMobile } from "../_helpers/viewports"

/*
 * P5 · Admin, manutenção e métricas. Roda contra KORU_OFFLINE=1 (o admin
 * abre sem login e grava na memória do processo, nunca em content/).
 * Critérios: ADM-01, ADM-02, ADM-03, ADM-04, AUD-04, ANL-03, HEU-03.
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
  "/admin/arquivo/imagens/capa",
  "/admin/arquivo/imagens/personagem",
  "/admin/arquivo/imagens/home",
  "/admin/arquivo/imagens/galeria",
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

test.describe("ADM-01 · 3 portas e entrada com 1 ação", () => {
  test("navegação com 3 itens, 1 botão primário e saúde visível ao entrar (tarefa 26)", async ({ page }) => {
    await page.goto("/admin")
    const itens = page.getByRole("navigation", { name: "Admin" }).getByRole("link")
    await expect(itens).toHaveText(["Escrever", "Leitoras", "Arquivo"])
    const primarios = await page.locator("main .bg-ink.text-paper:visible").count()
    expect(primarios).toBe(1)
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

  test("rotas órfãs saíram", async ({ page }) => {
    for (const rota of ["/admin/documents", "/admin/escrever", "/admin/login", "/admin/homepage", "/admin/publicacao"]) {
      const r = await page.goto(rota)
      expect(r?.status(), rota).toBe(404)
    }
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
        await t.tocar(page.getByRole("link", { name: new RegExp(rotulo) }))
        await page.waitForURL(new RegExp(`/imagens/${uso}`))
        const escolha = page.waitForEvent("filechooser")
        const alvo = page.locator("main li label").first()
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
      await t.tocar(page.getByRole("link", { name: /Perguntas ao mundo/ }))
      await page.waitForURL(/\/conversas$/)
      await t.tocar(page.getByRole("button", { name: /^(Aprovar|Ocultar):/ }).first())
    })
    expect(toques).toBeLessThanOrEqual(3)
    await expect(page.getByText(/Aprovada|Ocultada/)).toBeVisible()
  })

  test("ADM-04: cada falha simulada muda a linha com 1 ação e sem números", async ({ page }) => {
    for (const problema of ["banco_fora", "keepalive_atrasado", "falha_audio", "falha_ingestao", "violacao_csp"]) {
      await page.goto(`/admin?saude=${problema}`)
      const linha = page.locator("[data-slot=linha-saude]")
      // O conteúdo chega por streaming (loading.tsx): espera ficar visível.
      await expect(linha).toBeVisible()
      await expect(linha).toHaveAttribute("data-ok", "false")
      await expect(linha.locator("a[href]")).toHaveCount(1)
      expect(await linha.innerText()).not.toMatch(/\d/)
    }
    await page.goto("/admin")
    await expect(page.locator("[data-slot=linha-saude]")).toHaveText(/Tudo no ar/)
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
