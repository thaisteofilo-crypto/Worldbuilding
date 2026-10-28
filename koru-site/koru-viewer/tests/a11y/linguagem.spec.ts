import { expect, test } from "@playwright/test"

import { ROTAS_ADMIN, ROTAS_LEITOR } from "./_rotas"

/*
 * HEU-05 · Linguagem humana em português do Brasil.
 * Varre o innerText de cada rota contra:
 *  - jargão em inglês e estados editoriais crus;
 *  - placeholders ("Lorem", "Em construção", marcador de proporção "2,66:1");
 *  - código e stack visíveis (undefined, [object Object], "Error:", HTTP 5xx);
 *  - rótulos sem acento (lista curta, rápida, em todo teste).
 * Ortografia pt-BR completa (nspell + dicionário VERO) nos rótulos: script
 * tests/a11y/ortografia.mjs, resultado em ux/evidencias/HEU-05/.
 * Erros forçados (rede, validação, permissão): mensagem em português, sem
 * código e com 1 ação.
 */

const PROIBIDOS: [string, RegExp][] = [
  ["jargão em inglês", /\b(draft|published|scheduled|archived|upload|dashboard|leads?|submit|loading|settings)\b/i],
  ["placeholder", /\b(lorem|ipsum|em construção|placeholder)\b/i],
  // Maiúsculas: "todo" é palavra do português.
  ["placeholder", /\b(TODO|FIXME)\b/],
  ["marcador de proporção", /\b\d+(,\d+)?:1\b/],
  ["código visível", /\bundefined\b|\[object Object\]|\bNaN\b|\bError:|\bat [\w.]+ \(|\b(HTTP|status|erro) ?5\d\d\b/],
  [
    "acentuação",
    /\b(Especie|Conexoes|Configuracoes|Publicacao|Conteudo|Audio|Musica|Historia|Nao|Voce|Pagina|Inicio|Titulo|Memoria|Sessao)\b/,
  ],
]

function proibidosEm(texto: string): string[] {
  return PROIBIDOS.flatMap(([nome, re]) => {
    const m = texto.match(re)
    return m ? [`${nome}: "${m[0]}"`] : []
  })
}

async function varrer(page: import("@playwright/test").Page, rota: string) {
  await page.goto(rota, { waitUntil: "domcontentloaded" })
  await page.waitForLoadState("networkidle").catch(() => {})
  const texto = await page.locator("body").innerText()
  expect(proibidosEm(texto), `${rota}`).toEqual([])
}

/** Mensagens de erro visíveis (alertas e avisos de erro). */
async function mensagensDeErro(page: import("@playwright/test").Page): Promise<string> {
  const alvo = page.locator('[role="alert"]:visible, [data-sonner-toast][data-type="error"]').first()
  await expect(alvo).toBeVisible({ timeout: 15_000 })
  // O aviso entra com animação: espera o texto aparecer.
  const ler = async () =>
    (await page.locator('[role="alert"]:visible, [data-sonner-toast][data-type="error"]').allTextContents()).join("\n").trim()
  await expect.poll(ler).not.toBe("")
  return ler()
}

/** Toda mensagem de erro em português, sem código, e com 1 ação (botão ou verbo de correção). */
function conferirErro(texto: string, contexto: string) {
  expect(proibidosEm(texto), contexto).toEqual([])
  expect(texto, contexto).not.toMatch(/\b[45]\d\d\b|failed|fetch|network|exception/i)
  expect(texto, contexto).toMatch(/tente|confira|escolha|escreva|cole|entre|volte|abra|espere|pergunte/i)
}

test.describe("HEU-05 · varredura de termos", () => {
  for (const rota of ROTAS_LEITOR) {
    test(`leitor ${rota}`, async ({ page }) => varrer(page, rota))
  }
  for (const rota of ROTAS_ADMIN) {
    test(`admin ${rota}`, async ({ page }) => {
      await page.goto("/admin")
      test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
      await varrer(page, rota)
    })
  }
})

test.describe("HEU-05 · erros forçados (rede, validação, permissão)", () => {
  test("rede: pergunta ao mundo sem conexão", async ({ page }) => {
    await page.goto("/perguntas-ao-mundo")
    await page.waitForLoadState("networkidle")
    await page.route("**/api/koru-chat", (r) => r.abort("internetdisconnected"))
    await page.getByLabel("Pergunte ao mundo").fill("De onde vem a luz?")
    await page.getByRole("button", { name: "Enviar" }).click()
    conferirErro(await mensagensDeErro(page), "rede · perguntas")
    await expect(page.getByRole("button", { name: "Tentar de novo" })).toBeVisible()
  })

  test("rede: 500 ao salvar a chave da IA", async ({ page }) => {
    await page.goto("/admin/arquivo/configuracoes")
    test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
    const campo = page.getByLabel("Nova chave da IA")
    test.skip(!(await campo.isVisible().catch(() => false)), "troca de chave desligada neste servidor")
    await page.waitForLoadState("networkidle")
    await page.route("**/api/settings", (r) =>
      r.request().method() === "POST" ? r.fulfill({ status: 500, body: "Internal Server Error" }) : r.fallback()
    )
    await campo.fill("sk-ant-teste")
    await page.getByRole("button", { name: "Salvar chave" }).click()
    conferirErro(await mensagensDeErro(page), "rede · configurações")
  })

  test("validação: entrar sem e-mail e título vazio", async ({ page }) => {
    await page.goto("/entrar")
    await page.waitForLoadState("networkidle")
    const entrar = page.getByRole("button", { name: "Entrar", exact: true })
    test.skip(!(await entrar.isVisible().catch(() => false)), "sem formulário de entrar neste servidor")
    await entrar.click()
    const erroCampo = page.locator('[aria-invalid="true"]').first()
    await expect(erroCampo).toBeVisible()
    const id = (await erroCampo.getAttribute("aria-describedby")) ?? ""
    const mensagem = (
      await Promise.all(id.split(/\s+/).filter(Boolean).map((i) => page.locator(`#${i}`).innerText().catch(() => "")))
    ).join(" ")
    conferirErro(mensagem, "validação · entrar")

    await page.goto("/admin/texto/novo")
    test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
    await page.waitForLoadState("networkidle")
    await page.getByLabel("Título").focus()
    await page.getByLabel("Título").blur()
    conferirErro(await page.getByText("Escreva um título para começar.").innerText(), "validação · novo texto")
  })

  test("permissão: API do admin sem papel responde em português, sem código", async ({ request }) => {
    const r = await request.post("/api/admin/conversas/inexistente", { data: { oculta: true }, failOnStatusCode: false })
    // Offline libera o admin; em produção sai 401/403. Nos dois, o corpo é humano.
    const corpo = (await r.json().catch(() => ({}))) as { error?: string }
    if (corpo.error) conferirErro(corpo.error, "permissão · api")
    if (r.status() === 401 || r.status() === 403) expect(corpo.error, "permissão sem mensagem").toBeTruthy()
  })

  test("estados editoriais crus nunca chegam à tela do editor", async ({ page }) => {
    await page.goto("/admin/texto/livro/01")
    test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
    await page.waitForLoadState("networkidle")
    const texto = await page.locator("body").innerText()
    expect(texto).not.toMatch(/\b(published|draft|scheduled|archived|saving|saved|error)\b/i)
  })
})
