// R6 · Revisor R1 (rodada 1) · PAR-01 (e insumos de PAR-05)
// Conta toques das 14 tarefas de CRITERIOS-RODADA-6 §3 em 390×844 (toque) e 1440×900 (clique).
// Toque = clique/tap ou tecla de ação (Enter/Espaço/Esc). Digitar e rolar não contam.
// T2 usa o fluxo real: abre o conto, rola até ~40% (a página grava o progresso) e volta à home.
// A1 prepara um rascunho (tirar do ar, não conta) e publica; o estado final volta a "No ar".
// A4 troca o banner e desfaz (limpeza não conta).
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/r1-par-toques.mjs
// Saída: koru-site/ux/evidencias/R6/PAR-01/r1-toques.json
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"
import zlib from "node:zlib"

const BASE = process.env.BASE ?? "http://localhost:3000"
const SAIDA = path.resolve(process.cwd(), "../ux/evidencias/R6/PAR-01")
fs.mkdirSync(SAIDA, { recursive: true })
const LIMITE = { T1: 2, T2: 1, T3: 1, T4: 1, T5: 2, T6: 2, T7: 2, T8: 3, T9: 2, A1: 4, A2: 1, A3: 3, A4: 4, A5: 1 }
const SO = process.env.TAREFAS ? process.env.TAREFAS.split(",") : null
const resultados = []
const nav = await chromium.launch({ channel: "chrome" })

function png() {
  const w = 16, h = 9
  const linha = Buffer.concat([Buffer.from([0]), Buffer.alloc(w * 3, 0x7a)])
  const dados = zlib.deflateSync(Buffer.concat(Array.from({ length: h }, () => linha)))
  const crc = (buf) => { let c = ~0; for (const b of buf) { c ^= b; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1)) } return ~c >>> 0 }
  const bloco = (t, d) => { const tt = Buffer.from(t); const l = Buffer.alloc(4); l.writeUInt32BE(d.length); const c = Buffer.alloc(4); c.writeUInt32BE(crc(Buffer.concat([tt, d]))); return Buffer.concat([l, tt, d, c]) }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr.set([8, 2, 0, 0, 0], 8)
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco("IHDR", ihdr), bloco("IDAT", dados), bloco("IEND", Buffer.alloc(0))])
}
const arquivoBanner = path.join(SAIDA, "_r1-banner.png")
fs.writeFileSync(arquivoBanner, png())

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const movel = w < 768
  async function sessao() {
    const ctx = await nav.newContext({ viewport: { width: w, height: h }, hasTouch: movel, isMobile: movel, permissions: ["clipboard-read", "clipboard-write"] })
    const page = await ctx.newPage()
    page.setDefaultTimeout(45000)
    const passos = []
    return {
      ctx, page, passos,
      async tocar(loc, rotulo) {
        await loc.scrollIntoViewIfNeeded()
        if (movel) await loc.tap(); else await loc.click()
        passos.push(rotulo)
      },
      async tecla(t) { await page.keyboard.press(t); passos.push("tecla " + t) },
      async abrir(r) { await page.goto(BASE + r, { waitUntil: "networkidle", timeout: 120000 }); await page.waitForTimeout(700) },
    }
  }
  const registrar = (id, s, ok, nota) => {
    const r = { largura: w, tarefa: id, toques: s.passos.length, limite: LIMITE[id], concluida: !!ok, dentro: !!ok && s.passos.length <= LIMITE[id], passos: s.passos, nota }
    resultados.push(r)
    console.log(`${w} ${id} ${r.toques}/${r.limite} ${r.dentro ? "OK" : "FALHA"} · ${s.passos.join(" → ")} · ${nota}`)
  }
  const tentar = async (id, fn) => {
    if (SO && !SO.includes(id)) return
    const s = await sessao()
    try { await fn(s) } catch (e) { registrar(id, s, false, "ERRO: " + e.message.split("\n")[0].slice(0, 160)); await s.page.screenshot({ path: path.join(SAIDA, `r1-erro-${id}-${w}.png`) }).catch(() => {}) }
    await s.ctx.close()
  }

  // T1 · começar a ler um conto (home)
  await tentar("T1", async (s) => {
    await s.abrir("/")
    const link = s.page.locator("main a[href^='/contos/']:visible").first()
    const rot = (await link.innerText()).trim()
    await s.tocar(link, rot)
    await s.page.waitForURL(/\/contos\//)
    registrar("T1", s, await s.page.locator("main p").first().isVisible(), s.page.url().replace(BASE, ""))
  })

  // T2 · continuar de onde parou (progresso criado pela própria página)
  await tentar("T2", async (s) => {
    await s.abrir("/contos/amara")
    await s.page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.4))
    await s.page.waitForTimeout(800)
    await s.page.mouse.wheel(0, 200)
    await s.page.waitForTimeout(2500)
    const chaves = await s.page.evaluate(() => Object.keys(localStorage).filter((k) => /koru/.test(k)).map((k) => k + "=" + localStorage.getItem(k).slice(0, 120)))
    await s.abrir("/")
    await s.page.screenshot({ path: path.join(SAIDA, `r1-T2-home-${w}.png`) })
    const cont = s.page.locator("main a:visible", { hasText: /Continuar|Retomar|De onde parou/i }).first()
    const rot = (await cont.innerText()).trim().replace(/\s+/g, " ")
    const naDobra = await cont.evaluate((e) => e.getBoundingClientRect().top < innerHeight)
    await s.tocar(cont, rot)
    await s.page.waitForURL(/\/contos\/amara/)
    await s.page.waitForTimeout(1500)
    const y = await s.page.evaluate(() => ({ y: scrollY, alt: document.documentElement.scrollHeight }))
    registrar("T2", s, y.y > 500, `${s.page.url().replace(BASE, "")} · rolagem ${y.y}/${y.alt} · na 1ª dobra: ${naDobra} · progresso: ${chaves.join(" | ")}`)
  })

  // T3 · ir ao próximo (fim do texto) em 4 tipos
  for (const rota of ["/livro/01", "/contos/amara", "/biblia/parte-00", "/mundo"]) {
    await tentar("T3", async (s) => {
      await s.abrir(rota)
      const fim = s.page.locator("[data-slot=fim-de-texto]").first()
      await fim.scrollIntoViewIfNeeded()
      await s.page.waitForTimeout(600)
      const prox = fim.locator("a[data-slot=proximo], a[href]").first()
      const rot = (await prox.innerText()).trim().replace(/\s+/g, " ")
      const href = await prox.getAttribute("href")
      await s.tocar(prox, rot)
      await s.page.waitForURL((u) => u.pathname !== rota)
      registrar("T3", s, true, `${rota} → ${s.page.url().replace(BASE, "")} (${href})`)
    })
  }

  // T4 · ouvir (ou "Áudio em breve")
  for (const rota of ["/livro/01", "/mundo"]) {
    await tentar("T4", async (s) => {
      await s.abrir(rota)
      const b = s.page.locator("[data-controle=ouvir]:visible").first()
      const rotulo = ((await b.getAttribute("aria-label")) || (await b.innerText())).trim()
      if (/em breve/i.test(rotulo)) { registrar("T4", s, true, `${rota}: estado visível sem toque: "${rotulo}"`); return }
      await s.tocar(b, rotulo)
      await s.page.waitForTimeout(2500)
      const estado = await s.page.evaluate(() => {
        const a = [...document.querySelectorAll("audio")]
        return { tocando: a.some((x) => !x.paused), pressed: [...document.querySelectorAll("[aria-pressed=true],[data-estado=tocando]")].map((e) => e.getAttribute("aria-label") || e.textContent.trim()).slice(0, 3), pausar: !!document.querySelector("[aria-label*='Pausar' i]") }
      })
      registrar("T4", s, estado.tocando || estado.pausar, `${rota}: ${JSON.stringify(estado)}`)
    })
  }

  // T4/T5/T7 na página de leitura RETOMADA (chegou por "Continuar": a página abre na posição salva).
  // Conta o toque extra se o cromo vier recolhido e for preciso tocar no texto para trazê-lo.
  for (const [id, alvoSel, segundo] of [["T4", "[data-controle=ouvir]", null], ["T5", "[data-controle=tamanho]", /Aumentar a letra/i], ["T7", "[data-controle=sumario]", "sumario"]]) {
    await tentar(id, async (s) => {
      await s.abrir("/contos/amara")
      await s.page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.4))
      await s.page.mouse.wheel(0, 300)
      await s.page.waitForTimeout(2500)
      await s.abrir("/")
      await s.page.goto(BASE + "/contos/amara", { waitUntil: "networkidle" })
      await s.page.waitForTimeout(1500)
      const ctl = s.page.locator(alvoSel).first()
      const visivel = await ctl.evaluate((e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.bottom > 0 && r.top < innerHeight && st.visibility !== "hidden" && !e.closest("[inert]") && Number(getComputedStyle(e.closest("[data-slot=controles-leitura]") ?? e).opacity) > 0.1 })
      if (!visivel) {
        if (movel) await s.page.touchscreen.tap(w / 2, h / 2); else await s.page.mouse.click(w / 2, h / 2)
        s.passos.push("tocar no texto para mostrar os controles")
        await s.page.waitForTimeout(700)
      }
      await s.tocar(ctl, alvoSel)
      if (segundo === "sumario") {
        const d = s.page.getByRole("dialog").first()
        await d.waitFor()
        const y0 = await s.page.evaluate(() => scrollY)
        await s.tocar(d.locator("a[href]").nth(1), "seção no sumário")
        await s.page.waitForTimeout(1200)
        s.passos.at(-1) && (s.passos[s.passos.length - 1] += ` (rolagem ${y0}→${await s.page.evaluate(() => scrollY)})`)
      } else if (segundo) await s.tocar(s.page.getByRole("button", { name: segundo }).first(), "Aumentar a letra")
      registrar(id, s, true, `página retomada na posição salva · controles visíveis ao abrir: ${visivel}`)
    })
  }

  // T5 · aumentar a letra
  await tentar("T5", async (s) => {
    await s.abrir("/contos/amara")
    // parágrafo de corpo: o <p> de maior fonte dentro de main (rótulos e metadados são menores)
    const idx = await s.page.locator("main p").evaluateAll((ps) => { let m = 0, i = 0; ps.forEach((e, k) => { const f = parseFloat(getComputedStyle(e).fontSize); if (f > m && e.innerText.length > 60) { m = f; i = k } }); return i })
    const p = s.page.locator("main p").nth(idx)
    const antes = await p.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))
    await s.tocar(s.page.locator("[data-controle=tamanho]:visible").first(), "Aa")
    await s.tocar(s.page.getByRole("button", { name: /Aumentar a letra/i }).first(), "Aumentar a letra")
    await s.page.waitForTimeout(400)
    const depois = await p.evaluate((e) => parseFloat(getComputedStyle(e).fontSize))
    registrar("T5", s, depois > antes, `corpo ${antes}px → ${depois}px`)
  })

  // T6 · termo e voltar
  await tentar("T6", async (s) => {
    await s.abrir("/contos/amara")
    const termo = s.page.locator("main [data-glossario-termo]:visible, main button[class*=termo]:visible").first()
    await termo.scrollIntoViewIfNeeded()
    const y0 = await s.page.evaluate(() => scrollY)
    await s.tocar(termo, "termo " + (await termo.innerText()))
    const d = s.page.locator("[role=dialog]:visible, [role=tooltip]:visible, [data-slot=popover-content]:visible").first()
    await d.waitFor()
    await s.tecla("Escape")
    await s.page.waitForTimeout(400)
    const y1 = await s.page.evaluate(() => scrollY)
    registrar("T6", s, Math.abs(y1 - y0) < 4 && !(await d.isVisible().catch(() => false)), `rolagem ${y0}→${y1}`)
  })

  // T7 · ir a um capítulo pelo sumário (do capítulo 1 para outro capítulo)
  await tentar("T7", async (s) => {
    await s.abrir("/livro/01")
    await s.tocar(s.page.locator("[data-controle=sumario]:visible").first(), "Sumário")
    const d = s.page.getByRole("dialog").first()
    await d.waitFor()
    const links = await d.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") + " " + a.innerText.trim().replace(/\s+/g, " ").slice(0, 40)))
    const alvo = d.locator("a[href^='/livro/0']:not([href^='/livro/01'])").first()
    const temAlvo = await alvo.count()
    if (!temAlvo) { registrar("T7", s, false, "sumário sem link para outro capítulo: " + links.join(" | ")); return }
    await s.tocar(alvo, "capítulo no sumário")
    await s.page.waitForURL((u) => /\/livro\/0[2-9]/.test(u.pathname))
    registrar("T7", s, true, `${s.page.url().replace(BASE, "")} · ${links.length} links no sumário`)
  })

  // T8 · pergunta ao mundo (home)
  await tentar("T8", async (s) => {
    await s.abrir("/")
    const direto = s.page.locator("main a[href^='/perguntas-ao-mundo']:visible")
    if (await direto.count()) await s.tocar(direto.first(), "link na home")
    else if (movel) { await s.tocar(s.page.getByRole("button", { name: "Menu" }), "Menu"); await s.tocar(s.page.getByRole("link", { name: /Perguntas/ }).first(), "Perguntas") }
    else await s.tocar(s.page.getByRole("navigation").getByRole("link", { name: /Perguntas/ }).first(), "Perguntas")
    await s.page.waitForURL(/perguntas-ao-mundo/)
    await s.page.locator("main input, main textarea").first().fill("Por que a luz vem do teto do Akwu?")
    const req = s.page.waitForRequest((r) => r.method() === "POST", { timeout: 20000 })
    await s.tocar(s.page.getByRole("button", { name: /Enviar/ }).first(), "Enviar")
    const ok = await req.then((r) => r.url()).catch(() => null)
    registrar("T8", s, !!ok, ok ?? "sem POST")
  })

  // T9 · ficha de personagem (home)
  await tentar("T9", async (s) => {
    await s.abrir("/")
    const direto = s.page.locator("main a[href^='/personagens/']")
    const n = await direto.count()
    if (n) await s.tocar(direto.first(), "personagem na home")
    else if (movel) { await s.tocar(s.page.getByRole("button", { name: "Menu" }), "Menu"); await s.tocar(s.page.locator("a[href^='/personagens/']:visible").first(), "personagem") }
    else throw new Error("sem caminho")
    await s.page.waitForURL(/\/personagens\//)
    registrar("T9", s, true, s.page.url().replace(BASE, "") + ` · ${n} links de personagem na home`)
  })

  // A1 · publicar um rascunho pronto (painel)
  await tentar("A1", async (s) => {
    await s.abrir("/admin")
    // preparo (não conta): parte-08 vira rascunho
    const alvo = "/admin/texto/biblia/parte-08"
    await s.abrir(alvo)
    await s.page.locator("[data-gatilho-publicar]").click()
    const tirar = s.page.getByRole("button", { name: "Tirar do ar" })
    const agora = s.page.getByRole("button", { name: "Publicar agora" })
    await Promise.race([tirar.waitFor(), agora.waitFor()])
    if (await tirar.isVisible()) { await tirar.click(); await s.page.getByText("Saiu do ar.").first().waitFor() } else await s.page.keyboard.press("Escape")
    await s.abrir("/admin")
    await s.page.screenshot({ path: path.join(SAIDA, `r1-A1-painel-com-rascunho-${w}.png`) })
    // caminho mais curto visível: o "próximo passo"/link do rascunho no primeiro viewport, se houver
    const atalho = s.page.locator(`main a[href='${alvo}']:visible`).first()
    if (await atalho.count() && await atalho.evaluate((e) => e.getBoundingClientRect().top < innerHeight * 3)) await s.tocar(atalho, "abrir o rascunho (atalho visível)")
    else { await s.tocar(s.page.locator("details[data-grupo=biblia] > summary"), "abrir etapa Bíblia"); await s.tocar(s.page.locator(`a[href='${alvo}']`).first(), "abrir o texto") }
    await s.page.waitForURL("**" + alvo)
    await s.page.waitForTimeout(700)
    await s.tocar(s.page.locator("[data-gatilho-publicar]"), "Publicar")
    await s.tocar(s.page.getByRole("button", { name: "Publicar agora" }), "Publicar agora")
    await s.page.getByText(/Publicado/).first().waitFor()
    const estado = (await s.page.locator("[data-slot=barra-publicar]").first().innerText()).replace(/\s+/g, " ").slice(0, 80)
    registrar("A1", s, /No ar/.test(estado), estado)
  })

  // A2 · maior taxa de fim (painel)
  await tentar("A2", async (s) => {
    await s.abrir("/admin")
    await s.tocar(s.page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Leitoras" }), "Leitoras")
    await s.page.waitForURL(/\/admin\/leitoras/)
    await s.page.waitForTimeout(800)
    const lider = s.page.locator("[data-lider]").first()
    const txt = (await lider.innerText()).replace(/\s+/g, " ")
    const visivel = await lider.evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight })
    await s.page.screenshot({ path: path.join(SAIDA, `r1-A2-${w}.png`) })
    registrar("A2", s, visivel, `resposta "${txt.slice(0, 80)}" sem rolar=${visivel}`)
  })

  // A3 · gerar e copiar peça de Instagram de uma obra
  await tentar("A3", async (s) => {
    await s.abrir("/admin")
    await s.tocar(s.page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Conexões" }), "Conexões")
    await s.page.waitForURL(/\/admin\/conexoes/)
    await s.page.waitForTimeout(800)
    const obra = s.page.locator("[data-slot=escolher-obra]").getByRole("link", { name: /Amara/ }).first()
    await s.tocar(obra, "obra Amara")
    await s.page.waitForURL(/obra=/)
    await s.page.locator("[data-slot=peca-instagram] img").first().waitFor()
    await s.tocar(s.page.getByRole("button", { name: "Copiar peça" }), "Copiar peça")
    const ok = await s.page.getByRole("button", { name: /copiada/i }).waitFor({ timeout: 30000 }).then(() => true).catch(() => false)
    registrar("A3", s, ok, "retorno 'copiada': " + ok)
  })

  // A4 · trocar banner da home
  await tentar("A4", async (s) => {
    await s.abrir("/admin")
    await s.tocar(s.page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Site" }), "Site")
    await s.page.waitForURL(/\/admin\/arquivo/)
    await s.page.waitForTimeout(800)
    const b = s.page.getByRole("button", { name: /(Trocar|Enviar) imagem: Abertura da home/ }).first()
    const [fc] = await Promise.all([s.page.waitForEvent("filechooser"), s.tocar(b, "Trocar imagem: Abertura da home")])
    await fc.setFiles(arquivoBanner)
    s.passos.push("escolher arquivo")
    const ok = await s.page.getByText(/Imagem trocada/).first().waitFor().then(() => true).catch(() => false)
    registrar("A4", s, ok, "retorno: " + ok)
    await s.page.getByRole("button", { name: "Desfazer" }).first().click().catch(() => {})
    await s.page.getByText("Desfeito.").first().waitFor({ timeout: 10000 }).catch(() => {})
  })

  // A5 · estado de todas as conexões
  await tentar("A5", async (s) => {
    await s.abrir("/admin")
    await s.tocar(s.page.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Conexões" }), "Conexões")
    await s.page.waitForURL(/\/admin\/conexoes/)
    await s.page.waitForTimeout(800)
    const est = await s.page.locator("[data-estado]").evaluateAll((els) => els.map((e) => ({ t: e.closest("summary,li")?.innerText.split("\n")[0], e: e.innerText.trim(), naTela: e.getBoundingClientRect().bottom <= innerHeight })))
    await s.page.screenshot({ path: path.join(SAIDA, `r1-A5-${w}.png`) })
    registrar("A5", s, est.length >= 2 && est.every((x) => x.naTela), JSON.stringify(est))
  })
}
await nav.close()
fs.rmSync(arquivoBanner, { force: true })
const falhas = resultados.filter((r) => !r.dentro)
fs.writeFileSync(path.join(SAIDA, SO ? "r1-toques-parcial.json" : "r1-toques.json"), JSON.stringify({ data: new Date().toISOString(), rodada: "R6 rodada 1 · revisor R1", base: BASE, resultados, falhas: falhas.length }, null, 2))
console.log(falhas.length ? `FALHAS: ${falhas.length}` : "todas dentro do limite")
