/*
 * HEU-05 · ortografia pt-BR dos rótulos (hunspell via hunspell-asm +
 * dicionário VERO, pt-BR). Coleta botões, links, rótulos, títulos e
 * mensagens de cada rota do leitor e do admin e confere palavra por palavra.
 * Vocabulário da autora (toda palavra que aparece em content/, como Akwu,
 * Bomi Veh, Temiku) não é rótulo de interface: entra no léxico. Também
 * entram empréstimos aceitos na interface (post, home) e nomes de teclas.
 *
 * Uso: E2E_BASE_URL=http://localhost:3200 node tests/a11y/ortografia.mjs
 * Saída: ../ux/evidencias/HEU-05/ortografia.json e .md. Sai com código 1 se
 * houver palavra desconhecida fora do léxico.
 */
import fs from "node:fs"
import path from "node:path"
import { chromium } from "@playwright/test"
import { loadModule } from "hunspell-asm"

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3100"
const SAIDA = path.join(process.cwd(), "..", "ux", "evidencias", "HEU-05")
fs.mkdirSync(SAIDA, { recursive: true })

const rotas = fs
  .readFileSync(path.join(process.cwd(), "tests", "a11y", "_rotas.ts"), "utf8")
  .match(/"\/[^"]*"/g)
  .map((r) => r.slice(1, -1))

/** Léxico do mundo e do produto (nomes próprios e termos aceitos). */
const LEXICO = new Set(
  `Korú Koru Akwu Bomi Veh Temiku Amara Oruku Beku Obaru Kemdi Temi Orike Kairo Azuri Onkweri Ariku Isilo-Ori Isilo Ori Oru Temu
  Ubomi-chi Ubomi chi Jobi-Koro Jobi Koro Ikwe Asa Era Eras VI sk-ant Feed Story Stories Instagram Google Chrome Safari IA OG UTM
  Ctrl Shift Alt Enter Esc Tab PNG JPG WebP AVIF MP3 WAV M4A AAC KB MB min seg h px Lighthouse admin Admin e-mail E-mail login
  emails online offline link links Desfazer post home Home alt mail`.split(/\s+/)
)
// Palavras do texto da autora (content/**): vocabulário do mundo, não da interface.
const varrerConteudo = (dir) => {
  for (const nome of fs.readdirSync(dir)) {
    const c = path.join(dir, nome)
    if (fs.statSync(c).isDirectory()) varrerConteudo(c)
    else if (nome.endsWith(".md")) for (const p of fs.readFileSync(c, "utf8").match(/[\p{L}][\p{L}'-]*/gu) ?? []) for (const q of p.split("-")) LEXICO.add(q)
  }
}
varrerConteudo(path.join(process.cwd(), "content"))

const h = await loadModule()
const aff = h.mountBuffer(fs.readFileSync("node_modules/dictionary-pt/index.aff"), "pt.aff")
const dic = h.mountBuffer(fs.readFileSync("node_modules/dictionary-pt/index.dic"), "pt.dic")
const corretor = h.create(aff, dic)

const navegador = await chromium.launch()
const pagina = await navegador.newPage({ viewport: { width: 1440, height: 900 } })
const desconhecidas = new Map()
let total = 0
for (const rota of rotas) {
  await pagina.goto(BASE + rota, { waitUntil: "networkidle" }).catch(() => {})
  const rotulos = await pagina.evaluate(() => {
    const sel = "button, a, label, h1, h2, h3, legend, summary, [role=alert], [role=status], th, option, [aria-label]"
    const out = []
    for (const el of document.querySelectorAll(sel)) {
      // Só o que está na tela (innerText de elemento oculto devolve o textContent).
      if (el.getClientRects().length === 0) continue
      const t = (el.getAttribute("aria-label") ?? "") + " " + (el.children.length > 3 ? "" : el.innerText ?? "")
      if (t.trim()) out.push(t)
    }
    return out
  })
  for (const r of rotulos) {
    for (const palavra of (r.match(/[\p{L}][\p{L}'-]*/gu) ?? []).flatMap((p) => p.split("-"))) {
      const comum = palavra === palavra.toUpperCase() ? palavra[0] + palavra.slice(1).toLowerCase() : palavra
      if (palavra.length < 3 || LEXICO.has(palavra) || LEXICO.has(comum)) continue
      total++
      if (corretor.spell(palavra) || corretor.spell(palavra.toLowerCase())) continue
      const lista = desconhecidas.get(palavra) ?? new Set()
      lista.add(rota)
      desconhecidas.set(palavra, lista)
    }
  }
}
await navegador.close()
corretor.dispose()

const achados = [...desconhecidas].map(([palavra, rs]) => ({ palavra, rotas: [...rs], sugestoes: [] }))
fs.writeFileSync(
  path.join(SAIDA, "ortografia.json"),
  JSON.stringify({ base: BASE, em: new Date().toISOString(), rotas, palavrasConferidas: total, desconhecidas: achados }, null, 2)
)
fs.writeFileSync(
  path.join(SAIDA, "ortografia.md"),
  [
    "# HEU-05 · ortografia pt-BR dos rótulos",
    "",
    `hunspell (hunspell-asm) + dicionário VERO pt-BR, contra ${BASE}, ${rotas.length} rotas (leitor e admin), ${total} palavras conferidas.`,
    "",
    achados.length ? "| Palavra | Rotas |\n|---|---|\n" + achados.map((a) => `| ${a.palavra} | ${a.rotas.join(", ")} |`).join("\n") : "0 palavras desconhecidas.",
    "",
  ].join("\n")
)
console.log(`ortografia: ${total} palavras, ${achados.length} desconhecidas`, achados.map((a) => a.palavra).join(", "))
process.exitCode = achados.length ? 1 : 0
