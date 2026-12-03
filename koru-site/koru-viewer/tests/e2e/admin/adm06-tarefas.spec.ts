import fs from "node:fs"
import path from "node:path"

import { expect, test, type Page } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"

/*
 * ADM-06: as 5 tarefas de configuração, cada uma em ≤4 toques a partir da
 * entrada do admin (/admin), sem consultar ajuda. Conta até o controle que
 * conclui a tarefa (o seletor de arquivo conta como 1 toque). Os campos de
 * texto salvam ao sair (Tab = 1 toque); o teste devolve o valor original.
 * Offline (KORU_OFFLINE=1): o admin abre sem sessão e grava só na memória.
 * Grava ../ux/evidencias/ADM-06/<projeto>_5-tarefas.json.
 * Rodar: E2E_BASE_URL=http://localhost:3200 npx playwright test adm06-tarefas --project=chromium-390 --workers=1
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const css = () => {
      const st = document.createElement("style")
      st.textContent = "nextjs-portal{display:none!important}"
      document.head.appendChild(st)
    }
    if (document.head) css()
    else document.addEventListener("DOMContentLoaded", css)
  })
})

const ESPERA = { timeout: 150_000 }
const nav = (page: Page, nome: string) => page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: nome })

test("ADM-06: 5 tarefas de configuração em ≤4 toques", async ({ page }, info) => {
  test.setTimeout(900_000)
  const resultado: { tarefa: string; caminho: string; toques: number }[] = []

  // 1. Trocar a imagem da home (slot-inicio): Arquivo → Trocar/Enviar imagem → arquivo.
  await page.goto("/admin", ESPERA)
  {
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(nav(page, "Arquivo"))
      const cartao = page.locator("li[data-banner='slot-inicio']")
      await expect(cartao).toBeVisible(ESPERA)
      const escolha = page.waitForEvent("filechooser")
      await t.tocar(cartao.getByRole("button", { name: /(Trocar|Enviar) imagem/ }))
      await escolha
    })
    resultado.push({ tarefa: "trocar imagem da home", caminho: "Arquivo → Trocar imagem → arquivo", toques: toques + 1 })
  }

  // 2. Mudar o título do site: Arquivo → Configurações → campo (Site abre aberto) → sair.
  await page.goto("/admin", ESPERA)
  {
    let original = ""
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(nav(page, "Arquivo"))
      await t.tocar(page.getByRole("link", { name: /Configurações/ }))
      const campo = page.getByLabel("Título do site")
      await expect(campo).toBeVisible(ESPERA)
      original = await campo.inputValue()
      await t.tocar(campo)
      await t.preencher(campo, `${original} ·`)
      await t.tecla(page, "Tab")
    })
    await expect(page.getByText("Título do site: salvo.")).toBeVisible({ timeout: 60_000 })
    const campo = page.getByLabel("Título do site")
    await campo.fill(original)
    await campo.press("Tab")
    resultado.push({ tarefa: "mudar título do site", caminho: "Arquivo → Configurações → campo → sair", toques })
  }

  // 3. Ligar/desligar perguntas ao mundo: Arquivo → Configurações → Perguntas ao mundo → interruptor.
  await page.goto("/admin", ESPERA)
  {
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(nav(page, "Arquivo"))
      await t.tocar(page.getByRole("link", { name: /Configurações/ }))
      await t.tocar(page.getByRole("button", { name: "Perguntas ao mundo" }))
      await t.tocar(page.getByRole("switch"))
    })
    await expect(page.getByText(/Perguntas ao mundo (ligadas|pausadas)\./)).toBeVisible({ timeout: 60_000 })
    await page.getByRole("button", { name: "Desfazer" }).last().click()
    resultado.push({ tarefa: "ligar/desligar perguntas ao mundo", caminho: "Arquivo → Configurações → Perguntas ao mundo → interruptor", toques })
  }

  // 4. Trocar o texto de abertura: Arquivo → Configurações → campo (Abertura abre aberta) → sair.
  await page.goto("/admin", ESPERA)
  {
    let original = ""
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(nav(page, "Arquivo"))
      await t.tocar(page.getByRole("link", { name: /Configurações/ }))
      const campo = page.getByLabel("Frase de abertura")
      await expect(campo).toBeVisible(ESPERA)
      original = await campo.inputValue()
      await t.tocar(campo)
      await t.preencher(campo, `${original}.`)
      await t.tecla(page, "Tab")
    })
    await expect(page.getByText("Frase de abertura: salvo.")).toBeVisible({ timeout: 60_000 })
    const campo = page.getByLabel("Frase de abertura")
    await campo.fill(original)
    await campo.press("Tab")
    resultado.push({ tarefa: "trocar texto de abertura", caminho: "Arquivo → Configurações → campo → sair", toques })
  }

  // 5. Subir um áudio: Escrever (entrada) → texto → atalho Áudio → Escolher áudio → arquivo.
  await page.goto("/admin", ESPERA)
  {
    const { toques } = await countTaps(page, async (t) => {
      await t.tocar(page.locator("#textos a[href^='/admin/texto/']").first())
      await t.tocar(page.getByRole("navigation", { name: "Partes do texto" }).getByRole("link", { name: "Áudio" }))
      const escolha = page.waitForEvent("filechooser")
      await t.tocar(page.locator("#audio").getByRole("button", { name: /Escolher (áudio|outro arquivo)/ }).first())
      await escolha
    })
    resultado.push({ tarefa: "subir áudio", caminho: "texto → Áudio → Escolher áudio → arquivo", toques: toques + 1 })
  }

  const dir = path.resolve(__dirname, "../../../../ux/evidencias/ADM-06")
  fs.mkdirSync(dir, { recursive: true })
  fs.writeFileSync(
    path.join(dir, `${info.project.name}_5-tarefas.json`),
    JSON.stringify({ quando: new Date().toISOString(), limite: 4, resultado }, null, 2) + "\n"
  )
  for (const r of resultado) expect(r.toques, r.tarefa).toBeLessThanOrEqual(4)
})
