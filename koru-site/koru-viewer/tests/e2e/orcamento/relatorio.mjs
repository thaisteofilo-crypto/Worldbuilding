#!/usr/bin/env node
/*
 * Junta as medidas do orçamento de toques (test-results/orcamento/*.jsonl)
 * numa tabela por tarefa e viewport (HEU-04). Uso, depois da suíte:
 *   node tests/e2e/orcamento/relatorio.mjs [saida.md]
 * Sem argumento, imprime no terminal.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import path from "node:path"

const pasta = process.env.E2E_ORCAMENTO_DIR ?? path.join("test-results", "orcamento")
if (!existsSync(pasta)) {
  console.error("Nada medido: rode antes `npx playwright test tests/e2e/orcamento`.")
  process.exit(1)
}

/** Última medida de cada (projeto, tarefa, nome). */
const medidas = new Map()
for (const arquivo of readdirSync(pasta).filter((a) => a.endsWith(".jsonl"))) {
  for (const linha of readFileSync(path.join(pasta, arquivo), "utf8").split("\n")) {
    if (!linha.trim()) continue
    const m = JSON.parse(linha)
    medidas.set(`${m.projeto}|${m.tarefa}|${m.nome}`, m)
  }
}

const projetos = [...new Set([...medidas.values()].map((m) => m.projeto))].sort()
const linhas = new Map()
for (const m of medidas.values()) {
  const chave = `${String(m.tarefa).padStart(2, "0")}|${m.nome}`
  if (!linhas.has(chave)) linhas.set(chave, {})
  linhas.get(chave)[m.projeto] = m
}

let estourou = 0
const saida = []
saida.push(`| # | Tarefa | ${projetos.map((p) => `${p} (medido / limite)`).join(" | ")} |`)
saida.push(`|---|---|${projetos.map(() => "---").join("|")}|`)
for (const chave of [...linhas.keys()].sort()) {
  const [n, nome] = chave.split("|")
  const celulas = projetos.map((p) => {
    const m = linhas.get(chave)[p]
    if (!m) return "não medido"
    const ok = m.medido <= m.limite
    if (!ok) estourou++
    return `${m.medido} / ${m.limite}${ok ? "" : " **estourou**"}${m.campos ? ` (+${m.campos} campo)` : ""}`
  })
  saida.push(`| ${Number(n)} | ${nome} | ${celulas.join(" | ")} |`)
}
saida.push("")
saida.push(`Tarefas fora do limite: ${estourou}.`)

const texto = saida.join("\n")
if (process.argv[2]) writeFileSync(process.argv[2], texto + "\n")
console.log(texto)
process.exit(estourou ? 1 : 0)
