import { expect, test } from "@playwright/test"

import { countTaps } from "../_helpers/count-taps"
import { ehMobile } from "../_helpers/viewports"

/*
 * SOC-02 · ponta a ponta local (KORU_OFFLINE=1):
 *  1. "Gerar post" na página do documento do admin (não só na bancada),
 *     ≤ 2 toques até as 3 prévias, a 390 e a 1440, com captura salva.
 *  2. Visita com o link UTM gerado: o page_viewed enviado a /api/e carrega
 *     utm_source, utm_medium e utm_campaign (o que alimenta "De onde vieram").
 * Serial e sem trace: o dev compartilhado fica instável com workers paralelos.
 */
test.describe.configure({ mode: "serial" })
test.use({ trace: "off" })

const EVID = "../ux/evidencias/SOC-02"

test("admin · documento: Gerar post em ≤ 2 toques, 3 prévias", async ({ page }) => {
  await page.goto("/admin/texto/contos/amara")
  const { toques, campos } = await countTaps(page, async (t) => {
    await t.tocar(page.getByRole("button", { name: "Gerar post" }))
  })
  const dialogo = page.getByRole("dialog", { name: "Gerar post" })
  await expect(dialogo).toBeVisible()
  const previas = dialogo.getByRole("img", { name: /Prévia do formato/ })
  await expect(previas).toHaveCount(3)
  for (const img of await previas.all()) {
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0), { timeout: 30_000 }).toBe(true)
  }
  expect(toques).toBeLessThanOrEqual(2)
  expect(campos).toBe(0)
  await page.screenshot({ path: `${EVID}/admin-gerar-post-${ehMobile(page) ? 390 : 1440}.png` })
})

test("link UTM: page_viewed leva source, medium e campaign", async ({ page }) => {
  const corpos: string[] = []
  await page.route("**/api/e", async (route) => {
    corpos.push(route.request().postData() ?? "")
    await route.fulfill({ status: 204, body: "" })
  })
  await page.goto("/contos/amara?utm_source=instagram&utm_medium=social&utm_campaign=contos-amara&utm_content=post")
  await expect.poll(() => corpos.join("\n"), { timeout: 20_000 }).toContain("page_viewed")
  const eventos = corpos.flatMap((c) => {
    try {
      const j = JSON.parse(c)
      return Array.isArray(j) ? j : Array.isArray(j.eventos) ? j.eventos : Array.isArray(j.events) ? j.events : [j]
    } catch {
      return []
    }
  })
  const pv = eventos.find((e) => e?.nome === "page_viewed")
  expect(pv, corpos.join("\n")).toBeTruthy()
  expect(pv.props).toMatchObject({ utmSource: "instagram", utmMedium: "social", utmCampaign: "contos-amara" })
})
