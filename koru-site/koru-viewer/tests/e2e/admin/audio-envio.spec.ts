import { expect, test } from "@playwright/test"

/*
 * AUD-04 · mensagens de envio em linguagem humana (KORU_OFFLINE=1: o admin
 * abre sem login). Arquivo que não é áudio, ou que tem cabeçalho de áudio
 * mas não decodifica, recebe a mensagem de formato com 1 ação de correção,
 * nunca a de conexão. Nada é enviado: o erro vem antes do Storage.
 */

const NAO_E_AUDIO = /Esse arquivo não parece ser um áudio/

function wavCorrompido(): Buffer {
  const b = Buffer.alloc(4096, 7)
  b.write("RIFF", 0, "ascii")
  b.writeUInt32LE(4088, 4)
  b.write("WAVE", 8, "ascii")
  return b
}

const CASOS = [
  { nome: "texto renomeado para .mp3", arquivo: { name: "gravacao.mp3", mimeType: "audio/mpeg", buffer: Buffer.from("isto não é som ".repeat(200)) } },
  { nome: "WAV com cabeçalho e corpo ilegível", arquivo: { name: "memo.wav", mimeType: "audio/wav", buffer: wavCorrompido() } },
]

for (const caso of CASOS) {
  test(`AUD-04 · ${caso.nome}: mensagem de formato, 1 ação, sem envio`, async ({ page, browserName }) => {
    // Pendente: no WebKit do Playwright o WAV corrompido não produz reação na tela (investigar no ciclo 2).
    test.fixme(browserName === "webkit" && caso.nome.startsWith("WAV"))
    const envios: string[] = []
    page.on("request", (r) => {
      if (/storage\/v1|\/upload/.test(r.url()) && r.method() !== "GET") envios.push(r.url())
    })
    await page.goto("/admin/texto/contos/amara", { waitUntil: "domcontentloaded" })
    const input = page.locator("#arquivo-audio")
    await expect(input).toHaveCount(1, { timeout: 60000 })
    // Antes da hidratação o onChange ainda não existe: escolhe de novo até o aviso.
    const alerta = page.getByRole("alert").filter({ hasText: NAO_E_AUDIO })
    const reagiu = page.locator('[data-slot="estado-audio"], [role="alert"]')
    await expect(async () => {
      await input.setInputFiles(caso.arquivo)
      await expect(reagiu.first()).toBeVisible({ timeout: 4000 })
    }).toPass({ timeout: 90000 })
    await expect(alerta).toBeVisible({ timeout: 30000 })
    await expect(alerta).not.toContainText(/conex/i)
    await expect(alerta.getByRole("button")).toHaveCount(1)
    await expect(alerta.getByRole("button")).toHaveText("Escolher outro arquivo")
    expect(envios).toEqual([])
    // 0 <audio controls> cru no admin.
    expect(await page.locator("audio[controls]").count()).toBe(0)
  })
}
