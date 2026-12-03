// R6 · E4 rodada 2: cópia do contador do revisor R1 (PAR-03/PAR-04), saída em PAR-03/e4-r2-interativos.json; V=1 lista os itens.
// Conta interativos VISÍVEIS no viewport inicial de cada tela (390×844 e 1440×900),
// separa os de dentro do corpo do texto (termos de glossário/links inline), conta botões
// `primaria` visíveis, procura destinos/efeitos duplicados visíveis ao mesmo tempo e
// registra conjuntos de escolhas (menus) com mais de 7 opções.
// Uso: MSYS_NO_PATHCONV=1 BASE=http://localhost:3000 node scripts/r6/r1-par-interativos.mjs
// Saída: koru-site/ux/evidencias/R6/PAR-02/r1-interativos.json (+ prints em PAR-02/ e PAR-03/)
import { chromium } from "playwright"
import fs from "node:fs"
import path from "node:path"

const BASE = process.env.BASE ?? "http://localhost:3000"
const RAIZ = path.resolve(process.cwd(), "../ux/evidencias/R6")
for (const d of ["PAR-02", "PAR-03", "PAR-04", "PAR-06"]) fs.mkdirSync(path.join(RAIZ, d), { recursive: true })

const LEITURA = ["/livro/01", "/livro/epilogo", "/contos/amara", "/contos/kairo", "/biblia/parte-00", "/biblia/parte-06", "/biblia/glossario-de-koru", "/mundo"]
const LEITOR_OUTRAS = ["/", "/personagens/amara", "/perguntas-ao-mundo", "/entrar", "/manutencao", "/rota-que-nao-existe"]
const ADMIN = (process.env.ADMIN ?? "/admin,/admin/texto/novo,/admin/texto/livro/01,/admin/arquivo,/admin/arquivo/banners,/admin/arquivo/cadastros,/admin/arquivo/configuracoes,/admin/arquivo/imagens,/admin/arquivo/conversas,/admin/arquivo/ao-vivo,/admin/leitoras,/admin/leitoras/livro/01,/admin/conexoes,/admin/banners").split(",")
const SO = process.env.ROTAS ? process.env.ROTAS.split(",") : null

const navegador = await chromium.launch({ channel: "chrome" })
const resultado = { data: new Date().toISOString(), rodada: "R6 rodada 1 · revisor R1", telas: [] }

function inventario() {
  const sel = "a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=link], [role=tab], [role=menuitem], [role=switch], [role=slider], [tabindex]:not([tabindex='-1'])"
  const visivel = (el) => {
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2) return false
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false
    let n = el
    while (n && n !== document.body) {
      const s = getComputedStyle(n)
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) < 0.05) return false
      if (n.hasAttribute("inert") || n.getAttribute("aria-hidden") === "true") return false
      n = n.parentElement
    }
    // coberto por outro elemento (ex.: cromo recolhido atrás)?
    const cx = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1)
    const cy = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1)
    const topo = document.elementFromPoint(cx, cy)
    if (topo && !el.contains(topo) && !topo.contains(el)) {
      // aceita se algum ponto do elemento estiver livre
      const pts = [[r.left + 3, r.top + 3], [r.right - 3, r.bottom - 3]]
      if (!pts.some(([x, y]) => { const t = document.elementFromPoint(Math.min(Math.max(x, 1), innerWidth - 1), Math.min(Math.max(y, 1), innerHeight - 1)); return t && (el.contains(t) || t.contains(el)) })) return false
    }
    return true
  }
  const todos = [...document.querySelectorAll(sel)].filter((el) => !el.parentElement?.closest(sel.replace(/, \[tabindex\].*$/, "")) || el.matches("summary"))
  const unicos = todos.filter((el, i) => todos.indexOf(el) === i && visivel(el))
  return unicos.map((el) => {
    const r = el.getBoundingClientRect()
    const nome = (el.getAttribute("aria-label") || el.innerText || el.getAttribute("title") || el.getAttribute("placeholder") || el.value || "").trim().replace(/\s+/g, " ").slice(0, 70)
    const inline = !!el.closest("p, li, td, blockquote, dd") && (el.matches("a, [data-glossario-termo], button[class*='termo']") || !!el.closest("main article"))
    return {
      tag: el.tagName.toLowerCase(),
      nome,
      href: el.getAttribute("href"),
      variante: el.getAttribute("data-variant"),
      primaria: el.getAttribute("data-variant") === "primaria",
      termo: el.hasAttribute("data-glossario-termo") || /termo|glossario/i.test(el.className?.toString?.() ?? ""),
      inlineTexto: inline,
      regiao: el.closest("header") ? "header" : el.closest("nav") ? "nav" : el.closest("main") ? "main" : el.closest("footer") ? "footer" : el.closest("aside") ? "aside" : "outro",
      y: Math.round(r.top),
      x: Math.round(r.left),
      w: Math.round(r.width),
      h: Math.round(r.height),
    }
  })
}

async function medir(page, rota, w, h, tipo) {
  const resp = await page.goto(BASE + rota, { waitUntil: "networkidle", timeout: 120000 }).catch((e) => ({ status: () => "ERRO " + e.message.slice(0, 60) }))
  await page.waitForTimeout(1200)
  const itens = await page.evaluate(inventario)
  const primariasPagina = await page.evaluate(() => [...document.querySelectorAll("[data-variant=primaria]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden" }).map((e) => (e.getAttribute("aria-label") || e.innerText || "").trim().slice(0, 50)))
  const fora = itens.filter((i) => !i.termo && !i.inlineTexto)
  const primarias = itens.filter((i) => i.primaria)
  // duplicados: mesmo href (normalizado) ou mesmo nome de botão, visíveis juntos
  const chave = (i) => (i.href ? "href:" + i.href.split("#")[0].replace(/\/$/, "") : i.tag === "button" ? "btn:" + i.nome.toLowerCase() : null)
  const mapa = {}
  for (const i of fora) {
    const k = chave(i)
    if (!k || k === "href:" || k === "btn:") continue
    ;(mapa[k] ??= []).push(`${i.nome} @${i.regiao} y${i.y}`)
  }
  const duplicados = Object.fromEntries(Object.entries(mapa).filter(([, v]) => v.length > 1))
  const nomeArq = `${rota.replace(/^\//, "").replace(/[\/?#]+/g, "_") || "home"}-${w}.png`
  const dir = tipo === "admin" ? "PAR-03" : "PAR-02"
  await page.screenshot({ path: path.join(RAIZ, dir, "e4r2-" + nomeArq) })
  const tela = { rota, largura: w, tipo, status: typeof resp?.status === "function" ? resp.status() : null, total: itens.length, foraDoTexto: fora.length, primarias: primarias.length, primariasNomes: primarias.map((p) => p.nome), primariasPagina, duplicados, itens: itens.map((i) => `${i.termo || i.inlineTexto ? "(texto) " : ""}${i.tag}${i.variante ? "[" + i.variante + "]" : ""} "${i.nome}" ${i.href ?? ""} @${i.regiao} y${i.y}`) }
  resultado.telas.push(tela)
  console.log(`${w} ${rota} status=${tela.status} fora=${fora.length} total=${itens.length} primarias=${primarias.length} [${primarias.map(p=>p.nome).join("|")}] dup=${JSON.stringify(duplicados)}`); if (process.env.V) console.log("  " + tela.itens.join(String.fromCharCode(10) + "  "))
}

for (const [w, h] of [[390, 844], [1440, 900]]) {
  const movel = w < 768
  const ctx = await navegador.newContext({ viewport: { width: w, height: h }, hasTouch: movel, isMobile: movel })
  const page = await ctx.newPage()
  const lista = [...LEITURA.map((r) => [r, "leitura"]), ...LEITOR_OUTRAS.map((r) => [r, "leitor"]), ...ADMIN.map((r) => [r, "admin"])].filter(([r]) => !SO || SO.includes(r))
  for (const [rota, tipo] of lista) await medir(page, rota, w, h, tipo)
  await ctx.close()
}
await navegador.close()
const saida = path.join(RAIZ, "PAR-03", "e4-r2-interativos.json")
fs.writeFileSync(saida, JSON.stringify(resultado, null, 2))
console.log("ok →", saida)
