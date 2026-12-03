// R6 · E4: conta toques das tarefas A1 (publicar um rascunho pronto) e A4 (trocar um banner da home),
// a partir do painel do admin (/admin), em 390×844 e 1440×900. Limite: ≤ 4 toques cada (§3).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/toques-admin-e4.mjs
// Saída: koru-site/ux/evidencias/R6/PAR-03/toques-a1-a4-e4.json
// Toque = clique (ou escolher o arquivo no seletor). O preparo (tirar um texto do ar para criar o rascunho)
// e a limpeza (Desfazer a troca do banner) NÃO contam. O estado volta ao que era no fim.
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"
import zlib from "node:zlib"

const BASE = process.env.BASE ?? "http://localhost:3000"
const SAIDA = path.resolve(process.cwd(), "../ux/evidencias/R6/PAR-03")
fs.mkdirSync(SAIDA, { recursive: true })

// PNG 16×9 de uma cor (sem dependência): o arquivo do banner de teste.
function pngSolido(w = 16, h = 9) {
  const linha = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 0x9e)])
  const dados = zlib.deflateSync(Buffer.concat(Array.from({ length: h }, () => linha)))
  const crc = (buf) => {
    let c = ~0
    for (const b of buf) {
      c ^= b
      for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1))
    }
    return ~c >>> 0
  }
  const bloco = (tipo, d) => {
    const t = Buffer.from(tipo)
    const len = Buffer.alloc(4)
    len.writeUInt32BE(d.length)
    const c = Buffer.alloc(4)
    c.writeUInt32BE(crc(Buffer.concat([t, d])))
    return Buffer.concat([len, t, d, c])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco("IHDR", ihdr), bloco("IDAT", dados), bloco("IEND", Buffer.alloc(0))])
}
const arquivoTeste = path.join(SAIDA, "_banner-teste.png")
fs.writeFileSync(arquivoTeste, pngSolido())

const navegador = await chromium.launch({ channel: "chrome" })
const resultado = { data: new Date().toISOString(), rodada: "R6 rodada 1 (E4)", limite: 4, tarefas: {} }

/** Preparo (não conta): deixa o texto como rascunho, seja qual for o estado atual. */
async function virarRascunho(p, alvo) {
  await p.goto(BASE + alvo, { waitUntil: "networkidle" })
  await p.waitForTimeout(1000)
  await p.locator("[data-gatilho-publicar]").click()
  const tirar = p.getByRole("button", { name: "Tirar do ar" })
  const agora = p.getByRole("button", { name: "Publicar agora" })
  await Promise.race([tirar.waitFor(), agora.waitFor()])
  if (await tirar.isVisible()) {
    await tirar.click()
    await p.getByText("Saiu do ar.").first().waitFor()
  } else await p.keyboard.press("Escape")
}

async function abrirGrupo(p, grupo) {
  await p.locator(`details[data-grupo="${grupo}"] > summary`).click()
}

for (const [w, h] of [
  [390, 844],
  [1440, 900],
]) {
  const p = await navegador.newPage({ viewport: { width: w, height: h } })
  p.setDefaultTimeout(30000)

  // ── A1 ── preparo: escolhe a última parte da Bíblia e a tira do ar (vira rascunho).
  await p.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
  await abrirGrupo(p, "biblia")
  const hrefs = await p.locator('details[data-grupo="biblia"] li a').evaluateAll((as) => as.map((a) => a.getAttribute("href")))
  const alvo = hrefs[hrefs.length - 1]
  await virarRascunho(p, alvo)

  // Caminho 1: pelo plano (abrir etapa → texto → Publicar → Publicar agora).
  for (const caminho of ["plano", "proximo-passo"]) {
    if (caminho === "proximo-passo") {
      // volta a ser rascunho para medir o 2º caminho
      await virarRascunho(p, alvo)
    }
    await p.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
    await p.waitForTimeout(800)
    const toques = []
    if (caminho === "plano") {
      await abrirGrupo(p, "biblia")
      toques.push("abrir a etapa 1 · Bíblia do Mundo")
      await p.locator(`details[data-grupo="biblia"] a[href="${alvo}"]`).click()
      toques.push("abrir o texto")
    } else {
      const acao = p.locator('[data-slot="proximo-passo"] a')
      const href = await acao.getAttribute("href").catch(() => null)
      if (href !== alvo) {
        resultado.tarefas[`A1 (próximo passo) @${w}`] = { pulado: `o próximo passo aponta para ${href} (há rascunho anterior no plano)` }
        continue
      }
      await acao.click()
      toques.push("Abrir para publicar (próximo passo)")
    }
    await p.waitForURL(`**${alvo}`)
    await p.waitForTimeout(800)
    await p.locator("[data-gatilho-publicar]").click()
    toques.push("Publicar")
    await p.getByRole("button", { name: "Publicar agora" }).click()
    toques.push("Publicar agora")
    await p.getByText("Publicado. Agora, o Substack").waitFor()
    const passoSubstack = await p.locator('[data-slot="passo-substack"]').isVisible()
    const estado = await p.locator('[data-slot="barra-publicar"] p').first().innerText()
    resultado.tarefas[`A1 (${caminho}) @${w}`] = { toques: toques.length, passos: toques, ok: /No ar/.test(estado) && toques.length <= 4, estadoFinal: estado.replace(/\s+/g, " "), passoSubstackVisivel: passoSubstack }
    await p.getByRole("button", { name: "Concluir" }).click()
  }

  // ── A4 ── trocar o banner do topo da home.
  await p.goto(`${BASE}/admin`, { waitUntil: "networkidle" })
  const t4 = []
  await p.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Site" }).click()
  t4.push("Site (menu)")
  await p.waitForURL("**/admin/arquivo")
  await p.waitForTimeout(800)
  const botao = p.getByRole("button", { name: /(Trocar|Enviar) imagem: Abertura da home/ })
  await botao.waitFor()
  const [seletor] = await Promise.all([p.waitForEvent("filechooser"), botao.click()])
  t4.push("Trocar imagem: Abertura da home")
  await seletor.setFiles(arquivoTeste)
  t4.push("escolher o arquivo")
  await p.getByText("Imagem trocada.").first().waitFor()
  resultado.tarefas[`A4 @${w}`] = { toques: t4.length, passos: t4, ok: t4.length <= 4 }
  // limpeza: Desfazer
  await p.getByRole("button", { name: "Desfazer" }).first().click()
  await p.getByText("Desfeito.").first().waitFor().catch(() => {})
  await p.close()
}
await navegador.close()
fs.rmSync(arquivoTeste, { force: true })
fs.writeFileSync(path.join(SAIDA, "toques-a1-a4-e4.json"), JSON.stringify(resultado, null, 2))
for (const [k, v] of Object.entries(resultado.tarefas)) console.log(k, v.toques ?? "-", v.ok ?? v.pulado, v.passos ? v.passos.join(" → ") : "")
