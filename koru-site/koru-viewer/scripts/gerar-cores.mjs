// Gera lib/social/cores.ts a partir do @theme de app/globals.css (IDV-08).
// Uma só fonte de cor: o @theme. `next/og` (Satori) não resolve var(--color-*),
// então as peças sociais leem o hex deste arquivo gerado, nunca editado à mão.
//   node scripts/gerar-cores.mjs          → reescreve cores.ts
//   node scripts/gerar-cores.mjs --check  → sai com 1 se cores.ts divergir
import { readFileSync, writeFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const raiz = fileURLToPath(new URL("..", import.meta.url))
const css = readFileSync(raiz + "app/globals.css", "utf8")
const tema = css.match(/@theme static \{([\s\S]*?)\n\}/)?.[1] ?? ""
const pares = [...tema.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{3,8})\s*;/g)]
if (pares.length === 0) throw new Error("nenhum --color-* com hex no @theme static")

const linhas = pares.map(([, nome, hex]) => {
  const chave = /^[a-z]+$/.test(nome) ? nome : JSON.stringify(nome)
  return `  ${chave}: ${JSON.stringify(hex.toLowerCase())},`
})
const saida = `/*
 * Cores das peças sociais (P7, SOC-01).
 *
 * GERADO por scripts/gerar-cores.mjs a partir do @theme de app/globals.css
 * (fonte única de cor, IDV-08). Não editar à mão: mude o @theme e rode
 * \`npm run cores\`. \`next/og\` (Satori + resvg) não resolve var(--color-*).
 *
 * EXCEÇÃO UI-02 (aceita na revisão R6): é o único arquivo fora de
 * app/globals.css com cor literal. Não é cor nova: é a cópia gerada dos
 * tokens do @theme para o renderizador de imagens, que não lê CSS. Nenhum
 * componente da interface pinta com estes valores: servem a quem não lê
 * CSS (imagens do /og, grafismos em SVG gerados no servidor, theme-color).
 */

export const HEX = {
${linhas.join("\n")}
} as const
`
const destino = raiz + "lib/social/cores.ts"
const atual = readFileSync(destino, "utf8").replace(/\r\n/g, "\n")
if (process.argv.includes("--check")) {
  if (atual !== saida) {
    console.error("lib/social/cores.ts diverge do @theme: rode `npm run cores`.")
    process.exit(1)
  }
  console.log(`cores.ts em dia (${pares.length} cores).`)
} else {
  writeFileSync(destino, saida)
  console.log(`cores.ts gerado (${pares.length} cores).`)
}
