// SEG-01 · variáveis de ambiente 1 para 1 com o código.
// Compara todo `process.env.X` do código com as chaves de .env.example:
// - faltante: o código lê X e o .env.example não documenta;
// - morta: o .env.example documenta X e nada no código lê.
// Rodar: node scripts/check-env.mjs   (sai com 1 se houver diferença)

import fs from 'node:fs'
import path from 'node:path'

const raiz = process.cwd()
const PASTAS = ['app', 'components', 'lib', 'scripts', 'supabase']
const SOLTOS = ['proxy.ts', 'next.config.mjs', 'playwright.config.ts']
// Variáveis da plataforma, do Node ou só de teste: não pertencem ao .env.example.
// Também as chaves de ferramenta passadas na linha de comando (ANALYZE=true npm run build etc.).
const DA_PLATAFORMA = /^(NODE_ENV|CI|VERCEL|VERCEL_ENV|VERCEL_URL|NEXT_RUNTIME|NEXT_PHASE|PORT|E2E_[A-Z_]+|GITHUB_ACTIONS|GITHUB_SHA|GITHUB_REF|ANALYZE|VERBOSE|SQL|DATABASE_URL|KORU_SUPABASE_PASTA|KORU_COOKIE_LEITORA)$/

function arquivos(dir) {
  if (!fs.existsSync(dir)) return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) return e.name === 'node_modules' || e.name.startsWith('.') ? [] : arquivos(p)
    return /\.(ts|tsx|mjs|js)$/.test(e.name) ? [p] : []
  })
}

const usadas = new Set()
for (const f of [...PASTAS.flatMap((d) => arquivos(path.join(raiz, d))), ...SOLTOS.map((s) => path.join(raiz, s))]) {
  if (!fs.existsSync(f) || f.endsWith('check-env.mjs')) continue
  const src = fs.readFileSync(f, 'utf8')
  for (const m of src.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)|process\.env\[['"]([A-Z][A-Z0-9_]*)['"]\]/g)) {
    const nome = m[1] ?? m[2]
    if (!DA_PLATAFORMA.test(nome)) usadas.add(nome)
  }
}

const documentadas = new Set(
  fs
    .readFileSync(path.join(raiz, '.env.example'), 'utf8')
    .split(/\r?\n/)
    .map((l) => l.match(/^([A-Z][A-Z0-9_]*)=/)?.[1])
    .filter(Boolean),
)

const faltantes = [...usadas].filter((v) => !documentadas.has(v)).sort()
const mortas = [...documentadas].filter((v) => !usadas.has(v) && !DA_PLATAFORMA.test(v)).sort()

console.log(`env: ${usadas.size} lidas no código, ${documentadas.size} no .env.example`)
if (faltantes.length) console.log(`faltam no .env.example: ${faltantes.join(', ')}`)
if (mortas.length) console.log(`no .env.example sem uso no código: ${mortas.join(', ')}`)
process.exit(faltantes.length || mortas.length ? 1 : 0)
