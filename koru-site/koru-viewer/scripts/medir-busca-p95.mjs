// MUN-06: p95 de /api/search em 50 consultas (rodar contra `next start`).
// Uso: node scripts/medir-busca-p95.mjs http://localhost:3300
const base = process.argv[2] ?? "http://localhost:3000"
const termos = ["bomi veh", "luz", "amara", "akwu", "teto", "oruku", "ariku", "temiku", "regra", "isilo-ori"]
for (const q of termos) await fetch(`${base}/api/search?q=${encodeURIComponent(q)}`) // aquecimento
const tempos = []
for (let i = 0; i < 50; i++) {
  const t0 = performance.now()
  const r = await fetch(`${base}/api/search?q=${encodeURIComponent(termos[i % termos.length])}`)
  await r.text()
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  tempos.push(performance.now() - t0)
}
tempos.sort((a, b) => a - b)
const p = (x) => tempos[Math.ceil((x / 100) * tempos.length) - 1].toFixed(1)
console.log(JSON.stringify({ base, consultas: tempos.length, p50_ms: +p(50), p95_ms: +p(95), max_ms: +tempos.at(-1).toFixed(1), limite_ms: 300, aprovado: +p(95) <= 300, em: new Date().toISOString() }, null, 2))
