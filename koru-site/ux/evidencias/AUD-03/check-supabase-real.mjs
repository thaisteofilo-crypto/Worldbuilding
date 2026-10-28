import { readFileSync } from "node:fs"
const env = Object.fromEntries(readFileSync(process.argv[2], "utf8").split(/\r?\n/).filter(l => /^[A-Z_]+=/.test(l)).map(l => { const i = l.indexOf("="); return [l.slice(0, i), l.slice(i + 1).trim().replace(/^"|"$/g, "")] }))
const URL_ = env.NEXT_PUBLIC_SUPABASE_URL, SR = env.SUPABASE_SERVICE_ROLE_KEY, ANON = env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const ref = new URL(URL_).hostname.split(".")[0]
const H = { apikey: SR, Authorization: `Bearer ${SR}` }
const log = (...a) => console.log(...a)
log(`AUD-03 · checks em Supabase REAL (projeto novo, ref ${ref.slice(0,4)}…) · ${new Date().toISOString()}`)
// bucket
let r = await fetch(`${URL_}/storage/v1/bucket/audio`, { headers: H }); const b = await r.json()
log(`\n== bucket audio == HTTP ${r.status} · public=${b.public} · file_size_limit=${b.file_size_limit} · mimes=${(b.allowed_mime_types||[]).join(",")}`)
// upload objeto de teste (64 KB) fora dos caminhos de faixa
const caminho = `teste-aud03/${Date.now()}.m4a`
const corpo = new Uint8Array(65536).map((_, i) => i % 251)
r = await fetch(`${URL_}/storage/v1/object/audio/${caminho}`, { method: "POST", headers: { ...H, "content-type": "audio/mp4", "x-upsert": "false" }, body: corpo })
log(`\n== upload de teste (service role, 65536 bytes, ${caminho}) == HTTP ${r.status}`)
// sobrescrever é negado? (sem upsert)
r = await fetch(`${URL_}/storage/v1/object/audio/${caminho}`, { method: "POST", headers: { ...H, "content-type": "audio/mp4" }, body: corpo })
log(`   reenvio no mesmo caminho sem upsert -> HTTP ${r.status} (esperado 400/409: nada é sobrescrito)`)
// signed url
r = await fetch(`${URL_}/storage/v1/object/sign/audio/${caminho}`, { method: "POST", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify({ expiresIn: 21600 }) })
const s = await r.json(); const assinada = `${URL_}/storage/v1${s.signedURL}`
log(`\n== signed URL (6 h) == HTTP ${r.status}`)
// 1) Range
r = await fetch(assinada, { headers: { Range: "bytes=0-1" } }); const buf = new Uint8Array(await r.arrayBuffer())
log(`\n== 1) GET signed URL com Range: bytes=0-1 == HTTP ${r.status} · content-range=${r.headers.get("content-range")} · bytes recebidos=${buf.length} · accept-ranges=${r.headers.get("accept-ranges")} · content-type=${r.headers.get("content-type")}`)
log(`   ${r.status === 206 && buf.length === 2 ? "PASSA" : "FALHA"}`)
r = await fetch(assinada, { headers: { Range: "bytes=32768-" } }); await r.arrayBuffer()
log(`   Range: bytes=32768- (salto no meio) -> HTTP ${r.status} · ${r.headers.get("content-range")}`)
// 2) sem token
const semToken = [
  ["object/audio (sem token, sem chave)", `${URL_}/storage/v1/object/audio/${caminho}`, {}],
  ["object/public/audio (rota pública)", `${URL_}/storage/v1/object/public/audio/${caminho}`, {}],
  ["object/audio com chave anon", `${URL_}/storage/v1/object/audio/${caminho}`, { apikey: ANON, Authorization: `Bearer ${ANON}` }],
  ["object/sign/audio sem token", `${URL_}/storage/v1/object/sign/audio/${caminho}`, {}],
  ["signed URL com token adulterado", assinada.replace(/token=([^&]{10})/, "token=xxxxxxxxxx"), {}],
]
log(`\n== 2) GET sem token válido -> 400/403 ==`)
let ok2 = true
for (const [nome, u, h] of semToken) { r = await fetch(u, { headers: h }); await r.arrayBuffer(); const bom = [400, 401, 403, 404].includes(r.status) && r.status !== 200; ok2 &&= bom; log(`   ${nome}: HTTP ${r.status} ${bom ? "ok" : "VAZOU"}`) }
log(`   ${ok2 ? "PASSA" : "FALHA"}`)
// listar como anon
r = await fetch(`${URL_}/storage/v1/object/list/audio`, { method: "POST", headers: { apikey: ANON, Authorization: `Bearer ${ANON}`, "content-type": "application/json" }, body: JSON.stringify({ prefix: "teste-aud03" }) })
const lista = await r.json().catch(() => null)
log(`   listar o bucket como anon: HTTP ${r.status} · itens visíveis=${Array.isArray(lista) ? lista.length : "-"} (esperado 0)`)
// faixas publicadas
r = await fetch(`${URL_}/rest/v1/audio_tracks?select=slug,estado,versao&estado=eq.publicada`, { headers: H }); const pub = await r.json()
log(`\n== faixas publicadas no banco real == HTTP ${r.status} · ${Array.isArray(pub) ? pub.length : JSON.stringify(pub).slice(0,120)}`)
r = await fetch(`${URL_}/rest/v1/audio_tracks?select=slug&limit=1`, { headers: { apikey: ANON, Authorization: `Bearer ${ANON}` } })
log(`   audio_tracks como anon: HTTP ${r.status} · ${(await r.text()).slice(0,80)}`)
// limpeza
r = await fetch(`${URL_}/storage/v1/object/audio`, { method: "DELETE", headers: { ...H, "content-type": "application/json" }, body: JSON.stringify({ prefixes: [caminho] }) })
log(`\n== limpeza: objeto de teste apagado == HTTP ${r.status}`)
