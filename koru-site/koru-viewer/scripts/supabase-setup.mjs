#!/usr/bin/env node
/*
 * Recria (ou atualiza) o banco do Korú num projeto Supabase novo. Idempotente:
 * rodar de novo só aplica o que falta.
 *
 *   node scripts/supabase-setup.mjs              aplica migrations + seed, buckets, Vault e admin
 *   node scripts/supabase-setup.mjs --verificar  só confere (não muda nada)
 *   node scripts/supabase-setup.mjs --seed-teste também carrega as leitoras de teste
 *                                                (só em banco de teste; recusa *.supabase.co sem --forcar)
 *
 * Lê as variáveis de .env.local (ou do ambiente):
 *   SUPABASE_DB_URL            conexão Postgres (Settings → Database → Connection string → URI)
 *   NEXT_PUBLIC_SUPABASE_URL   https://<ref>.supabase.co
 *   SUPABASE_SERVICE_ROLE_KEY  chave service_role (Settings → API)
 *   REVALIDATE_SECRET          opcional: segredo para a publicação agendada avisar o site
 *   SITE_URL                   opcional: endereço público do site (para o mesmo aviso)
 *   KORU_ADMIN_EMAIL           opcional: e-mail da conta da autora (vira admin)
 *
 * As migrations ficam registradas em supabase_migrations.schema_migrations,
 * a mesma tabela da Supabase CLI: `supabase db push` depois disso não repete nada.
 */

import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import pg from "pg"
import { createClient } from "@supabase/supabase-js"
import { compararCatalogo } from "./check-catalogo.mjs"

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
// KORU_SUPABASE_PASTA: só para testar o script contra uma cópia das migrations.
const PASTA_SUPABASE = process.env.KORU_SUPABASE_PASTA ?? path.join(RAIZ, "supabase")
const args = new Set(process.argv.slice(2))
const SO_VERIFICAR = args.has("--verificar")

const BUCKETS = [
  { id: "banners", public: true, fileSizeLimit: 52428800, allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm"] },
  { id: "card-images", public: true, fileSizeLimit: 10485760, allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"] },
  { id: "characters", public: true, fileSizeLimit: 10485760, allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"] },
  { id: "gallery", public: true, fileSizeLimit: 20971520, allowedMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "application/json"] },
  { id: "audio", public: false, fileSizeLimit: 209715200, allowedMimeTypes: ["audio/mp4", "audio/x-m4a", "audio/m4a", "audio/aac", "audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/wave"] },
]

/* ─── Saída ────────────────────────────────────────────────────────── */
const ok = (m) => console.log(`  ✓ ${m}`)
const aviso = (m) => console.log(`  ! ${m}`)
const etapa = (m) => console.log(`\n${m}`)
function parar(m) {
  console.error(`\n✗ ${m}\n`)
  process.exit(1)
}

/* ─── .env.local ───────────────────────────────────────────────────── */
function lerEnvLocal() {
  const arquivo = path.join(RAIZ, ".env.local")
  if (!fs.existsSync(arquivo)) return
  for (const linha of fs.readFileSync(arquivo, "utf8").split(/\r?\n/)) {
    const m = linha.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!m || process.env[m[1]]) continue
    process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, "$2")
  }
}

/* ─── Migrations ───────────────────────────────────────────────────── */
async function aplicarMigrations(db) {
  etapa("1/5 · Estrutura do banco (supabase/migrations)")
  await db.query(`
    create schema if not exists supabase_migrations;
    create table if not exists supabase_migrations.schema_migrations (
      version text primary key, statements text[], name text
    );`)
  const { rows } = await db.query("select version from supabase_migrations.schema_migrations")
  const aplicadas = new Set(rows.map((r) => r.version))
  const arquivos = fs.readdirSync(path.join(PASTA_SUPABASE, "migrations")).filter((f) => f.endsWith(".sql")).sort()

  for (const arquivo of arquivos) {
    const [versao, ...resto] = arquivo.replace(/\.sql$/, "").split("_")
    const nome = resto.join("_")
    if (aplicadas.has(versao)) {
      ok(`${arquivo} (já aplicada)`)
      continue
    }
    if (SO_VERIFICAR) {
      aviso(`${arquivo} ainda não aplicada`)
      continue
    }
    const sql = fs.readFileSync(path.join(PASTA_SUPABASE, "migrations", arquivo), "utf8")
    try {
      await db.query("begin")
      await db.query(sql)
      await db.query(
        "insert into supabase_migrations.schema_migrations (version, statements, name) values ($1, $2, $3)",
        [versao, [sql], nome]
      )
      await db.query("commit")
      ok(`${arquivo} aplicada`)
    } catch (e) {
      await db.query("rollback").catch(() => {})
      parar(`Falhou em ${arquivo}: ${e.message}\nNada desta migration ficou no banco. Corrija e rode de novo.`)
    }
  }
}

/* ─── Seed ─────────────────────────────────────────────────────────── */
async function aplicarSeed(db, arquivo) {
  const sql = fs.readFileSync(path.join(PASTA_SUPABASE, arquivo), "utf8")
  try {
    await db.query("begin")
    await db.query(sql)
    await db.query("commit")
    ok(`${arquivo} aplicado`)
  } catch (e) {
    await db.query("rollback").catch(() => {})
    parar(`Falhou em ${arquivo}: ${e.message}`)
  }
}

/* ─── Buckets (service role) ───────────────────────────────────────── */
async function garantirBuckets() {
  etapa("3/5 · Pastas de arquivos (Storage)")
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const chave = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !chave) {
    aviso("Sem NEXT_PUBLIC_SUPABASE_URL/SUPABASE_SERVICE_ROLE_KEY: pulei a conferência pelo Storage (a migration já cria as pastas).")
    return
  }
  let supabase, existentes
  try {
    supabase = createClient(url, chave, { auth: { persistSession: false } })
    const r = await supabase.storage.listBuckets()
    if (r.error) throw r.error
    existentes = r.data
  } catch (e) {
    aviso(`Não consegui falar com o Storage (${e.message}). A migration já cria as pastas; confira no painel.`)
    return
  }
  const ids = new Set((existentes ?? []).map((b) => b.id))
  for (const b of BUCKETS) {
    const opcoes = { public: b.public, fileSizeLimit: b.fileSizeLimit, allowedMimeTypes: b.allowedMimeTypes }
    if (ids.has(b.id)) {
      if (!SO_VERIFICAR) {
        const { error: e } = await supabase.storage.updateBucket(b.id, opcoes)
        // O plano gratuito limita arquivos a 50 MB: tenta de novo com esse teto.
        if (e) await supabase.storage.updateBucket(b.id, { ...opcoes, fileSizeLimit: Math.min(b.fileSizeLimit, 52428800) })
      }
      ok(`${b.id} (${b.public ? "pública" : "privada"})`)
    } else if (SO_VERIFICAR) {
      aviso(`${b.id} não existe`)
    } else {
      let { error: e } = await supabase.storage.createBucket(b.id, opcoes)
      if (e) ({ error: e } = await supabase.storage.createBucket(b.id, { ...opcoes, fileSizeLimit: Math.min(b.fileSizeLimit, 52428800) }))
      if (e) aviso(`${b.id}: ${e.message}`)
      else ok(`${b.id} criada (${b.public ? "pública" : "privada"})`)
    }
  }
}

/* ─── Vault (publicação agendada) ──────────────────────────────────── */
async function guardarSegredo(db, nome, valor) {
  const { rows } = await db.query("select id from vault.secrets where name = $1", [nome])
  if (rows[0]) await db.query("select vault.update_secret($1, $2)", [rows[0].id, valor])
  else await db.query("select vault.create_secret($1, $2)", [valor, nome])
}

async function configurarVault(db) {
  etapa("4/5 · Publicação agendada (Vault) e conta da autora")
  const site = process.env.SITE_URL
  const segredo = process.env.REVALIDATE_SECRET
  if (!site || !segredo) {
    aviso("Sem SITE_URL e REVALIDATE_SECRET: textos agendados entram no ar, mas o site só atualiza no próximo acesso ao cache (até 1 h).")
    return
  }
  if (segredo.length < 32) parar("REVALIDATE_SECRET precisa de pelo menos 32 caracteres.")
  if (SO_VERIFICAR) {
    const { rows } = await db.query("select count(*)::int n from vault.secrets where name in ('koru_site_url','koru_revalidate_secret')")
    if (rows[0].n === 2) ok("segredos no Vault")
    else aviso("segredos ainda não estão no Vault")
    return
  }
  try {
    await guardarSegredo(db, "koru_site_url", site.replace(/\/$/, ""))
    await guardarSegredo(db, "koru_revalidate_secret", segredo)
    ok("endereço do site e segredo guardados no Vault")
  } catch (e) {
    aviso(`Vault indisponível (${e.message}). Ative a extensão Vault no painel e rode de novo.`)
  }
}

/* ─── Admin ────────────────────────────────────────────────────────── */
async function promoverAdmin(db) {
  const email = process.env.KORU_ADMIN_EMAIL
  if (!email) {
    aviso("Sem KORU_ADMIN_EMAIL: nenhuma conta virou admin ainda.")
    return
  }
  const { rows } = await db.query("select id from auth.users where lower(email) = lower($1)", [email])
  if (!rows[0]) {
    aviso(`A conta ${email} ainda não existe. Crie em /entrar e rode este comando de novo.`)
    return
  }
  if (!SO_VERIFICAR) {
    await db.query(
      "insert into public.profiles (id, role) values ($1, 'admin') on conflict (id) do update set role = 'admin'",
      [rows[0].id]
    )
  }
  const { rows: p } = await db.query("select role from public.profiles where id = $1", [rows[0].id])
  if (p[0]?.role === "admin") ok(`${email} é admin`)
  else aviso(`${email} ainda não é admin`)
}

/* ─── Verificação ──────────────────────────────────────────────────── */
async function verificar(db) {
  etapa("5/5 · Conferência")
  const um = async (sql) => (await db.query(sql)).rows[0]
  const semRls = await um("select count(*)::int n from pg_tables where schemaname = 'public' and not rowsecurity")
  if (semRls.n === 0) ok("todas as tabelas com RLS")
  else aviso(`${semRls.n} tabela(s) sem RLS`)
  const exec = await um("select count(*)::int n from pg_proc where proname = 'exec_sql'")
  if (exec.n === 0) ok("sem exec_sql")
  else aviso("exec_sql existe (não deveria)")
  const legado = await um(
    "select count(*)::int n from public.site_content where key like 'publish.%' or key like 'status.%' or key like '%.title'"
  )
  if (legado.n === 0) ok("site_content sem chaves legadas")
  else aviso(`${legado.n} chave(s) legadas em site_content`)
  const jobs = await um("select count(*)::int n from cron.job where jobname like 'koru-%'")
  if (jobs.n === 5) ok("5 rotinas agendadas (pg_cron)")
  else aviso(`${jobs.n}/5 rotinas agendadas`)
  const { rows } = await db.query("select caminho from public.documents_catalog")
  const r = compararCatalogo(rows.map((x) => x.caminho), RAIZ)
  if (!r.semLinha.length && !r.semArquivo.length && !r.duplicados.length) ok(`catálogo 1:1 com content/ (${r.total} obras)`)
  else {
    for (const a of r.semLinha) aviso(`arquivo sem linha no catálogo: ${a}`)
    for (const c of r.semArquivo) aviso(`linha do catálogo sem arquivo: ${c}`)
  }
  const ka = await um("select public.registrar_keepalive() as em")
  ok(`banco respondeu (keep-alive ${new Date(ka.em).toLocaleString("pt-BR")})`)
}

/* ─── Principal ────────────────────────────────────────────────────── */
async function main() {
  lerEnvLocal()
  const url = process.env.SUPABASE_DB_URL ?? process.env.DATABASE_URL
  if (!url) {
    parar(
      "Falta SUPABASE_DB_URL no .env.local.\nNo painel do Supabase: Project Settings → Database → Connection string → URI (troque [YOUR-PASSWORD] pela senha do banco)."
    )
  }
  if (args.has("--seed-teste") && /supabase\.co/.test(url) && !args.has("--forcar")) {
    parar("--seed-teste cria 20 leitoras falsas. Use só num banco de teste (ou acrescente --forcar).")
  }

  const local = /localhost|127\.0\.0\.1/.test(url)
  const db = new pg.Client({ connectionString: url, ssl: local ? false : { rejectUnauthorized: false } })
  try {
    await db.connect()
  } catch (e) {
    parar(`Não consegui conectar ao banco: ${e.message}\nConfira a senha em SUPABASE_DB_URL e se o projeto não está pausado.`)
  }

  console.log(SO_VERIFICAR ? "Conferindo o banco do Korú…" : "Preparando o banco do Korú…")
  await aplicarMigrations(db)

  etapa("2/5 · Conteúdo inicial (supabase/seed.sql)")
  if (SO_VERIFICAR) ok("pulado (--verificar)")
  else {
    await aplicarSeed(db, "seed.sql")
    if (args.has("--seed-teste")) await aplicarSeed(db, "seed-teste.sql")
  }

  await garantirBuckets()
  await configurarVault(db)
  await promoverAdmin(db)
  await verificar(db)
  await db.end()
  console.log("\nPronto.\n")
}

main().catch((e) => parar(e.message))
