import { expect, test, type Page } from "@playwright/test"

/*
 * PERF-03: os diálogos do leitor (menu, busca, sumário, glossário) ficam fora
 * do JS da primeira carga e baixam só na intenção. Prova em dois passos:
 * 1. nenhum script carregado até o fim da carga contém o código do Radix
 *    Dialog/Popover;
 * 2. o primeiro toque ainda abre o diálogo (o download não quebra o fluxo,
 *    e os ARIA do gatilho fechado batem com os do Radix).
 * Medido de verdade contra `next start` (E2E_BASE_URL=http://localhost:3300);
 * em `next dev` os chunks são outros, mas a regra vale igual.
 */

const MARCAS_RADIX = ["DismissableLayer", "createDialogScope", "createPopoverScope", "data-radix-focus-guard"]

async function scriptsComRadix(page: Page, caminho: string): Promise<string[]> {
  const corpos: Promise<{ url: string; texto: string }>[] = []
  page.on("response", (r) => {
    if (r.request().resourceType() === "script") corpos.push(r.text().then((texto) => ({ url: r.url(), texto })).catch(() => ({ url: r.url(), texto: "" })))
  })
  await page.goto(caminho, { waitUntil: "networkidle" })
  const todos = await Promise.all(corpos)
  return todos.filter((s) => MARCAS_RADIX.some((m) => s.texto.includes(m))).map((s) => s.url)
}

for (const rota of ["/", "/contos/amara", "/livro/01", "/biblia/parte-01"]) {
  test(`${rota}: primeira carga sem Radix Dialog/Popover`, async ({ page }) => {
    expect(await scriptsComRadix(page, rota)).toEqual([])
  })
}

test("menu: o primeiro toque baixa e abre o diálogo", async ({ page, isMobile }) => {
  test.skip(!isMobile, "o botão de menu só existe no celular no modo padrão")
  await page.goto("/", { waitUntil: "networkidle" })
  const botao = page.getByRole("button", { name: "Menu" })
  await expect(botao).toHaveAttribute("aria-expanded", "false")
  await expect(botao).toHaveAttribute("aria-haspopup", "dialog")
  await botao.click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.getByRole("dialog")).toBeHidden()
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused()
})

test("busca: o atalho baixa e abre o diálogo", async ({ page, isMobile }) => {
  test.skip(isMobile, "atalho de teclado")
  await page.goto("/", { waitUntil: "networkidle" })
  await page.keyboard.press("/")
  await expect(page.getByRole("dialog", { name: "Busca" })).toBeVisible()
})

test("glossário: o primeiro toque no termo baixa e abre o painel", async ({ page }) => {
  await page.goto("/biblia/parte-01", { waitUntil: "networkidle" })
  const termo = page.locator("[data-glossario-termo]").first()
  test.skip((await termo.count()) === 0, "texto sem termo marcado")
  await expect(termo).toHaveAttribute("aria-expanded", "false")
  await termo.click()
  await expect(page.getByRole("dialog")).toBeVisible()
  await expect(termo).toHaveAttribute("aria-expanded", "true")
})

test("sumário: o primeiro toque baixa e abre o sheet", async ({ page, isMobile }) => {
  test.skip(!isMobile, "o flutuante do sumário é só do celular")
  await page.goto("/contos/amara", { waitUntil: "networkidle" })
  const botao = page.locator("[data-slot='abrir-sumario']")
  await botao.click()
  await expect(page.getByRole("dialog")).toBeVisible()
})
