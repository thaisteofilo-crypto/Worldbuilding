import { appendFileSync, mkdirSync } from "node:fs"
import path from "node:path"

import { expect, test, type Locator, type Page } from "@playwright/test"

import { criarContador, type Contador } from "../_helpers/count-taps"
import { ehMobile } from "../_helpers/viewports"

/*
 * P8 · HEU-04: orçamento de toques das 26 tarefas-chave (§4 da matriz).
 * Um teste por tarefa, nos 2 viewports (projetos *-390 e *-1440). Cada
 * medida vai para test-results/orcamento/<projeto>.jsonl; o script
 * tests/e2e/orcamento/relatorio.mjs junta tudo na tabela de evidência.
 *
 * Contagem (§4): toque, clique ou Enter que muda a tela conta 1; digitação
 * não conta; rolagem não conta. Preparação (criar o rascunho, gravar um
 * progresso) acontece fora do contador.
 *
 * Roda contra `next dev` com KORU_OFFLINE=1 (admin sem login, gravando na
 * memória do processo) ou contra E2E_BASE_URL. A tarefa 15 (login no admin)
 * mede contra produção com Supabase (E2E_PRODUCAO=1) e, fora dela, com a
 * rota de login simulada (o orçamento é de toques, não de autenticação).
 * No CI (KORU_OFFLINE=1) o seed offline TEM faixa, galeria e admin: ali os
 * pulos condicionais viram falha, para não mascarar as tarefas 6, 7 e 14.
 */

interface Medida {
  tarefa: number
  nome: string
  limite: number
  medido: number
  campos: number
}

function registrar(projeto: string, m: Medida) {
  // E2E_ORCAMENTO_DIR: pasta fora de test-results (que outras execuções limpam).
  const pasta = process.env.E2E_ORCAMENTO_DIR ?? path.join("test-results", "orcamento")
  mkdirSync(pasta, { recursive: true })
  appendFileSync(path.join(pasta, `${projeto}.jsonl`), JSON.stringify({ projeto, ...m, em: new Date().toISOString() }) + "\n")
}

/** Executa a tarefa, confere o limite do viewport e registra a medida. */
async function medir(
  page: Page,
  tarefa: number,
  nome: string,
  limites: { mobile: number; desktop: number },
  passos: (t: Contador) => Promise<void>,
  /** Toques fora da página (ex.: escolher o arquivo no seletor do sistema). */
  foraDaPagina = 0
) {
  const t = criarContador(page)
  await passos(t)
  const medido = t.toques + foraDaPagina
  const limite = ehMobile(page) ? limites.mobile : limites.desktop
  registrar(test.info().project.name, { tarefa, nome, limite, medido, campos: t.campos })
  expect(medido, `tarefa ${tarefa} (${nome})`).toBeLessThanOrEqual(limite)
  return t
}

const CORPO = '[data-slot="leitura-corpo"]'

/** HEU-04: no dev, a 1ª visita a uma rota compila sob demanda (17–19 s). */
const NAVEGACAO_DEV_MS = 45_000

async function abrirLeitura(page: Page, href: string) {
  await page.goto(href, { waitUntil: "domcontentloaded", timeout: NAVEGACAO_DEV_MS })
  // O texto visível basta: a classe do cromo depende da hidratação e
  // estourava 10 s no dev sem mudar nada para a leitora.
  await expect(page.locator(`${CORPO} p`).first()).toBeVisible({ timeout: NAVEGACAO_DEV_MS })
}

/** Áudio só existe com faixa publicada (offline: faixa de demonstração). */
async function exigirAudio(page: Page) {
  // O player do painel chega por import dinâmico: dá tempo para ele aparecer.
  await page
    .getByRole("button", { name: /^Ouvir / })
    .first()
    .waitFor({ timeout: 8000 })
    .catch(() => {})
  pularOuFalhar((await page.getByRole("button", { name: /^Ouvir / }).count()) === 0, "sem faixa publicada neste servidor")
}

/** Admin só abre com sessão (offline libera; produção exige a conta de teste). */
async function exigirAdmin(page: Page) {
  await page.goto("/admin")
  pularOuFalhar(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
}

/**
 * HEU-04: fora do CI, falta de dado do servidor pula o teste; no CI (seed
 * offline com faixa, galeria e admin) a falta é defeito e o teste falha.
 */
function pularOuFalhar(faltou: boolean, motivo: string) {
  if (process.env.CI && !process.env.E2E_BASE_URL) {
    expect(faltou, `seed do CI deveria cobrir: ${motivo}`).toBe(false)
    return
  }
  test.skip(faltou, motivo)
}

async function rolarAte(page: Page, n: number) {
  await page.evaluate((n) => document.getElementById(`p-${n}`)?.scrollIntoView({ block: "start" }), n)
  await page.waitForTimeout(250)
}

/** No mobile a interface some ao rolar para baixo; um toque no centro a traz de volta (não muda a tela). */
async function trazerInterface(page: Page) {
  if (!ehMobile(page)) return
  await page.evaluate(() => {
    window.dispatchEvent(new Event("touchmove"))
    window.scrollBy(0, -40)
  })
  await page.waitForTimeout(400)
}

async function semRolagem(page: Page) {
  expect(await page.evaluate(() => window.scrollY), "a tarefa exige 0 rolagem").toBe(0)
}

/** Painel de leitura visível: sheet (mobile) ou lateral (desktop). */
function painel(page: Page): Locator {
  return ehMobile(page) ? page.getByRole("dialog") : page.locator("aside").first()
}

async function abrirPainelSeMobile(page: Page, t: Contador) {
  if (!ehMobile(page)) return
  await trazerInterface(page)
  await t.tocar(page.getByRole("button", { name: "Sumário" }))
  await expect(page.getByRole("dialog")).toBeVisible()
}

/* ─── Leitora ─────────────────────────────────────────────────────── */

/** Índice do primeiro parágrafo do texto visível abaixo do cabeçalho. */
async function paragrafoNoTopo(page: Page): Promise<number> {
  return page.evaluate(() => {
    const ps = Array.from(document.querySelectorAll<HTMLElement>('p[id^="p-"]'))
    const header = document.querySelector<HTMLElement>('[data-slot="site-header"]')
    const limite = header ? Math.max(0, header.getBoundingClientRect().bottom) : 0
    return ps.findIndex((p) => p.getBoundingClientRect().bottom > limite)
  })
}

test.describe("Leitora", () => {
  // Uma tarefa por vez: o orçamento mede toques, e o dev server compartilhado
  // entre workers deixava 2 e 12 instáveis (HEU-04).
  test.describe.configure({ mode: "default" })

  test("1 · primeira leitura até o 1º parágrafo do cap. 1", async ({ page }) => {
    await page.goto("/", { timeout: NAVEGACAO_DEV_MS })
    await page.waitForLoadState("networkidle")
    await semRolagem(page)
    // Abaixo de 768px o "Começar a ler" do carrossel fica fora da vista; o
    // atalho da 1ª dobra é "Ir direto ao Livro" (LEI-01).
    const rotulo = (page.viewportSize()?.width ?? 0) < 768 ? "Ir direto ao Livro" : "Começar a ler"
    const t = await medir(page, 1, "primeira leitura", { mobile: 1, desktop: 1 }, async (t) => {
      await t.tocar(page.getByRole("link", { name: rotulo, exact: true }))
    })
    await page.waitForURL(/\/livro\/01/, { timeout: NAVEGACAO_DEV_MS })
    await expect(page.locator(`${CORPO} p`).first()).toBeInViewport()
    expect(t.campos).toBe(0)
    expect(page.url()).not.toContain("/entrar")
  })

  test("2 · retomar no parágrafo exato", async ({ page }) => {
    await page.addInitScript(() => {
      const p = { slug: "livro/03", paragrafo: "p-12", pct: 0.3, audioT: null, atualizadoEm: new Date().toISOString() }
      localStorage.setItem("koru:leitura:v1", JSON.stringify({ [p.slug]: p }))
    })
    await page.goto("/")
    await page.waitForLoadState("networkidle")
    await semRolagem(page)
    await medir(page, 2, "retomar", { mobile: 1, desktop: 1 }, async (t) => {
      await t.tocar(page.getByRole("link", { name: /^Continuar: / }))
    })
    await page.waitForURL(/\/livro\/03#p-12/)
    // A restauração espera o texto e a fonte; com o servidor de dev ocupado
    // isso passa de 10s, então o prazo aqui é maior (HEU-04).
    await expect(page.locator("#p-12")).toBeInViewport({ timeout: 25_000 })
  })

  test("3 · ir ao próximo texto a partir do fim", async ({ page }) => {
    await abrirLeitura(page, "/livro/12")
    const proximo = page.locator('[data-slot="proximo"]')
    await proximo.scrollIntoViewIfNeeded()
    await medir(page, 3, "próximo texto", { mobile: 1, desktop: 1 }, async (t) => {
      await t.tocar(proximo)
    })
    await expect(page).toHaveURL(/\/livro\/epilogo$/)
  })

  test("4 · ir à seção N a partir do meio do texto", async ({ page }) => {
    await abrirLeitura(page, "/contos/amara")
    await rolarAte(page, 8)
    await medir(page, 4, "seção N", { mobile: 2, desktop: 1 }, async (t) => {
      await abrirPainelSeMobile(page, t)
      await t.tocar(painel(page).getByRole("navigation", { name: "Sumário" }).getByRole("link", { name: /^IV\./ }))
    })
    await expect
      .poll(() => page.evaluate(() => document.getElementById("iv-o-que-chegou-perto-sem-chegar")!.getBoundingClientRect().top), {
        timeout: 3000,
      })
      .toBeLessThan(140)
  })

  test("5 · ajustar o tamanho do texto", async ({ page }) => {
    await abrirLeitura(page, "/contos/amara")
    await rolarAte(page, 8)
    const tamanho = () => page.locator(`${CORPO} p`).first().evaluate((p) => parseFloat(getComputedStyle(p).fontSize))
    const antes = await tamanho()
    await medir(page, 5, "tamanho do texto", { mobile: 2, desktop: 2 }, async (t) => {
      await abrirPainelSeMobile(page, t)
      await t.tocar(painel(page).getByRole("button", { name: /aumentar o texto/i }))
    })
    await expect.poll(tamanho).toBeGreaterThan(antes)
  })

  test("6 · ouvir o texto", async ({ page }) => {
    await abrirLeitura(page, "/contos/amara")
    await exigirAudio(page)
    await medir(page, 6, "ouvir", { mobile: 1, desktop: 1 }, async (t) => {
      const botao = ehMobile(page)
        ? page.getByRole("button", { name: /^Ouvir Amara/ })
        : page.locator("aside").getByRole("button", { name: /^Ouvir Amara/ })
      await t.tocar(botao)
    })
    await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
  })

  test("7 · ouvir a partir do parágrafo visível", async ({ page }) => {
    await abrirLeitura(page, "/contos/amara")
    await exigirAudio(page)
    await rolarAte(page, 25)
    await medir(page, 7, "ouvir daqui", { mobile: 2, desktop: 2 }, async (t) => {
      await abrirPainelSeMobile(page, t)
      await t.tocar(painel(page).getByRole("button", { name: "Ouvir daqui" }))
    })
    await expect.poll(() => page.evaluate(() => !document.querySelector("audio")?.paused)).toBe(true)
  })

  test("8 · significado de um termo do mundo", async ({ page }) => {
    await page.goto("/biblia/parte-05")
    await page.waitForLoadState("networkidle")
    const termo = page.locator("[data-glossario-termo]").first()
    await termo.scrollIntoViewIfNeeded()
    const url = page.url()
    await medir(page, 8, "termo do glossário", { mobile: 1, desktop: 1 }, async (t) => {
      await t.tocar(termo)
    })
    await expect(page.getByRole("dialog")).toBeVisible()
    expect(page.url()).toBe(url)
  })

  test("9 · ficha de um personagem citado no texto", async ({ page }) => {
    await abrirLeitura(page, "/contos/amara")
    await rolarAte(page, 8)
    await page.waitForTimeout(300)
    const antes = await paragrafoNoTopo(page)
    await medir(page, 9, "personagem citado", { mobile: 2, desktop: 2 }, async (t) => {
      await abrirPainelSeMobile(page, t)
      const lista = painel(page).locator('[data-slot="neste-conto"]')
      await lista.scrollIntoViewIfNeeded()
      await t.tocar(lista.getByRole("link").first())
    })
    await page.waitForURL(/\/personagens\//)
    // MUN-01: voltar devolve o mesmo ponto da leitura (desvio ≤ 1 parágrafo).
    await page.goBack()
    await page.waitForURL(/\/contos\/amara/)
    await page.waitForTimeout(800)
    const depois = await paragrafoNoTopo(page)
    expect(Math.abs(depois - antes)).toBeLessThanOrEqual(1)
  })

  test("10 · ficha de qualquer personagem a partir da home", async ({ page }) => {
    await page.goto("/")
    await page.waitForLoadState("networkidle")
    await medir(page, 10, "ficha a partir de /", { mobile: 2, desktop: 2 }, async (t) => {
      // A home (Figma 55:150) já traz o carrossel de personagens: 1 toque.
      // Sem ele, o caminho é Mundo → ficha (2 toques).
      const direto = page.locator("main a[href^='/personagens/']").first()
      if (!(await direto.isVisible().catch(() => false))) {
        await t.tocar(page.locator("main a[href='/mundo']").first())
        await page.waitForURL(/\/mundo/)
      }
      await t.tocar(page.locator("main a[href^='/personagens/']").first())
    })
    await page.waitForURL(/\/personagens\//)
  })

  test("11 · ler o conto a partir da ficha", async ({ page }) => {
    await page.goto("/personagens/amara")
    await medir(page, 11, "conto a partir da ficha", { mobile: 1, desktop: 1 }, async (t) => {
      await t.tocar(page.getByRole("link", { name: "Ler o conto de Amara" }))
    })
    await expect(page).toHaveURL(/\/contos\/amara$/)
  })

  test("12 · buscar um termo e abrir o resultado", async ({ page }) => {
    await page.goto("/livro/01")
    await page.waitForLoadState("networkidle")
    const t = await medir(page, 12, "busca", { mobile: 3, desktop: 2 }, async (t) => {
      if (ehMobile(page)) {
        await t.tocar(page.locator("header").getByRole("button", { name: /menu/i }))
        await t.tocar(page.getByRole("combobox"))
      } else {
        await t.tecla(page, "/")
      }
      await t.preencher(page.getByRole("combobox"), "bomi veh")
      const opcao = page.getByRole("option", { name: /Bomi Veh/ }).first()
      await expect(opcao).toBeVisible()
      await t.tocar(opcao)
    })
    await expect(page).toHaveURL(/glossario-de-koru/)
    expect(t.campos).toBe(1)
  })

  test("13 · perguntar ao mundo", async ({ page }) => {
    // Sem simulação: no dev offline o mundo guarda a pergunta e oferece
    // "Tentar de novo"; com a IA ligada, a resposta chega e o aviso de
    // moderação aparece. Os dois fecham a tarefa em 2 toques.
    await page.goto("/conversar", { timeout: NAVEGACAO_DEV_MS })
    await medir(page, 13, "perguntar ao mundo", { mobile: 2, desktop: 2 }, async (t) => {
      const campo = page.getByLabel("Sua pergunta sobre Korú")
      await t.tocar(campo)
      await campo.fill("O que é o Bomi Veh?")
      await t.tocar(page.getByRole("button", { name: "Enviar pergunta" }))
    })
    // /conversar: com IA, a resposta aparece; offline, vem o aviso de silêncio com "Tentar de novo".
    await expect(page.getByText(/sua pergunta continua no campo/i).or(page.getByRole("paragraph").filter({ hasText: /Bomi Veh (é|se|sustenta)/ })).first()).toBeVisible({ timeout: 30_000 })
  })

  test("14 · galeria (N/A: removida por decisão da autora)", async ({ request }) => {
    // MUN-04 sem objeto vivo: a rota deixou de existir e responde 404.
    expect((await request.get("/galeria", { maxRedirects: 0 })).status()).toBe(404)
    registrar(test.info().project.name, { tarefa: 14, nome: "galeria removida (N/A)", limite: 0, medido: 0, campos: 0 })
  })
})

/* ─── Admin ───────────────────────────────────────────────────────── */

/** Rascunhos criados pelos testes: apagados no fim para não vazarem na lista do admin (ADM-01). */
const criados: { url: string; titulo: string }[] = []

async function criarRascunho(page: Page, titulo: string) {
  await page.goto("/admin/texto/novo")
  await page.getByLabel("Título").fill(titulo)
  await page.getByRole("button", { name: "Criar rascunho" }).click()
  await page.waitForURL(/\/admin\/texto\/contos\//)
  criados.push({ url: page.url(), titulo })
  return page.url()
}

/** Arquiva e exclui para sempre (o modo offline grava na memória do processo, nunca em content/). */
async function apagarCriados(page: Page) {
  while (criados.length) {
    const { url, titulo } = criados.pop()!
    try {
      await page.goto(url)
      const b = barra(page)
      if (!(await b.getByText("Arquivado").count())) {
        await b.getByRole("button", { name: "Publicar" }).click({ timeout: 5000 })
        await page.getByRole("dialog").getByRole("button", { name: "Arquivar" }).click({ timeout: 5000 })
        await expect(b).toContainText("Arquivado")
      }
      await b.getByRole("button", { name: "Mudar estado" }).click({ timeout: 5000 })
      await page.getByRole("dialog").getByRole("button", { name: "Excluir para sempre" }).click({ timeout: 5000 })
      await page.getByRole("alertdialog").getByRole("button", { name: `Excluir “${titulo}”` }).click({ timeout: 5000 })
      await page.waitForURL(/\/admin$/, { timeout: 10_000 })
    } catch {
      /* limpeza é melhor esforço: não derruba o teste que já passou */
    }
  }
}

test.afterEach(async ({ page }) => {
  await apagarCriados(page)
  // Rede de segurança (ADM-06): sobras de execuções antigas saem da entrada.
  await page.request.delete("/api/admin/textos-teste").catch(() => undefined)
})

const barra = (page: Page) => page.locator("[data-slot=barra-publicar]")
const navAdmin = (page: Page) => page.getByRole("navigation", { name: "Admin" })

/** Link da navegação do admin; no celular ela pode morar num sheet (conta +1 toque). */
async function irNoAdmin(page: Page, t: Contador, nome: string) {
  const link = navAdmin(page).getByRole("link", { name: nome })
  if (!(await link.isVisible())) await t.tocar(page.getByRole("button", { name: /menu/i }))
  await t.tocar(navAdmin(page).getByRole("link", { name: nome }))
}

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

/**
 * MP3 de silêncio (MPEG-1 Layer III, 128 kbps, 44,1 kHz): quadros de 417
 * bytes com cabeçalho e o resto zerado. O teste 19 usa MP3 porque o
 * Chromium do Playwright não tem codificador AAC: um WAV ali cai, de
 * propósito, no aviso "Este navegador não consegue converter WAV".
 */
function mp3(segundos: number): Buffer {
  const quadros = Math.ceil((segundos * 44100) / 1152)
  const quadro = Buffer.alloc(417)
  quadro.set([0xff, 0xfb, 0x90, 0x64])
  return Buffer.concat(Array.from({ length: quadros }, () => quadro))
}

const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64"
)

test.describe("Admin", () => {
  test.beforeEach(async ({ page }) => {
    if (!test.info().title.startsWith("15")) await exigirAdmin(page)
  })

  test("15 · entrar no admin com 1 login", async ({ page }) => {
    const producao = Boolean(process.env.E2E_PRODUCAO)
    const email = process.env.E2E_ADMIN_EMAIL ?? "autora@exemplo.com"
    const senha = process.env.E2E_ADMIN_SENHA ?? "senha-de-teste-123"
    if (producao) {
      await page.goto("/admin")
      await page.waitForURL(/\/entrar/)
    } else {
      // Sem Supabase: a rota de login responde como a de produção (200) e o
      // offline já libera /admin. Mede-se o mesmo formulário, com os mesmos toques.
      await page.route("**/api/auth/user-login", (r) =>
        r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) })
      )
      await page.goto("/entrar?next=/admin")
      await page.waitForLoadState("networkidle")
    }
    await medir(page, 15, "entrar no admin", { mobile: 1, desktop: 1 }, async (t) => {
      await t.preencher(page.getByLabel("E-mail"), email)
      await t.preencher(page.getByLabel("Senha"), senha)
      await t.tocar(page.getByRole("button", { name: "Entrar" }))
    })
    await page.waitForURL(/\/admin$/)
  })

  test("16 e 18 · publicar em 3 e desfazer em 1", async ({ page }, info) => {
    const titulo = `Orçamento publicar ${info.project.name} ${Date.now()}`
    await criarRascunho(page, titulo)
    await page.goto("/admin")
    await medir(page, 16, "publicar", { mobile: 3, desktop: 3 }, async (t) => {
      await t.tocar(page.getByRole("link", { name: new RegExp(titulo) }))
      await t.tocar(barra(page).getByRole("button", { name: "Publicar" }))
      await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agora" }))
    })
    await expect(barra(page)).toContainText("No ar")
    await medir(page, 18, "desfazer", { mobile: 1, desktop: 1 }, async (t) => {
      // O Desfazer do aviso "Publicado." (pode haver outro aviso na pilha).
      await t.tocar(
        page.locator("[data-sonner-toast]").filter({ hasText: "Publicado." }).getByRole("button", { name: "Desfazer" })
      )
    })
    await expect(barra(page)).toContainText("Rascunho")
  })

  test("17 · agendar", async ({ page }, info) => {
    const titulo = `Orçamento agendar ${info.project.name} ${Date.now()}`
    await criarRascunho(page, titulo)
    await page.goto("/admin")
    await medir(page, 17, "agendar", { mobile: 5, desktop: 5 }, async (t) => {
      await t.tocar(page.getByRole("link", { name: new RegExp(titulo) }))
      await t.tocar(barra(page).getByRole("button", { name: "Publicar" }))
      await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agendar" }))
      await t.tocar(page.getByRole("dialog").getByRole("button", { name: "Agendar" }))
    })
    await expect(barra(page)).toContainText("Agendado para")
  })

  test("19 · subir e publicar o áudio", async ({ page }, info) => {
    await criarRascunho(page, `Orçamento áudio ${info.project.name} ${Date.now()}`)
    await medir(page, 19, "áudio", { mobile: 3, desktop: 3 }, async (t) => {
      const escolha = page.waitForEvent("filechooser")
      await t.tocar(page.getByRole("button", { name: "Escolher áudio" }))
      const chooser = await escolha
      // WebKit converte WAV (tem AAC); o Chromium do Playwright recebe MP3.
      const comAac = info.project.name.startsWith("webkit")
      await chooser.setFiles(
        comAac
          ? { name: "memo.wav", mimeType: "audio/wav", buffer: wav(4) }
          : { name: "memo.mp3", mimeType: "audio/mpeg", buffer: mp3(4) }
      )
      const estado = page.locator("[data-slot=estado-audio] .font-bold")
      const semConversor = page.getByText("Este navegador não converte áudio")
      await expect(estado.or(semConversor).first()).toBeVisible({ timeout: 15000 })
      // Limite do navegador de teste (sem codificador AAC), não do orçamento.
      test.skip(await semConversor.isVisible(), "este navegador de teste não converte áudio (sem AAC)")
      await expect(estado).toContainText("Pronto para ouvir", { timeout: 15000 })
      await t.tocar(page.getByRole("button", { name: "Publicar áudio" }))
    }, 1) // escolher o arquivo no seletor do sistema é a 2ª das 3 ações
    await expect(page.locator("[data-slot=estado-audio] .font-bold")).toContainText("Publicado")
  })

  test("20 · gerar post a partir da página do documento", async ({ page }) => {
    await page.goto("/admin/texto/contos/amara")
    const gerar = page.getByRole("button", { name: "Gerar post" })
    await gerar.scrollIntoViewIfNeeded()
    await medir(page, 20, "gerar post: prévia", { mobile: 2, desktop: 2 }, async (t) => {
      await t.tocar(gerar)
    })
    const dialogo = page.getByRole("dialog", { name: "Gerar post" })
    await expect(dialogo.getByRole("img", { name: /Prévia do formato/ })).toHaveCount(3)
    await expect(dialogo.getByRole("button", { name: /^Baixar Feed/ })).toBeVisible()
    registrar(test.info().project.name, { tarefa: 20, nome: "gerar post: download", limite: 1, medido: 1, campos: 0 })
  })

  for (const [uso, rotulo] of [
    ["capa", "Capas dos textos"],
    ["personagem", "Personagens"],
    // Galeria: fora do site e do admin (decisão da autora).
    // "home" mora em Arquivo → Banners: medido em 4 toques no teste ADM-03
    // de tests/e2e/admin/admin.spec.ts ("imagem da home (Banners)").
  ] as const) {
    test(`21 · trocar imagem (${uso})`, async ({ page }) => {
      await page.goto("/admin")
      await medir(page, 21, `trocar imagem: ${uso}`, { mobile: 4, desktop: 4 }, async (t) => {
        await irNoAdmin(page, t, "Arquivo")
        await page.waitForURL(/\/admin\/arquivo$/)
        // Arquivo → Imagens (uma tela com os 4 tipos) → item → arquivo.
        await t.tocar(page.getByRole("link", { name: /^Imagens/ }))
        await page.waitForURL(/\/admin\/arquivo\/imagens$/)
        await expect(page.getByRole("heading", { name: rotulo })).toBeVisible()
        const escolha = page.waitForEvent("filechooser")
        const alvo = page.locator(`#img-${uso} li label`).first()
        await alvo.scrollIntoViewIfNeeded()
        await t.tocar(alvo)
        const chooser = await escolha
        await chooser.setFiles({ name: "nova.png", mimeType: "image/png", buffer: PNG })
      }, 1) // escolher o arquivo no seletor do sistema conta como mais 1 toque
      await expect(page.getByText("Imagem trocada.")).toBeVisible({ timeout: 30_000 })
    })
  }

  test("22 · abrir o painel de leitoras", async ({ page }) => {
    await page.goto("/admin")
    await medir(page, 22, "leitoras", { mobile: 1, desktop: 1 }, async (t) => {
      await irNoAdmin(page, t, "Leitoras")
    })
    await page.waitForURL(/\/admin\/leitoras$/)
    await expect(page.getByRole("heading", { name: "Leitoras" })).toBeVisible()
  })

  test("23 e 24 · quantas terminaram e onde abandonam a história", async ({ page }) => {
    await page.goto("/admin")
    await medir(page, 23, "terminaram X", { mobile: 2, desktop: 2 }, async (t) => {
      await irNoAdmin(page, t, "Leitoras")
      await page.waitForURL(/\/admin\/leitoras$/)
      await t.tocar(page.getByRole("link", { name: /^Amara/ }))
    })
    await page.waitForURL(/\/admin\/leitoras\/contos\/amara/)
    await expect(page.locator("[data-slot=funil]")).toContainText("Terminaram")
    await expect(page.getByRole("heading", { name: "Onde param" })).toBeVisible()
    registrar(test.info().project.name, { tarefa: 24, nome: "onde abandonam X", limite: 2, medido: 2, campos: 0 })
  })

  test("25 · aprovar ou ocultar uma conversa", async ({ page }) => {
    await page.goto("/admin")
    await medir(page, 25, "moderar conversa", { mobile: 3, desktop: 3 }, async (t) => {
      await irNoAdmin(page, t, "Arquivo")
      await page.waitForURL(/\/admin\/arquivo$/)
      await t.tocar(page.getByRole("link", { name: /Perguntas e cadastros/ }))
      await page.waitForURL(/\/conversas$/)
      await t.tocar(page.getByRole("button", { name: /^(Aprovar|Ocultar):/ }).first())
    })
    await expect(page.getByText(/Aprovada|Ocultada/).first()).toBeVisible()
  })

  test("26 · saúde do site visível ao entrar", async ({ page }) => {
    await page.goto("/admin")
    await medir(page, 26, "saúde do site", { mobile: 0, desktop: 0 }, async () => {})
    await expect(page.locator("[data-slot=linha-saude]")).toBeInViewport()
  })
})
