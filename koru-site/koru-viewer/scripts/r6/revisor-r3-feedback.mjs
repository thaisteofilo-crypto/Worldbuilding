// R6 · Revisor R3 (rodada 1): HEU-12 — retorno visível ≤ 100ms e validação no blur.
// Mede, a partir do clique, o primeiro sinal visível (aria-busy, texto novo, aviso, aria-invalid) via MutationObserver.
// Não grava nada: só ações de cópia, validação local e envio vazio.
// Uso: BASE=http://localhost:3000 node scripts/r6/revisor-r3-feedback.mjs
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const DIR = path.resolve(process.cwd(), "../ux/evidencias/R6/R3-revisor")
const browser = await chromium.launch({ channel: "chrome" })
const out = []

async function armar(p) {
  await p.evaluate(() => {
    window.__mud = []
    const obs = new MutationObserver((ms) => {
      for (const m of ms) {
        const alvo = m.target.nodeType === 1 ? m.target : m.target.parentElement
        window.__mud.push({ t: performance.now(), tipo: m.type, attr: m.attributeName, el: alvo?.tagName, txt: (alvo?.textContent ?? "").trim().slice(0, 50) })
      }
    })
    obs.observe(document.body, { subtree: true, childList: true, attributes: true, characterData: true, attributeFilter: ["aria-busy", "aria-invalid", "data-state", "aria-pressed", "aria-checked", "class", "hidden", "open"] })
    window.__obs = obs
  })
}
async function medirClique(p, alvo, rotulo, extra = 600) {
  await armar(p)
  const t0 = await p.evaluate(() => performance.now())
  await alvo.click()
  await p.waitForTimeout(extra)
  const mud = await p.evaluate(() => { window.__obs.disconnect(); return window.__mud })
  const relevantes = mud.filter((m) => !(m.attr === "class" && /^(HTML|BODY)$/.test(m.el ?? "")))
  const primeira = relevantes[0]
  return { acao: rotulo, primeiroRetornoMs: primeira ? Math.round(primeira.t - t0) : null, primeiro: primeira ?? null, mudancas: relevantes.length }
}

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce", permissions: ["clipboard-read", "clipboard-write"] })
  const p = await ctx.newPage()
  // 1. Perguntas: enviar vazio
  await p.goto(BASE + "/perguntas-ao-mundo", { waitUntil: "networkidle" })
  const enviar = p.getByRole("button", { name: "Enviar pergunta" }).first()
  if (await enviar.isVisible().catch(() => false)) {
    await enviar.scrollIntoViewIfNeeded()
    const r = await medirClique(p, enviar, "Perguntas: Enviar pergunta com o campo vazio")
    r.mensagemVisivel = await p.evaluate(() => [...document.querySelectorAll("[role='alert'], [id$='-erro'], [aria-live]")].map((e) => e.textContent.trim()).filter(Boolean).slice(0, 3))
    out.push({ largura: w, ...r })
  } else out.push({ largura: w, acao: "Perguntas: botão Enviar pergunta não visível" })
  // 2. Entrar: e-mail inválido + blur
  await p.goto(BASE + "/entrar", { waitUntil: "networkidle" })
  const email = p.getByLabel("E-mail")
  await email.fill("thais")
  await armar(p)
  const t0 = await p.evaluate(() => performance.now())
  await email.blur()
  await p.waitForTimeout(300)
  const blurEntrar = await p.evaluate((t0) => {
    const i = document.getElementById("email")
    const d = i?.getAttribute("aria-describedby")
    const msg = d ? d.split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim() : null
    const m = window.__mud.find((x) => x.attr === "aria-invalid")
    return { invalido: i?.getAttribute("aria-invalid"), mensagemLigada: msg, ms: m ? Math.round(m.t - t0) : null }
  }, t0)
  out.push({ largura: w, acao: "Entrar: e-mail 'thais' e sair do campo", ...blurEntrar })
  // 3. Novo texto: título vazio + blur
  await p.goto(BASE + "/admin/texto/novo", { waitUntil: "networkidle" })
  const titulo = p.locator("#admin-conteudo input[type='text'], #admin-conteudo textarea").first()
  if (await titulo.count()) {
    await titulo.click()
    await titulo.fill("x")
    await titulo.fill("")
    await titulo.blur()
    await p.waitForTimeout(300)
    out.push({
      largura: w,
      acao: "Novo texto: título vazio e sair do campo",
      ...(await titulo.evaluate((i) => {
        const d = i.getAttribute("aria-describedby")
        return { invalido: i.getAttribute("aria-invalid"), mensagemLigada: d ? d.split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim() : null }
      })),
    })
  }
  // 4. Conexões: endereço inválido + blur; Salvar com inválido; Copiar peça; Copiar para o Substack
  await p.goto(BASE + "/admin/conexoes", { waitUntil: "networkidle" })
  await p.locator("#canal-instagram summary").click()
  await p.waitForTimeout(300)
  const end = p.getByLabel("Endereço do seu perfil no Instagram")
  const valorAntes = await end.inputValue()
  await end.fill("abc def")
  await end.blur()
  await p.waitForTimeout(300)
  out.push({
    largura: w,
    acao: "Conexões: endereço do Instagram 'abc def' e sair do campo",
    ...(await end.evaluate((i) => {
      const d = i.getAttribute("aria-describedby")
      return { invalido: i.getAttribute("aria-invalid"), mensagemLigada: d ? d.split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ").trim() : null }
    })),
  })
  await end.fill(valorAntes)
  await p.locator("#canal-instagram summary").click()
  const copiarPeca = p.getByRole("button", { name: /Copiar peça/ })
  await copiarPeca.scrollIntoViewIfNeeded()
  out.push({ largura: w, ...(await medirClique(p, copiarPeca, "Conexões: Copiar peça", 1500)) })
  const copiarSub = p.getByRole("button", { name: /Copiar para o Substack/ })
  if (await copiarSub.count()) {
    await copiarSub.scrollIntoViewIfNeeded()
    out.push({ largura: w, ...(await medirClique(p, copiarSub, "Conexões: Copiar para o Substack", 1000)) })
  }
  await p.screenshot({ path: path.join(DIR, `feedback-conexoes-${w}.png`) })
  // 5. Admin painel: abrir uma etapa do plano
  await p.goto(BASE + "/admin", { waitUntil: "networkidle" })
  const etapa = p.locator("#textos summary").first()
  if (await etapa.count()) out.push({ largura: w, ...(await medirClique(p, etapa, "Painel: abrir etapa do plano", 400)) })
  await ctx.close()
}
await browser.close()
fs.writeFileSync(path.join(DIR, "feedback.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 revisor R3 r1", out }, null, 1))
for (const o of out) console.log(JSON.stringify(o))
