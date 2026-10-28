#!/usr/bin/env node
/*
 * SUP-01/02/03 sem Docker: roda o banco do Korú num PostgreSQL 17 REAL
 * (binários oficiais via `embedded-postgres`), com o pgTAP oficial (v1.3.3)
 * e os Advisors do Supabase (splinter.sql, o mesmo SQL do painel
 * Security/Performance Advisors). Faz, em ordem:
 *
 *   1. stubs do Supabase (papéis, auth, storage, cron) — sem o pgTAP mínimo;
 *   2. supabase/migrations em ordem, seed.sql 2x e seed-teste.sql 2x;
 *   3. supabase/tests/*.sql com pgTAP real (cada arquivo em begin/rollback);
 *   4. splinter (Advisors): conta ERROR / WARN / INFO;
 *   5. tabelas do schema public sem RLS;
 *   6. diff de tipos: banco real × lib/supabase/database.types.ts
 *      (colunas, tipo TS, nulidade, opcionalidade no Insert, funções, enums).
 *
 * Uso (as dependências ficam fora do projeto; não mexe em node_modules):
 *   mkdir /tmp/pgreal && cd /tmp/pgreal && npm i embedded-postgres@17.5.0-beta.15 pg
 *   PG_MODULES=/tmp/pgreal node scripts/supabase-testar-postgres-real.mjs [saida.json]
 *
 * Sai com código 1 se houver falha de pgTAP, Advisor ERROR/WARN, tabela sem
 * RLS ou diferença de tipos. Não substitui `supabase db diff --linked`
 * (precisa de projeto vivo) — ver ux/SUPABASE-SETUP.md.
 */
import fs from "fs"
import os from "os"
import path from "path"
import { createRequire } from "module"
import { fileURLToPath, pathToFileURL } from "url"

const raiz = path.join(path.dirname(fileURLToPath(import.meta.url)), "..")
const sb = path.join(raiz, "supabase")
const saida = process.argv[2]
const req = createRequire(path.join(process.env.PG_MODULES ?? raiz, "package.json"))
const { default: EmbeddedPostgres } = await import(pathToFileURL(req.resolve("embedded-postgres")).href)

const cache = path.join(os.tmpdir(), "koru-pgreal-cache")
fs.mkdirSync(cache, { recursive: true })
async function baixar(nome, url) {
  const f = path.join(cache, nome)
  if (!fs.existsSync(f)) {
    const r = await fetch(url)
    if (!r.ok) throw new Error(`download ${url}: ${r.status}`)
    fs.writeFileSync(f, await r.text())
  }
  return fs.readFileSync(f, "utf8")
}
const pgtapSql = (await baixar("pgtap-1.3.3.sql.in", "https://raw.githubusercontent.com/theory/pgtap/v1.3.3/sql/pgtap.sql.in"))
  .replace(/__OS__/g, process.platform)
  .replace(/__VERSION__/g, "1.33")
const splinter = await baixar("splinter.sql", "https://raw.githubusercontent.com/supabase/splinter/main/splinter.sql")

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "koru-pg-"))
const pg = new EmbeddedPostgres({ databaseDir: dataDir, user: "postgres", password: "postgres", port: 54329, persistent: false, initdbFlags: ["--encoding=UTF8", "--locale=C"], onLog: () => {}, onError: () => {} })
const rel = { inicio: new Date().toISOString(), postgres: null, etapas: [], pgtap: { ok: 0, falhas: 0, arquivos: [] }, advisors: {}, semRls: [], tipos: [] }
let erros = 0

function linhas(res) {
  const lista = Array.isArray(res) ? res : [res]
  return lista.flatMap((r) => (r?.rows ?? []).flatMap((row) => Object.values(row))).filter((v) => typeof v === "string")
}
const semExtensao = (sql) => sql.split("\n").filter((l) => !/^\s*create extension/i.test(l)).join("\n")

try {
  await pg.initialise()
  await pg.start()
  await pg.createDatabase("koru")
  const c = pg.getPgClient("koru")
  await c.connect()
  rel.postgres = (await c.query("select version()")).rows[0].version
  console.log(rel.postgres)

  async function etapa(nome, sql) {
    try {
      await c.query(sql)
      rel.etapas.push({ nome, ok: true })
      console.log(`✔ ${nome}`)
    } catch (e) {
      erros++
      rel.etapas.push({ nome, ok: false, erro: e.message })
      console.log(`✘ ${nome}: ${e.message}`)
      await c.query("rollback").catch(() => {})
    }
  }

  // 1. Supabase mínimo (sem o pgTAP de mentira) + pgTAP real em extensions
  const stub = fs.readFileSync(path.join(sb, "pglite", "stubs-supabase.sql"), "utf8").split("-- pgTAP mínimo")[0]
  await etapa("stubs supabase", stub + "\nalter database koru set search_path = public, extensions;")
  await c.query("set search_path = public, extensions")
  await etapa("pgTAP 1.3.3 (oficial)", "set search_path = extensions;\n" + pgtapSql + "\nset search_path = public, extensions;")
  // pg_net/vault só existem no Supabase: as migrations usam via execute dinâmico.

  // 2. migrations + seeds 2x
  for (const m of fs.readdirSync(path.join(sb, "migrations")).filter((f) => f.endsWith(".sql")).sort())
    await etapa(m, semExtensao(fs.readFileSync(path.join(sb, "migrations", m), "utf8")))
  for (const s of ["seed.sql", "seed.sql", "seed-teste.sql", "seed-teste.sql"])
    await etapa(s + (rel.etapas.some((e) => e.nome.startsWith(s)) ? " (2ª vez)" : ""), fs.readFileSync(path.join(sb, s), "utf8"))

  // 3. pgTAP real
  for (const t of fs.readdirSync(path.join(sb, "tests")).filter((f) => f.endsWith(".sql")).sort()) {
    const sql = semExtensao(fs.readFileSync(path.join(sb, "tests", t), "utf8"))
    try {
      const ls = linhas(await c.query(sql))
      const ok = ls.filter((l) => /^ok \d/.test(l)).length
      const falhas = ls.filter((l) => /^not ok \d/.test(l))
      rel.pgtap.ok += ok
      rel.pgtap.falhas += falhas.length
      rel.pgtap.arquivos.push({ arquivo: t, ok, falhas })
      erros += falhas.length
      console.log(`✔ teste ${t} · ${ok} ok, ${falhas.length} falhas`)
      for (const f of falhas) console.log("   ✘ " + f)
    } catch (e) {
      erros++
      rel.pgtap.arquivos.push({ arquivo: t, erro: e.message })
      console.log(`✘ teste ${t}: ${e.message}`)
    }
    await c.query("rollback").catch(() => {})
  }

  // 4. Advisors (splinter): todas as lints, nível por nível
  // (as funções pg_temp criadas pelos testes não contam)
  await c.query("discard temp")
  const c2 = pg.getPgClient("koru")
  await c2.connect()
  const adv = [await c2.query("begin;\n" + splinter)].flat().filter((r) => r.command === "SELECT").pop()
  await c2.query("rollback")
  await c2.end()
  const achados = (adv?.rows ?? []).map((r) => ({ nome: r.name, nivel: r.level, categorias: r.categories, detalhe: r.detail }))
  for (const n of ["ERROR", "WARN", "INFO"]) rel.advisors[n] = achados.filter((a) => a.nivel === n).length
  rel.advisors.achados = achados
  console.log(`Advisors: ${rel.advisors.ERROR} ERROR, ${rel.advisors.WARN} WARN, ${rel.advisors.INFO} INFO`)
  for (const a of achados) console.log(`   ${a.nivel} ${a.nome}: ${a.detalhe}`)
  erros += rel.advisors.ERROR + rel.advisors.WARN

  // 5. RLS
  rel.semRls = (await c.query(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r','p') and not c.relrowsecurity order by 1`)).rows.map((r) => r.relname)
  console.log(`Tabelas public sem RLS: ${rel.semRls.length}${rel.semRls.length ? " → " + rel.semRls.join(", ") : ""}`)
  erros += rel.semRls.length

  // 6. diff de tipos (equivalente a `supabase gen types` + git diff)
  rel.tipos = await diffTipos(c)
  console.log(`Diff de tipos: ${rel.tipos.length} diferença(s)`)
  for (const d of rel.tipos) console.log("   ≠ " + d)
  erros += rel.tipos.length

  await c.end()
} catch (e) {
  erros++
  console.log("✘ " + (e.stack ?? e.message))
} finally {
  await pg.stop().catch(() => {})
  fs.rmSync(dataDir, { recursive: true, force: true })
}

rel.fim = new Date().toISOString()
rel.erros = erros
if (saida) fs.writeFileSync(saida, JSON.stringify(rel, null, 1))
console.log(erros ? `\n${erros} problema(s)` : "\ntudo verde")
process.exit(erros ? 1 : 0)

// ───────────────────────────────────────────────────────────────────────
async function diffTipos(c) {
  const ts = fs.readFileSync(path.join(raiz, "lib", "supabase", "database.types.ts"), "utf8").replace(/\r/g, "").split("\n")
  // Lê o formato gerado: 6 espaços = tabela/função, 8 = Row/Insert/Args, 10 = coluna.
  const declarado = { tabelas: {}, funcoes: {}, enums: {} }
  let secao = null, item = null, parte = null
  for (let i = 0; i < ts.length; i++) {
    const l = ts[i]
    let m
    if ((m = l.match(/^    (Tables|Views|Functions|Enums|CompositeTypes): \{/))) { secao = m[1]; continue }
    if (secao === "Enums" && (m = l.match(/^      (\w+):(.*)$/))) {
      let corpo = m[2]
      while (ts[i + 1]?.match(/^        \|/)) corpo += ts[++i]
      declarado.enums[m[1]] = [...corpo.matchAll(/"([^"]+)"/g)].map((x) => x[1])
      continue
    }
    if ((m = l.match(/^      (\w+): \{$/))) {
      item = m[1]
      if (secao === "Tables") declarado.tabelas[item] = { Row: {}, Insert: {} }
      if (secao === "Functions") declarado.funcoes[item] = { args: [] }
      continue
    }
    if (secao === "Functions" && (m = l.match(/^        Args: (.*)$/))) {
      let corpo = m[1]
      if (corpo === "{") while (!ts[i + 1].match(/^        \}/)) corpo += " " + ts[++i].trim() + ";"
      declarado.funcoes[item].args = [...corpo.matchAll(/(\w+)\??:/g)].map((x) => x[1]).sort()
      continue
    }
    if ((m = l.match(/^        (Row|Insert|Update): \{/))) { parte = m[1]; continue }
    if (secao === "Tables" && (parte === "Row" || parte === "Insert") && (m = l.match(/^          (\w+)(\??): (.+)$/)))
      declarado.tabelas[item][parte][m[1]] = { opcional: m[2] === "?", tipo: m[3] }
  }

  const tsDe = (udt, tipo, cat) => {
    if (cat === "A") return tsDe(udt.replace(/^_/, ""), null, null) + "[]"
    if (cat === "E") return `Database["public"]["Enums"]["${udt}"]`
    if (/^(int2|int4|int8|float4|float8|numeric)$/.test(udt)) return "number"
    if (udt === "bool") return "boolean"
    if (/^jsonb?$/.test(udt)) return "Json"
    if (udt === "void") return "undefined"
    return "string"
  }
  const d = []
  const cols = (await c.query(`select c.table_name, c.column_name, c.is_nullable = 'YES' as nulo,
      (c.column_default is not null or c.is_identity = 'YES' or c.is_generated = 'ALWAYS') as tem_default,
      c.udt_name, t.typcategory as cat
    from information_schema.columns c join pg_type t on t.typname = c.udt_name
    join information_schema.tables tb on tb.table_schema = c.table_schema and tb.table_name = c.table_name and tb.table_type = 'BASE TABLE'
    where c.table_schema = 'public' order by 1, 2`)).rows
  const tabelasBanco = [...new Set(cols.map((r) => r.table_name))]
  if (!tabelasBanco.length) d.push("nenhuma tabela no schema public (migrations não aplicadas)")
  for (const t of tabelasBanco) if (!declarado.tabelas[t]) d.push(`tabela ${t} existe no banco e falta em database.types.ts`)
  for (const t of Object.keys(declarado.tabelas)) if (!tabelasBanco.includes(t)) d.push(`tabela ${t} está nos tipos e não existe no banco`)
  for (const r of cols) {
    const dec = declarado.tabelas[r.table_name]
    if (!dec) continue
    const esperado = tsDe(r.udt_name, null, r.cat) + (r.nulo ? " | null" : "")
    const row = dec.Row[r.column_name]
    if (!row) { d.push(`${r.table_name}.${r.column_name} falta em Row`); continue }
    if (row.tipo !== esperado) d.push(`${r.table_name}.${r.column_name} Row: tipos dizem "${row.tipo}", banco dá "${esperado}"`)
    const ins = dec.Insert[r.column_name]
    const opc = r.nulo || r.tem_default
    if (!ins) d.push(`${r.table_name}.${r.column_name} falta em Insert`)
    else if (ins.opcional !== opc) d.push(`${r.table_name}.${r.column_name} Insert: opcional=${ins.opcional}, banco pede ${opc}`)
  }
  for (const [t, dec] of Object.entries(declarado.tabelas))
    for (const col of Object.keys(dec.Row)) if (!cols.some((r) => r.table_name === t && r.column_name === col)) d.push(`${t}.${col} está nos tipos e não existe no banco`)

  const fns = (await c.query(`select p.proname, coalesce(array_to_string(p.proargnames[1:p.pronargs], ','), '') as args
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.prorettype <> 'trigger'::regtype and p.prokind = 'f'
      and not exists (select 1 from pg_depend dp where dp.objid = p.oid and dp.deptype = 'e') order by 1`)).rows
  for (const f of fns) {
    const dec = declarado.funcoes[f.proname]
    if (!dec) { d.push(`função ${f.proname} existe no banco e falta nos tipos`); continue }
    const a = f.args ? f.args.split(",").sort() : []
    if (a.join() !== dec.args.join()) d.push(`função ${f.proname}: args tipos [${dec.args}] × banco [${a}]`)
  }
  for (const f of Object.keys(declarado.funcoes)) if (!fns.some((x) => x.proname === f)) d.push(`função ${f} está nos tipos e não existe no banco`)

  const ens = (await c.query(`select t.typname, array_agg(e.enumlabel order by e.enumsortorder) as v from pg_type t
    join pg_enum e on e.enumtypid = t.oid join pg_namespace n on n.oid = t.typnamespace where n.nspname = 'public' group by 1`)).rows
  for (const e of ens) {
    const dec = declarado.enums[e.typname]
    const v = Array.isArray(e.v) ? e.v : String(e.v).replace(/[{}]/g, "").split(",")
    if (!dec) d.push(`enum ${e.typname} falta nos tipos`)
    else if (dec.join() !== v.join()) d.push(`enum ${e.typname}: tipos [${dec}] × banco [${v}]`)
  }
  for (const e of Object.keys(declarado.enums)) if (!ens.some((x) => x.typname === e)) d.push(`enum ${e} está nos tipos e não existe no banco`)
  return d
}
