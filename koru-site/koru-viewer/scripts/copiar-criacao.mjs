/*
 * Estúdio (/estudio): copia os .md de criacao/ (raiz do repositório, fora do
 * Root Directory da Vercel) para content/criacao, que entra no rastreio de
 * arquivos da função (next.config.mjs, outputFileTracingIncludes). Roda no
 * prebuild. A cópia é gerada: content/criacao fica no .gitignore.
 * Sem a pasta de origem (ex.: build só do koru-viewer), avisa e segue: o
 * estúdio lê o que já estiver em content/criacao ou mostra as listas vazias.
 */
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const origem = process.env.KORU_CRIACAO_DIR ? path.resolve(raiz, process.env.KORU_CRIACAO_DIR) : path.resolve(raiz, "..", "..", "criacao")
const destino = path.join(raiz, "content", "criacao")

if (!fs.existsSync(origem)) {
  console.warn(`[copiar-criacao] ${origem} não existe; estúdio sem cópia nova.`)
  process.exit(0)
}

fs.rmSync(destino, { recursive: true, force: true })
let total = 0
function copiar(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules") continue
    const de = path.join(dir, e.name)
    if (e.isDirectory()) copiar(de)
    else if (e.name.toLowerCase().endsWith(".md")) {
      const para = path.join(destino, path.relative(origem, de))
      fs.mkdirSync(path.dirname(para), { recursive: true })
      fs.copyFileSync(de, para)
      // Mantém a data de modificação (o estúdio mostra "Modificado em").
      const { atime, mtime } = fs.statSync(de)
      fs.utimesSync(para, atime, mtime)
      total++
    }
  }
}
copiar(origem)
console.log(`[copiar-criacao] ${total} arquivos .md copiados para content/criacao`)
