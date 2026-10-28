#!/usr/bin/env node
/*
 * Prova ponta a ponta no projeto Supabase NOVO (SUP-01, SUP-02, SEG-03).
 * Rodar uma vez, depois de `node scripts/supabase-setup.mjs`, dentro de koru-viewer:
 *
 *   SUPABASE_ACCESS_TOKEN=<token da conta> node scripts/supabase-projeto-novo.mjs
 *
 * Lê de .env.local (ou do ambiente): NEXT_PUBLIC_SUPABASE_URL,
 * NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_DB_URL. O token vem de
 * supabase.com/dashboard/account/tokens e não é gravado em lugar nenhum.
 *
 * Faz, nesta ordem, e para no primeiro passo vermelho:
 *   1. o host do .env.local resolve e não é o projeto antigo apagado;
 *   2. `supabase-setup.mjs --verificar` (migrations, seed, buckets, Vault);
 *   3. os 6 arquivos pgTAP de supabase/tests no banco real (cada um em begin/rollback);
 *   4. Security e Performance Advisors oficiais (Management API): 0 ERROR, 0 WARN;
 *   5. dispara o workflow supabase-keepalive.yml (gh) e espera o resultado.
 * Saída sem segredos (o ref do projeto vira <ref>) em
 *   ux/evidencias/SUP-01/projeto-novo.txt e ux/evidencias/SUP-02/advisors-projeto-novo.json.
 */

import fs from "node:fs"
import path from "node:path"
import { execFileSync, spawnSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import pg from "pg"

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const EVID = path.join(RAIZ, "..", "ux", "evidencias")
const REF_ANTIGO = ["aaegowtthd", "gvbidmggct"].join("")

const env = { ...process.env }
try {
  for (const l of fs.readFileSync(path.join(RAIZ, ".env.local"), "utf8").split(/\r?\n/)) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*"?(.*?)"?\s*$/)
    if (m && env[m[1]] === undefined) env[m[1]] = m[2]
  }
} catch {}

const url = env.NEXT_PUBLIC_SUPABASE_URL ?? ""
const ref = (url.match(/^https:\/\/([a-z0-9]+)\.supabase\.co/) ?? [])[1] ?? ""
const segredos = [ref, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, env.SUPABASE_SERVICE_ROLE_KEY, env.SUPABASE_DB_URL, env.SUPABASE_ACCESS_TOKEN].filter((s) => s && s.length > 6)
const limpar = (t) => segredos.reduce((a, s) => a.split(s).join(s === ref ? "<ref>" : "<segredo>"), String(t))

const log = [`# Projeto Supabase novo · ${new Date().toISOString()}`]
const out = (t) => { const l = limpar(t); console.log(l); log.push(l) }
const salvar = () => fs.writeFileSync(path.join(EVID, "SUP-01", "projeto-novo.txt"), log.join("\n") + "\n")
const falhar = (t) => { out("✘ " + t); salvar(); process.exit(1) }

// 1. Host
if (!ref) falhar("NEXT_PUBLIC_SUPABASE_URL ausente ou fora do formato https://<ref>.supabase.co")
if (ref === REF_ANTIGO) falhar(".env.local ainda aponta para o projeto antigo (apagado). Cole as chaves do projeto novo (SUPABASE-SETUP.md, passo 2).")
const saude = await fetch(`${url}/auth/v1/health`, { headers: { apikey: env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "" } }).then((r) => r.status, (e) => `erro ${e.cause?.code ?? e.message}`)
if (saude !== 200) falhar(`host do projeto não responde (/auth/v1/health → ${saude})`)
out("✔ 1. host do projeto novo responde (/auth/v1/health 200)")

// 2. Setup --verificar
const v = spawnSync(process.execPath, [path.join(RAIZ, "scripts", "supabase-setup.mjs"), "--verificar"], { cwd: RAIZ, env, encoding: "utf8" })
out((v.stdout + v.stderr).trim())
if (v.status !== 0) falhar("2. supabase-setup.mjs --verificar falhou")
out("✔ 2. supabase-setup.mjs --verificar")

// 3. pgTAP no banco real
if (!env.SUPABASE_DB_URL) falhar("SUPABASE_DB_URL ausente no .env.local")
const c = new pg.Client({ connectionString: env.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } })
await c.connect()
let ok = 0, falhas = 0
for (const t of fs.readdirSync(path.join(RAIZ, "supabase", "tests")).filter((f) => f.endsWith(".sql")).sort()) {
  try {
    const res = [await c.query(fs.readFileSync(path.join(RAIZ, "supabase", "tests", t), "utf8"))].flat()
    const ls = res.flatMap((r) => (r.rows ?? []).flatMap((row) => Object.values(row).map(String)))
    const o = ls.filter((l) => /^ok \d/.test(l)).length, f = ls.filter((l) => /^not ok \d/.test(l))
    ok += o; falhas += f.length
    out(`  ${f.length ? "✘" : "✔"} ${t}: ${o} ok, ${f.length} falhas${f.length ? "\n    " + f.join("\n    ") : ""}`)
  } catch (e) { falhas++; out(`  ✘ ${t}: ${e.message}`) }
  await c.query("rollback").catch(() => {})
}
await c.end()
if (falhas) falhar(`3. pgTAP: ${ok} ok, ${falhas} falhas`)
out(`✔ 3. pgTAP no projeto real: ${ok} ok, 0 falhas`)

// 4. Advisors oficiais
if (!env.SUPABASE_ACCESS_TOKEN) falhar("4. SUPABASE_ACCESS_TOKEN ausente (supabase.com/dashboard/account/tokens)")
const advisors = {}
for (const tipo of ["security", "performance"]) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/advisors/${tipo}`, { headers: { Authorization: `Bearer ${env.SUPABASE_ACCESS_TOKEN}` } })
  if (!r.ok) falhar(`4. Advisors ${tipo}: HTTP ${r.status}`)
  const lints = (await r.json()).lints ?? []
  advisors[tipo] = { ERROR: 0, WARN: 0, INFO: 0, lints: lints.map((l) => ({ nome: l.name, nivel: l.level, detalhe: limpar(l.detail ?? "") })) }
  for (const l of lints) advisors[tipo][l.level] = (advisors[tipo][l.level] ?? 0) + 1
  out(`  Advisors ${tipo}: ${advisors[tipo].ERROR} ERROR, ${advisors[tipo].WARN} WARN, ${advisors[tipo].INFO} INFO`)
}
fs.writeFileSync(path.join(EVID, "SUP-02", "advisors-projeto-novo.json"), JSON.stringify({ em: new Date().toISOString(), advisors }, null, 2))
if (Object.values(advisors).some((a) => a.ERROR || a.WARN)) falhar("4. Advisors com ERROR ou WARN")
out("✔ 4. Advisors oficiais: 0 ERROR, 0 WARN")

// 5. Keep-alive no GitHub
try {
  execFileSync("gh", ["workflow", "run", "supabase-keepalive.yml", "--ref", "main"], { stdio: "pipe" })
  await new Promise((r) => setTimeout(r, 8000))
  const id = JSON.parse(execFileSync("gh", ["run", "list", "--workflow", "supabase-keepalive.yml", "-L", "1", "--json", "databaseId"], { encoding: "utf8" }))[0]?.databaseId
  spawnSync("gh", ["run", "watch", String(id), "--exit-status"], { stdio: "ignore", timeout: 180_000 })
  const run = JSON.parse(execFileSync("gh", ["run", "view", String(id), "--json", "conclusion,url,createdAt"], { encoding: "utf8" }))
  out(`  keep-alive: ${run.conclusion} · ${run.createdAt} · ${run.url}`)
  if (run.conclusion !== "success") falhar("5. keep-alive não ficou verde (confira os segredos SUPABASE_URL e SUPABASE_ANON_KEY no GitHub)")
} catch (e) { falhar(`5. gh: ${e.message}`) }
out("✔ 5. keep-alive verde no projeto novo")
salvar()
