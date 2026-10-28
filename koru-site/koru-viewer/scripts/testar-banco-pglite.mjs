#!/usr/bin/env node
/*
 * Roda supabase/migrations + seeds (2 vezes cada, para provar idempotência)
 * + os testes pgTAP de supabase/tests num Postgres em memória (PGlite), sem
 * Docker e sem projeto Supabase. Emula o mínimo do Supabase (papéis anon,
 * authenticated e service_role, auth.uid(), storage, cron) e um pgTAP mínimo
 * (ok, is, isnt, throws_ok, lives_ok).
 *
 *   npm i --no-save @electric-sql/pglite && node scripts/testar-banco-pglite.mjs
 *
 * Não substitui `npx supabase test db` (Postgres real com pg_cron e pgTAP):
 * valida schema, policies e seeds antes de existir um projeto.
 */
import { PGlite } from "@electric-sql/pglite"
import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const dir = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "supabase")
const db = new PGlite()

const stub = fs.readFileSync(path.join(dir, "pglite", "stubs-supabase.sql"), "utf8")

function limpar(sql) {
  return sql
    .split("\n")
    .filter((l) => !/^\s*create extension/i.test(l))
    .join("\n")
}

async function rodar(nome, sql) {
  try {
    const res = await db.exec(limpar(sql)).catch(async (e) => { await db.exec('rollback').catch(() => {}); throw e })
    const linhas = res.flatMap((r) => r.rows.flatMap((row) => Object.values(row))).filter((v) => typeof v === "string")
    const falhas = linhas.filter((l) => l.startsWith("not ok"))
    const oks = linhas.filter((l) => l.startsWith("ok"))
    console.log(`✔ ${nome}${oks.length || falhas.length ? ` · ${oks.length} ok, ${falhas.length} falhas` : ""}`)
    for (const f of falhas) console.log("   ✘ " + f)
    if (process.env.VERBOSE) for (const o of oks) console.log("   · " + o)
    return falhas.length
  } catch (e) {
    console.log(`✘ ${nome}: ${e.message}`)
    return 1
  }
}

let erros = 0
erros += await rodar("stub supabase", stub)
const migs = fs.readdirSync(path.join(dir, "migrations")).filter((f) => f.endsWith(".sql")).sort()
for (const m of migs) erros += await rodar(m, fs.readFileSync(path.join(dir, "migrations", m), "utf8"))
erros += await rodar("seed.sql", fs.readFileSync(path.join(dir, "seed.sql"), "utf8"))
erros += await rodar("seed.sql (2ª vez)", fs.readFileSync(path.join(dir, "seed.sql"), "utf8"))
erros += await rodar("seed-teste.sql", fs.readFileSync(path.join(dir, "seed-teste.sql"), "utf8"))
erros += await rodar("seed-teste.sql (2ª vez)", fs.readFileSync(path.join(dir, "seed-teste.sql"), "utf8"))
const tdir = path.join(dir, "tests")
if (fs.existsSync(tdir)) {
  for (const t of fs.readdirSync(tdir).filter((f) => f.endsWith(".sql")).sort()) {
    erros += await rodar("teste " + t, fs.readFileSync(path.join(tdir, t), "utf8"))
  }
}
if (process.env.SQL) {
  const r = await db.exec(process.env.SQL)
  console.log(JSON.stringify(r.map((x) => x.rows), null, 1))
}
console.log(erros ? `\n${erros} problema(s)` : "\ntudo verde")
process.exit(erros ? 1 : 0)
