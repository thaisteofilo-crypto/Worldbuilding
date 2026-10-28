import { expect, test, type Page } from "@playwright/test"

/*
 * HEU-03 · Prevenção de erros.
 * - Validação ao sair do campo (blur) em entrar, texto novo e configurações:
 *   a mensagem aparece ligada ao campo (aria-invalid + aria-describedby)
 *   antes de qualquer envio.
 * - Ações destrutivas: arquivar tem Desfazer; "Excluir para sempre" só
 *   existe em arquivados e pede confirmação nominal com foco em "Manter".
 * Roda contra o dev server em KORU_OFFLINE=1 (admin liberado).
 */

async function exigirAdmin(page: Page) {
  await page.goto("/admin")
  test.skip(new URL(page.url()).pathname === "/entrar", "admin exige login neste servidor")
}

async function erroNoBlur(page: Page, rotulo: string | RegExp, valor: string) {
  const campo = page.getByLabel(rotulo, { exact: typeof rotulo === "string" })
  await campo.fill("x")
  await campo.fill(valor)
  await campo.blur()
  await expect(campo).toHaveAttribute("aria-invalid", "true")
  const ids = (await campo.getAttribute("aria-describedby")) ?? ""
  const textos = await Promise.all(
    ids.split(/\s+/).filter(Boolean).map((id) => page.locator(`[id="${id}"]`).innerText().catch(() => ""))
  )
  expect(textos.join(" ").trim().length, "mensagem do erro ligada ao campo").toBeGreaterThan(0)
}

test.describe("HEU-03 · validação no blur", () => {
  test("entrar", async ({ page }) => {
    await page.goto("/entrar")
    test.skip(!(await page.getByLabel("Senha").isVisible().catch(() => false)), "sem formulário de entrar")
    await erroNoBlur(page, "E-mail", "leitora@")
    await erroNoBlur(page, "Senha", "")
  })

  test("texto novo", async ({ page }) => {
    await exigirAdmin(page)
    await page.goto("/admin/texto/novo")
    await erroNoBlur(page, "Título", "   ")
  })

  test("configurações", async ({ page }) => {
    await exigirAdmin(page)
    await page.goto("/admin/arquivo/configuracoes")
    const campo = page.getByLabel("Nova senha da IA")
    test.skip(!(await campo.isVisible().catch(() => false)), "trocar a chave só existe no computador de edição")
    await erroNoBlur(page, "Nova senha da IA", "chave-errada")
  })
})

test.describe("HEU-03 · ações destrutivas", () => {
  test("arquivar, desfazer e exclusão com confirmação nominal", async ({ page }, info) => {
    test.setTimeout(120_000)
    await exigirAdmin(page)
    const titulo = `Prevenção ${info.project.name} ${Date.now()}`
    await page.goto("/admin/texto/novo")
    await page.getByLabel("Título").fill(titulo)
    await page.getByRole("button", { name: "Criar rascunho" }).click()
    await page.waitForURL(/\/admin\/texto\/contos\//, { timeout: 45_000 })

    const barra = page.locator("[data-slot=barra-publicar]")
    const opcoes = () => barra.getByRole("button", { name: /^(Publicar|Opções)$/ })

    // Rascunho não oferece exclusão definitiva.
    await opcoes().click()
    await expect(page.getByRole("button", { name: "Excluir para sempre" })).toHaveCount(0)

    // Arquivar → aviso com Desfazer → volta ao estado anterior.
    await page.getByRole("button", { name: "Arquivar" }).click()
    await expect(barra).toContainText("Arquivado")
    await page.getByRole("button", { name: "Desfazer" }).click()
    await expect(barra).toContainText("Rascunho")

    // Arquivado: a exclusão pede confirmação com o nome e foca "Manter".
    await opcoes().click()
    await page.getByRole("button", { name: "Arquivar" }).click()
    await expect(barra).toContainText("Arquivado")
    await opcoes().click()
    await page.getByRole("button", { name: "Excluir para sempre" }).click()
    const dialogo = page.getByRole("alertdialog")
    await expect(dialogo).toContainText(titulo)
    await expect(dialogo.getByRole("button", { name: "Manter" })).toBeFocused()
    await expect(dialogo.getByRole("button", { name: `Excluir “${titulo}”` })).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialogo).toHaveCount(0)
    await expect(barra).toContainText("Arquivado")
  })
})
