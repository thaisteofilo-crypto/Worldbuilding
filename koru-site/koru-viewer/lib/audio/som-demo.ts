import "server-only"

import { isOffline } from "@/lib/offline"
import { SEGUNDOS_DEMO } from "@/lib/audio/faixa"

/*
 * Áudio de demonstração do modo KORU_OFFLINE (nunca em produção: responde
 * 404 com NODE_ENV=production). Gera um WAV mono de 8 kHz com um tom suave
 * por parágrafo, subindo e descendo numa escala pentatônica, com pausa
 * curta no fim de cada um: dá para ouvir a troca de parágrafo e conferir a
 * sincronia. Suporta Range (206) para o seek funcionar como no Storage.
 */

const TAXA = 8000
const ESCALA = [196, 220, 247, 294, 330, 392, 330, 294, 247, 220]

function gerarWav(paragrafos: number): Buffer {
  const porParagrafo = SEGUNDOS_DEMO * TAXA
  const amostras = paragrafos * porParagrafo
  const buf = Buffer.alloc(44 + amostras)
  buf.write("RIFF", 0)
  buf.writeUInt32LE(36 + amostras, 4)
  buf.write("WAVE", 8)
  buf.write("fmt ", 12)
  buf.writeUInt32LE(16, 16)
  buf.writeUInt16LE(1, 20) // PCM
  buf.writeUInt16LE(1, 22) // mono
  buf.writeUInt32LE(TAXA, 24)
  buf.writeUInt32LE(TAXA, 28) // byte rate (8 bits mono)
  buf.writeUInt16LE(1, 32)
  buf.writeUInt16LE(8, 34)
  buf.write("data", 36)
  buf.writeUInt32LE(amostras, 40)

  const tom = porParagrafo - TAXA * 0.8 // 0,8 s de silêncio no fim
  const rampa = TAXA * 0.25
  for (let p = 0; p < paragrafos; p++) {
    const f = ESCALA[p % ESCALA.length]
    for (let i = 0; i < porParagrafo; i++) {
      let v = 0
      if (i < tom) {
        const env = Math.min(1, i / rampa, (tom - i) / rampa)
        const t = i / TAXA
        v = 0.16 * env * (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t))
      }
      buf[44 + p * porParagrafo + i] = Math.max(0, Math.min(255, Math.round(128 + v * 127)))
    }
  }
  return buf
}

const cache = new Map<number, Buffer>()

export async function responderSomDemo(request: Request): Promise<Response> {
  if (!isOffline()) return new Response("Não encontrado", { status: 404 })

  const n = Math.max(1, Math.min(400, Number(new URL(request.url).searchParams.get("n")) || 1))
  let wav = cache.get(n)
  if (!wav) {
    wav = gerarWav(n)
    cache.set(n, wav)
  }

  const total = wav.length
  const cabecalhos = {
    "Content-Type": "audio/wav",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store",
  }
  const range = request.headers.get("range")
  const m = range?.match(/bytes=(\d*)-(\d*)/)
  if (m) {
    const ini = m[1] ? Number(m[1]) : Math.max(0, total - Number(m[2]))
    const fim = m[1] && m[2] ? Math.min(Number(m[2]), total - 1) : total - 1
    if (ini >= total || ini > fim) {
      return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${total}` } })
    }
    return new Response(new Uint8Array(wav.subarray(ini, fim + 1)), {
      status: 206,
      headers: { ...cabecalhos, "Content-Range": `bytes ${ini}-${fim}/${total}`, "Content-Length": String(fim - ini + 1) },
    })
  }
  return new Response(new Uint8Array(wav), { headers: { ...cabecalhos, "Content-Length": String(total) } })
}
