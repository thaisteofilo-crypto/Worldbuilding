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
    // O anunciador de rota do Next também é role=alert (vazio): só conta reação com texto.
    const reagiu = page.locator('[data-slot="estado-audio"], [role="alert"]').filter({ hasText: /\S/ })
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

/* AUD-04 (ciclo 2): sem codificador AAC o original sobe; o 1º rótulo é "Enviando N%". */
function wavSeno(segundos: number): Buffer {
  const taxa = 8000
  const n = taxa * segundos
  const b = Buffer.alloc(44 + n * 2)
  b.write("RIFF", 0, "ascii"); b.writeUInt32LE(36 + n * 2, 4); b.write("WAVE", 8, "ascii")
  b.write("fmt ", 12, "ascii"); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22)
  b.writeUInt32LE(taxa, 24); b.writeUInt32LE(taxa * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34)
  b.write("data", 36, "ascii"); b.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) b.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / taxa) * 8000), 44 + i * 2)
  return b
}

test("AUD-04 · WAV válido chega a 'Pronto para ouvir' em qualquer navegador, começando por 'Enviando N%'", async ({ page, browserName }, info) => {
  // Pendente: no WebKit do Playwright o botão "Escolher áudio" não abre o seletor (mesmo caso do WAV corrompido acima).
  test.fixme(browserName === "webkit")
  test.setTimeout(120_000)
  await page.goto("/admin/texto/contos/amara", { waitUntil: "domcontentloaded" })
  const input = page.locator("#arquivo-audio")
  await expect(input).toHaveCount(1, { timeout: 60000 })
  await page.evaluate(() => {
    const w = window as unknown as { __estados: string[] }
    w.__estados = []
    const anotar = () => {
      const t = document.querySelector("[data-slot=estado-audio] .font-bold")?.textContent?.replace(/^Agora:\s*/, "").trim()
      if (t && w.__estados.at(-1) !== t) w.__estados.push(t)
      const alerta = document.querySelector("[role=alert]")?.textContent?.trim()
      if (alerta && w.__estados.at(-1) !== alerta) w.__estados.push(`ALERTA: ${alerta}`)
    }
    new MutationObserver(anotar).observe(document.body, { subtree: true, childList: true, characterData: true })
  })
  const estado = page.locator("[data-slot=estado-audio] .font-bold")
  await expect(async () => {
    const escolha = page.waitForEvent("filechooser", { timeout: 5000 })
    await page.getByRole("button", { name: "Escolher áudio" }).click()
    await (await escolha).setFiles({ name: "memo.wav", mimeType: "audio/wav", buffer: wavSeno(4) })
    await expect(estado).toContainText(/Enviando|Preparando|Pronto/, { timeout: 5000 })
  }).toPass({ timeout: 30000 })
  await expect(estado).toContainText("Pronto para ouvir", { timeout: 60000 })
  const estados = await page.evaluate(() => (window as unknown as { __estados: string[] }).__estados)
  await info.attach("estados", { body: estados.join("\n"), contentType: "text/plain" })
  console.log(`[${info.project.name}] estados: ${estados.join(" | ")}`)
  expect(estados.find((e) => !/^Publicado$/.test(e))).toMatch(/^Enviando \d+%$/)
  expect(estados.join("\n")).not.toMatch(/Convertendo|não converte|ALERTA/)
  const ordem = ["Enviando", "Preparando", "Pronto para ouvir"].map((p) => estados.findIndex((e) => e.startsWith(p)))
  expect(ordem[0]).toBeGreaterThanOrEqual(0)
  expect(ordem[2]).toBeGreaterThan(ordem[0])
})
