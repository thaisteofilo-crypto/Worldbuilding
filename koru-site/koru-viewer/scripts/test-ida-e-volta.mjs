// ADM-05 · ida e volta sem perda: markdown de content/ → editor → markdown.
// Usa exatamente o esquema do editor (components/admin/docs-editor/extensions.ts).
// Rodar: node scripts/test-ida-e-volta.mjs   (sai com 1 se algum texto mudar)
import fs from 'node:fs'
import path from 'node:path'
import { criarExtensoes } from '../components/admin/docs-editor/extensions.ts'
import { MarkdownSemPerda } from '../components/admin/docs-editor/markdown-sem-perda.ts'
import { abrirArquivo, fecharArquivo, ajustarFinal } from '../components/admin/docs-editor/arquivo-md.ts'

const raiz = path.join(process.cwd(), 'content')
const pastas = ['livro', 'contos', 'biblia']
const arquivos = pastas.flatMap((p) =>
  fs.readdirSync(path.join(raiz, p))
    .filter((f) => f.endsWith('.md') && f !== 'index.md')
    .map((f) => `${p}/${f}`),
)

const md = new MarkdownSemPerda(criarExtensoes())
let ok = 0
const falhas = []
for (const rel of arquivos) {
  const raw = fs.readFileSync(path.join(raiz, rel), 'utf8')
  const arq = abrirArquivo(raw)
  const corpo = ajustarFinal(arq.corpo, md.serializar(md.parse(arq.corpo), md.mapear(arq.corpo)))
  const volta = fecharArquivo(arq, corpo)
  if (volta === raw) ok++
  else {
    const a = raw.split(/\r?\n/), b = volta.split(/\r?\n/)
    const i = a.findIndex((l, k) => l !== b[k])
    falhas.push(`${rel} · linha ${i + 1}\n  antes:  ${JSON.stringify(a[i]?.slice(0, 120))}\n  depois: ${JSON.stringify(b[i]?.slice(0, 120))}`)
  }
}
console.log(`ida e volta: ${ok}/${arquivos.length} textos idênticos`)
for (const f of falhas) console.log(f)
process.exit(falhas.length ? 1 : 0)
