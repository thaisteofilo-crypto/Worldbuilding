#!/usr/bin/env node
/*
 * SUP-04: cada arquivo publicável de content/ tem exatamente uma linha no
 * catálogo, e vice-versa. Sem argumentos compara com supabase/seed.sql;
 * scripts/supabase-setup.mjs usa a mesma função contra o banco.
 *   node scripts/check-catalogo.mjs
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

/** Arquivos que viram obra no site: livro/*, contos/conto-*, bíblia (manifesto, partes, glossários). */
export function arquivosPublicaveis(raiz = RAIZ) {
  const content = path.join(raiz, "content")
  const lista = (dir, filtro) =>
    fs.existsSync(path.join(content, dir))
      ? fs.readdirSync(path.join(content, dir)).filter((f) => f.endsWith(".md") && filtro(f)).map((f) => `${dir}/${f}`)
      : []
  return [
    ...lista("livro", (f) => /^capitulo-\d+\.md$/.test(f) || f === "epilogo.md"),
    ...lista("contos", (f) => f.startsWith("conto-")),
    ...lista("biblia", (f) => f === "manifesto.md" || /^parte-\d+/.test(f) || f.startsWith("glossario-")),
  ].sort()
}

/** Caminhos do catálogo declarados em supabase/seed.sql. */
export function caminhosDoSeed(raiz = RAIZ) {
  const sql = fs.readFileSync(path.join(raiz, "supabase", "seed.sql"), "utf8")
  const bloco = sql.split("insert into public.documents_catalog")[1]?.split("on conflict")[0] ?? ""
  return [...bloco.matchAll(/'((?:livro|contos|biblia)\/[a-z0-9-]+\.md)'/g)].map((m) => m[1]).sort()
}

/** Diferença entre o que existe em content/ e o que o catálogo tem. */
export function compararCatalogo(caminhos, raiz = RAIZ) {
  const arquivos = new Set(arquivosPublicaveis(raiz))
  const catalogo = caminhos.map(String)
  const duplicados = catalogo.filter((c, i) => catalogo.indexOf(c) !== i)
  const noCatalogo = new Set(catalogo)
  return {
    semLinha: [...arquivos].filter((a) => !noCatalogo.has(a)),
    semArquivo: [...noCatalogo].filter((c) => !arquivos.has(c)),
    duplicados,
    total: arquivos.size,
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = compararCatalogo(caminhosDoSeed())
  const ok = !r.semLinha.length && !r.semArquivo.length && !r.duplicados.length
  console.log(ok ? `Catálogo 1:1 com content/ (${r.total} obras).` : "Catálogo e content/ divergem:")
  for (const a of r.semLinha) console.log(`  arquivo sem linha no catálogo: ${a}`)
  for (const c of r.semArquivo) console.log(`  linha do catálogo sem arquivo: ${c}`)
  for (const d of r.duplicados) console.log(`  linha duplicada: ${d}`)
  process.exit(ok ? 0 : 1)
}
