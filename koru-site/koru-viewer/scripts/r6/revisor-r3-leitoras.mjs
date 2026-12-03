// R6 · Revisor R3 (rodada 1): ADM-13. Faz as 3 perguntas de teste lendo a tela de Leitoras
// (390 e 1440), mede ordenação, troca de período (retorno ≤ 100ms), vazio, erro e carregando
// (esqueleto no Storybook vs tela real).
// Uso: BASE=http://localhost:3000 SB=http://localhost:6006 node scripts/r6/revisor-r3-leitoras.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const SB = process.env.SB ?? "http://localhost:6006"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/R3-revisor")
fs.mkdirSync(DIR, { recursive: true })

const browser = await chromium.launch({ channel: "chrome" })
const out = { data: new Date().toISOString(), rodada: "R6 revisor R3 r1", larguras: {} }

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" })
  const p = await ctx.newPage()
  const r = {}
  await p.goto(BASE + "/admin/leitoras", { waitUntil: "networkidle" })
  await p.waitForTimeout(500)
  // Linhas das obras como a leitora da tela as vê (texto visível)
  const linhas = async () =>
    p.$$eval("[data-slot='linha-obra']", (ls) =>
      ls.map((l) => {
        const rect = l.getBoundingClientRect()
        const t = l.innerText.replace(/\s+/g, " ").trim()
        return { texto: t, topo: Math.round(rect.top), base: Math.round(rect.bottom), lider: l.hasAttribute("data-lider") }
      })
    )
  const ls = await linhas()
  r.linhas = ls
  // P1: qual obra tem a maior taxa de fim? (sem rolar, sem calcular)
  const lider = ls.find((l) => l.lider)
  r.P1 = {
    pergunta: "Qual obra tem a maior taxa de leitura até o fim?",
    respostaLidaNaTela: lider?.texto ?? null,
    inteiraNoPrimeiroViewport: lider ? lider.base <= h : false,
  }
  // Checagem: recalcula a partir dos números visíveis "X de Y que abriram" (só para conferir a resposta)
  const parse = (t) => {
    const m = t.match(/(\d+) de (\d+) que abriram/)
    const pc = t.match(/(\d+)%/)
    return m ? { titulo: t.split(/ (Maior|Conto|Bíblia|Livro)/)[0], terminaram: +m[1], abriram: +m[2], pctTela: pc ? +pc[1] : null } : null
  }
  const dados = ls.map((l) => parse(l.texto)).filter(Boolean)
  const elegiveis = dados.filter((d) => d.abriram >= 5)
  const maxReal = elegiveis.reduce((a, b) => (b.terminaram / b.abriram > a.terminaram / a.abriram ? b : a), elegiveis[0])
  r.P1.conferencia = { maiorCalculada: maxReal?.titulo, pctsConsistentes: dados.every((d) => Math.round((d.terminaram / d.abriram) * 100) === d.pctTela) }
  // P2: quantas abriram Amara e quantas chegaram ao fim?
  const amara = dados.find((d) => /^Amara/.test(d.titulo))
  r.P2 = { pergunta: "Quantas leitoras abriram 'Amara' e quantas chegaram ao fim?", resposta: amara, linhaVisivelSemRolar: ls.find((l) => /^Amara/.test(l.texto))?.base <= h }
  // P3: de onde veio a maior parte das visitas, e qual a proporção?
  const origens = await p.$$eval("section[aria-labelledby='origens'] li", (lis) => lis.map((li) => li.innerText.replace(/\s+/g, " ").trim()))
  const origemTopo = await p.$eval("section[aria-labelledby='origens']", (s) => Math.round(s.getBoundingClientRect().top)).catch(() => null)
  r.P3 = { pergunta: "De onde veio a maior parte das visitas e qual a proporção?", origens, resposta: origens[0] ?? null, topoDaSecao: origemTopo, precisaRolar: origemTopo > h }
  // Ordenação: "Abertas"
  const t0 = Date.now()
  await p.getByRole("radio", { name: "Abertas" }).click()
  r.ordenarAbertasMs = Date.now() - t0
  await p.waitForTimeout(200)
  const porAbertas = (await linhas()).map((l) => parse(l.texto)).filter(Boolean).map((d) => d.abriram)
  r.ordenacaoAbertasOk = porAbertas.every((v, i, a) => i === 0 || a[i - 1] >= v)
  r.porAbertas = porAbertas
  // Período: 30 dias — retorno visível (aria-busy ou radio marcado) em ≤ 100ms
  const antes = (await linhas()).length
  await p.evaluate(() => {
    window.__marcas = []
    const t0 = performance.now()
    const obs = new MutationObserver(() => {
      const busy = document.querySelector("[aria-busy='true']")
      const marcado = document.querySelector("[role='radio'][aria-checked='true']")?.textContent
      window.__marcas.push({ t: Math.round(performance.now() - t0), busy: Boolean(busy), marcado })
    })
    obs.observe(document.body, { subtree: true, attributes: true, childList: true })
    window.__t0 = t0
  })
  await p.getByRole("radio", { name: "30 dias" }).click()
  await p.waitForURL(/periodo=30d/, { timeout: 15000 }).catch(() => {})
  await p.waitForLoadState("networkidle")
  await p.waitForTimeout(500)
  const marcas = await p.evaluate(() => window.__marcas)
  r.periodo30 = {
    url: p.url().replace(BASE, ""),
    primeiraMarca30: marcas.find((m) => m.marcado === "30 dias") ?? null,
    primeiroBusy: marcas.find((m) => m.busy) ?? null,
    linhasAntes: antes,
    linhasDepois: (await linhas()).length,
  }
  await p.screenshot({ path: path.join(DIR, `leitoras-30d-${w}.png`) })
  // Vazio e erro
  await p.goto(BASE + "/admin/leitoras?periodo=hoje", { waitUntil: "networkidle" })
  await p.waitForTimeout(400)
  r.vazio = await p.evaluate(() => ({
    texto: document.querySelector("[data-slot='sem-leitoras']")?.innerText.replace(/\s+/g, " ") ?? null,
    acao: [...document.querySelectorAll("[data-slot='sem-leitoras'] a")].map((a) => a.textContent.trim() + " -> " + a.getAttribute("href")),
  }))
  await p.screenshot({ path: path.join(DIR, `leitoras-vazio-${w}.png`) })
  await p.goto(BASE + "/admin/leitoras?simular=erro", { waitUntil: "networkidle" })
  await p.waitForTimeout(800)
  r.erro = await p.evaluate(() => ({
    texto: document.querySelector("[data-slot='erro-leitoras']")?.innerText.replace(/\s+/g, " ") ?? null,
    saidas: [...document.querySelectorAll("[data-slot='erro-leitoras'] a, [data-slot='erro-leitoras'] button")].map((a) => a.textContent.trim()),
  }))
  await p.screenshot({ path: path.join(DIR, `leitoras-erro-${w}.png`) })
  // Siglas visíveis
  await p.goto(BASE + "/admin/leitoras?periodo=30d", { waitUntil: "networkidle" })
  const texto = await p.evaluate(() => document.querySelector("#admin-conteudo").innerText)
  r.siglas = [...new Set(texto.match(/\b[A-Z]{2,}\b/g) ?? [])]
  r.alturaTela = await p.evaluate(() => document.documentElement.scrollHeight)
  // Proporções reais da tela (para comparar com o esqueleto)
  r.blocosReais = await p.evaluate(() => {
    const raiz = document.querySelector("#admin-conteudo .chega > *")
    return [...raiz.children].map((c) => Math.round(c.getBoundingClientRect().height))
  })
  // Esqueleto (Storybook)
  const sb = await ctx.newPage()
  await sb.goto(`${SB}/iframe.html?id=admin-leitoras-estados--carregando&viewMode=story`, { waitUntil: "networkidle" }).catch(() => {})
  await sb.waitForTimeout(800)
  r.blocosEsqueleto = await sb.evaluate(() => {
    const s = document.querySelector("[aria-label='Carregando as leitoras']")
    return s ? [...s.children].map((c) => Math.round(c.getBoundingClientRect().height)) : null
  })
  await sb.screenshot({ path: path.join(DIR, `leitoras-esqueleto-${w}.png`) })
  out.larguras[w] = r
  await ctx.close()
}
await browser.close()
fs.writeFileSync(path.join(DIR, "leitoras-perguntas.json"), JSON.stringify(out, null, 1))
console.log(JSON.stringify(out, null, 1))
