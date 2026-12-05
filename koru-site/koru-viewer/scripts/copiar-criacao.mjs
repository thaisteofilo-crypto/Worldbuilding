/*
 * Estúdio (/estudio): copia os .md de criacao/ (raiz do repositório, fora do
 * Root Directory da Vercel) para content/criacao, que entra no rastreio de
 * arquivos da função (next.config.mjs, outputFileTracingIncludes). Roda no
 * prebuild. A cópia é gerada: content/criacao fica no .gitignore.
 * Sem a pasta de origem (ex.: build só do koru-viewer), avisa e segue: o
 * estúdio lê o que já estiver em content/criacao ou mostra as listas vazias.
 */
import { execFileSync } from "node:child_process"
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

/*
 * Datas de modificação: na Vercel o disco tem a data do checkout, não a da
 * edição, então a data vem do último commit de cada arquivo no git (o build
 * clona o histórico inteiro: VERCEL_DEEP_CLONE=true). Arquivo com edição ainda
 * sem commit (dev local) usa a data do disco.
 * Fica em content/criacao/datas.json, que o estúdio lê (lib/estudio/koru.ts).
 */
const sujos = new Set()
function datasDoGit() {
  const git = (...args) => execFileSync("git", args, { cwd: origem, encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] })
  const datas = new Map()
  try {
    const topo = git("rev-parse", "--show-toplevel").trim()
    for (const linha of git("status", "--porcelain", "--untracked-files=all", "--", ".").split(/\r?\n/)) {
      if (linha.length > 3) sujos.add(path.relative(origem, path.join(topo, linha.slice(3).replace(/^"|"$/g, ""))).split(path.sep).join("/"))
    }
    if (git("rev-parse", "--is-shallow-repository").trim() === "true") {
      try { git("fetch", "--unshallow", "--filter=blob:none", "--quiet") } catch { console.warn("[copiar-criacao] histórico raso; datas antigas podem faltar.") }
    }
    let atual = null
    for (const linha of git("log", "--format=@%cI", "--name-only", "--", ".").split(/\r?\n/)) {
      if (linha.startsWith("@")) atual = linha.slice(1)
      else if (linha && atual) {
        const rel = path.relative(origem, path.join(topo, linha)).split(path.sep).join("/")
        if (!datas.has(rel)) datas.set(rel, atual)
      }
    }
  } catch {
    console.warn("[copiar-criacao] git indisponível; datas do disco.")
  }
  return datas
}
const doGit = datasDoGit()
const indice = {}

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
      const { mtime } = fs.statSync(de)
      const rel = path.relative(origem, de).split(path.sep).join("/")
      const git = doGit.get(rel)
      const data = git && !sujos.has(rel) ? new Date(git) : mtime
      fs.utimesSync(para, data, data)
      indice[rel] = data.toISOString()
      total++
    }
  }
}
copiar(origem)
fs.writeFileSync(path.join(destino, "datas.json"), JSON.stringify(indice))
console.log(`[copiar-criacao] ${total} arquivos .md copiados para content/criacao`)
