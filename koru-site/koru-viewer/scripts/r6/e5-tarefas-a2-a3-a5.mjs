// R6 · E5: mede os toques das tarefas A2, A3 e A5 (§3 de CRITERIOS-RODADA-6.md) a partir do painel do admin (/admin),
// em 390×844 e 1440×900, e confere o resultado (resposta lida na tela, área de transferência, estados visíveis).
// Toque = clique. Rolar não conta. Também responde as 3 perguntas do teste de ADM-13 lendo só a tela.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/e5-tarefas-a2-a3-a5.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const base = process.env.BASE ?? "http://localhost:3000"
const evid = path.resolve("..", "ux", "evidencias", "R6")
for (const d of ["ADM-13", "ADM-14"]) fs.mkdirSync(path.join(evid, d), { recursive: true })

const b = await chromium.launch({ channel: "chrome" })
const resultado = { data: new Date().toISOString(), rodada: "R6", base, tarefas: [] }

const noViewport = (loc) =>
  loc.evaluate((el) => {
    const r = el.getBoundingClientRect()
    return r.top >= 0 && r.bottom <= innerHeight && r.width > 0
  })

async function nova(w, h) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, permissions: ["clipboard-read", "clipboard-write"] })
  const p = await ctx.newPage()
  let toques = 0
  const tocar = async (loc) => {
    await loc.scrollIntoViewIfNeeded()
    await loc.click()
    toques++
  }
  return { ctx, p, tocar, toques: () => toques }
}

const nav = (p) => p.getByRole("navigation", { name: "Admin" })

for (const [w, h] of [[390, 844], [1440, 900]]) {
  /* ── A2: qual obra tem a maior taxa de leitura até o fim ── */
  {
    const s = await nova(w, h)
    await s.p.goto(base + "/admin", { waitUntil: "networkidle" })
    await s.tocar(nav(s.p).getByRole("link", { name: "Leitoras" }))
    await s.p.waitForURL(/\/admin\/leitoras$/)
    await s.p.locator("[data-slot=linha-obra]").first().waitFor()
    const lider = s.p.locator("[data-lider]")
    const visivel = await noViewport(lider)
    const naTela = (await lider.innerText()).replace(/\s+/g, " ")
    // gabarito calculado a partir da tabela completa (não visível), para conferir a resposta lida na tela
    const linhas = await s.p.locator("[data-slot=linha-obra]").evaluateAll((els) =>
      els.map((e) => {
        const t = e.innerText.replace(/\s+/g, " ")
        const m = /(\d+) de (\d+) que abriram/.exec(t)
        return { t, terminaram: Number(m?.[1]), abriram: Number(m?.[2]) }
      })
    )
    const validas = linhas.filter((l) => l.abriram >= 5)
    const gabarito = validas.sort((a, c) => c.terminaram / c.abriram - a.terminaram / a.abriram)[0]
    const certo = Boolean(gabarito) && naTela.startsWith(gabarito.t.split(" Maior")[0].split(" Conto ·")[0].split(" Bíblia ·")[0].trim().slice(0, 12))
    // Perguntas 2 e 3 do teste de ADM-13, lidas na tela
    const amara = (await s.p.locator("[data-slot=linha-obra]", { hasText: "Amara" }).innerText()).replace(/\s+/g, " ")
    const abriramAmara = /(\d+) de (\d+) que abriram/.exec(amara)?.[2]
    const origens = s.p.locator("section[aria-labelledby=origens] ul li")
    const primeiraOrigem = (await origens.first().innerText()).replace(/\s+/g, " ")
    await s.p.screenshot({ path: path.join(evid, "ADM-13", `A2-${w}.png`) })
    resultado.tarefas.push({
      tarefa: "A2",
      largura: w,
      limite: 1,
      toques: s.toques(),
      respostaNaTela: naTela,
      liderNoPrimeiroViewport: visivel,
      respostaConfere: certo,
      perguntas: [
        { p: "Qual obra tem a maior taxa de leitura até o fim?", r: naTela, semRolar: visivel },
        { p: "Quantas leitoras abriram Amara?", r: abriramAmara },
        { p: "De qual rede vieram mais visitas?", r: primeiraOrigem },
      ],
      passou: s.toques() <= 1 && visivel && certo,
    })
    await s.ctx.close()
  }

  /* ── A5: ver o estado de todas as conexões ── */
  {
    const s = await nova(w, h)
    await s.p.goto(base + "/admin", { waitUntil: "networkidle" })
    await s.tocar(nav(s.p).getByRole("link", { name: "Conexões" }))
    await s.p.waitForURL(/\/admin\/conexoes/)
    const linhas = s.p.locator("[data-slot=canais] li summary")
    await linhas.first().waitFor()
    const canais = []
    for (let i = 0; i < (await linhas.count()); i++) {
      const l = linhas.nth(i)
      canais.push({
        texto: (await l.innerText()).replace(/\s+/g, " "),
        estado: await l.locator("[data-estado]").innerText(),
        visivel: await noViewport(l),
      })
    }
    await s.p.screenshot({ path: path.join(evid, "ADM-14", `A5-${w}.png`) })
    const esperados = ["Instagram", "Substack", "Newsletter própria", "WhatsApp e outros links"]
    const todos = esperados.every((n) => canais.some((c) => c.texto.startsWith(n)))
    resultado.tarefas.push({
      tarefa: "A5",
      largura: w,
      limite: 1,
      toques: s.toques(),
      canais,
      passou: s.toques() <= 1 && todos && canais.every((c) => c.visivel && /Ligado|Não ligado|Manual/.test(c.estado)),
    })
    await s.ctx.close()
  }

  /* ── A3: gerar e copiar a peça de Instagram de uma obra (Amara) ── */
  {
    const s = await nova(w, h)
    await s.p.goto(base + "/admin", { waitUntil: "networkidle" })
    await s.tocar(nav(s.p).getByRole("link", { name: "Conexões" }))
    await s.p.waitForURL(/\/admin\/conexoes/)
    await s.tocar(s.p.locator("[data-slot=escolher-obra]").getByRole("link", { name: "Amara · Conto de Origem" }))
    await s.p.waitForURL(/obra=contos\/amara/)
    await s.p.locator("[data-slot=peca-instagram] img").waitFor()
    await s.tocar(s.p.getByRole("button", { name: "Copiar peça" }))
    await s.p.getByRole("button", { name: "Peça copiada" }).waitFor({ timeout: 30000 })
    const area = await s.p.evaluate(async () => {
      const itens = await navigator.clipboard.read()
      const tipos = itens.flatMap((i) => i.types)
      const txt = itens[0]?.types.includes("text/plain") ? await (await itens[0].getType("text/plain")).text() : ""
      const img = itens[0]?.types.includes("image/png") ? (await itens[0].getType("image/png")).size : 0
      return { tipos, texto: txt.slice(0, 400), bytesImagem: img }
    })
    await s.p.screenshot({ path: path.join(evid, "ADM-14", `A3-${w}.png`) })
    resultado.tarefas.push({
      tarefa: "A3",
      largura: w,
      limite: 3,
      toques: s.toques(),
      areaDeTransferencia: area,
      passou:
        s.toques() <= 3 &&
        area.bytesImagem > 10_000 &&
        /utm_source=instagram/.test(area.texto) &&
        /utm_campaign=contos-amara/.test(area.texto),
    })

    /* extra: a rede escolhida marca o link (correção do gerar-post que marcava sempre instagram) */
    await s.p.getByRole("radio", { name: "WhatsApp" }).click()
    await s.p.getByRole("button", { name: "Copiar link para WhatsApp" }).click()
    const linkWpp = await s.p.evaluate(() => navigator.clipboard.readText())
    /* extra: Copiar para o Substack */
    await s.p.getByRole("button", { name: "Copiar para o Substack" }).click()
    await s.p.getByRole("button", { name: "Texto copiado" }).waitFor()
    const sub = await s.p.evaluate(async () => {
      const [item] = await navigator.clipboard.read()
      const html = item.types.includes("text/html") ? await (await item.getType("text/html")).text() : ""
      const txt = await (await item.getType("text/plain")).text()
      return { tipos: item.types, html: html.slice(0, 200), fimTexto: txt.slice(-160), paragrafos: (html.match(/<p>/g) ?? []).length }
    })
    resultado.tarefas.push({
      tarefa: "extra · rede do link e Substack",
      largura: w,
      linkWhatsApp: linkWpp,
      substack: sub,
      passou:
        /utm_source=whatsapp/.test(linkWpp) &&
        /utm_source=substack/.test(sub.fimTexto) &&
        sub.tipos.includes("text/html") &&
        sub.paragrafos > 10 &&
        !/\*\*|<Glossario|\]\(/.test(sub.html),
    })
    await s.ctx.close()
  }
}
await b.close()

for (const t of resultado.tarefas) console.log(`${t.largura} ${t.tarefa}: toques=${t.toques ?? "-"} limite=${t.limite ?? "-"} passou=${t.passou}`)
const a2 = resultado.tarefas.filter((t) => t.tarefa === "A2")
fs.writeFileSync(path.join(evid, "ADM-13", "tarefa-A2.json"), JSON.stringify({ ...resultado, tarefas: a2 }, null, 2))
fs.writeFileSync(
  path.join(evid, "ADM-14", "tarefas-A3-A5.json"),
  JSON.stringify({ ...resultado, tarefas: resultado.tarefas.filter((t) => t.tarefa !== "A2") }, null, 2)
)
process.exit(resultado.tarefas.every((t) => t.passou) ? 0 : 1)
