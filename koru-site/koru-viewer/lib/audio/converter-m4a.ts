/*
 * Conversão no navegador (AUD-03, AUD-04): qualquer WAV, MP3 ou M4A que o
 * navegador saiba abrir vira M4A AAC-LC mono 64 kbps, com o índice (moov)
 * no começo (faststart) e volume integrado normalizado em -18 LUFS.
 * Sem dependências: decodifica com Web Audio, codifica com WebCodecs
 * (AudioEncoder) e monta o MP4 à mão (ftyp + moov + mdat).
 * Só roda no cliente (admin). Quando o navegador não tem codificador AAC,
 * devolve null e quem chama recusa com mensagem: nada sobe sem normalizar.
 * Um arquivo que o navegador não consegue decodificar lança ErroFormato
 * (a mensagem é de formato, nunca de conexão).
 */

/** O arquivo não decodifica como áudio. */
export class ErroFormato extends Error {
  constructor() {
    super("formato")
    this.name = "ErroFormato"
  }
}

const TAXA = 44100
const KBPS = 64
const ALVO_LUFS = -18
const PICO_MAX = 0.89 // ≈ -1 dBFS

interface ResultadoConversao {
  arquivo: File
  duracao: number
  lufsOriginal: number
}

async function aacDisponivel(): Promise<boolean> {
  if (typeof AudioEncoder === "undefined") return false
  try {
    const r = await AudioEncoder.isConfigSupported({
      codec: "mp4a.40.2",
      sampleRate: TAXA,
      numberOfChannels: 1,
      bitrate: KBPS * 1000,
    })
    return Boolean(r.supported)
  } catch {
    return false
  }
}

/** Decodifica, mistura em mono, normaliza e codifica. null = navegador sem AAC. */
export async function converterParaM4a(
  arquivo: File,
  aoProgredir?: (pct: number) => void
): Promise<ResultadoConversao | null> {
  if (!(await aacDisponivel())) return null

  const bruto = await arquivo.arrayBuffer()
  const ctx = new OfflineAudioContext(1, TAXA, TAXA)
  let decodificado: AudioBuffer
  try {
    decodificado = await ctx.decodeAudioData(bruto)
  } catch {
    throw new ErroFormato()
  }
  if (!(decodificado.duration > 0)) throw new ErroFormato()
  const quadros = Math.ceil(decodificado.duration * TAXA)

  // Mono em 44,1 kHz (o contexto offline mistura os canais e reamostra).
  const mono = await renderizar(decodificado, quadros, false)
  // Volume com ponderação K (BS.1770): prateleira alta + passa-altas.
  const ponderado = await renderizar(decodificado, quadros, true)
  const lufs = loudnessIntegrado(ponderado.getChannelData(0))

  const amostras = mono.getChannelData(0)
  let pico = 0
  for (let i = 0; i < amostras.length; i++) pico = Math.max(pico, Math.abs(amostras[i]))
  let ganho = Number.isFinite(lufs) ? Math.pow(10, (ALVO_LUFS - lufs) / 20) : 1
  if (pico > 0) ganho = Math.min(ganho, PICO_MAX / pico)
  if (ganho !== 1) for (let i = 0; i < amostras.length; i++) amostras[i] *= ganho

  const { quadrosAac, config } = await codificar(amostras, aoProgredir)
  const mp4 = montarM4a(quadrosAac, config, amostras.length)
  const nome = arquivo.name.replace(/\.[^.]+$/, "") + ".m4a"
  return {
    arquivo: new File([mp4 as Uint8Array<ArrayBuffer>], nome, { type: "audio/mp4" }),
    duracao: amostras.length / TAXA,
    lufsOriginal: lufs,
  }
}

async function renderizar(buf: AudioBuffer, quadros: number, ponderar: boolean): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(1, Math.max(1, quadros), TAXA)
  const fonte = ctx.createBufferSource()
  fonte.buffer = buf
  let saida: AudioNode = fonte
  if (ponderar) {
    const prateleira = ctx.createBiquadFilter()
    prateleira.type = "highshelf"
    prateleira.frequency.value = 1681
    prateleira.gain.value = 4
    const passaAltas = ctx.createBiquadFilter()
    passaAltas.type = "highpass"
    passaAltas.frequency.value = 38
    passaAltas.Q.value = 0.5
    saida.connect(prateleira)
    prateleira.connect(passaAltas)
    saida = passaAltas
  }
  saida.connect(ctx.destination)
  fonte.start()
  return ctx.startRendering()
}

/** Loudness integrado (LUFS) com blocos de 400 ms, porta absoluta e relativa. */
function loudnessIntegrado(x: Float32Array): number {
  const bloco = Math.round(0.4 * TAXA)
  const passo = Math.round(0.1 * TAXA)
  const energias: number[] = []
  for (let i = 0; i + bloco <= x.length; i += passo) {
    let s = 0
    for (let j = i; j < i + bloco; j++) s += x[j] * x[j]
    energias.push(s / bloco)
  }
  const lk = (e: number) => -0.691 + 10 * Math.log10(e)
  const abs = energias.filter((e) => e > 0 && lk(e) > -70)
  if (!abs.length) return -Infinity
  const media = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length
  const relativo = lk(media(abs)) - 10
  const finais = abs.filter((e) => lk(e) > relativo)
  return lk(media(finais.length ? finais : abs))
}

async function codificar(
  amostras: Float32Array,
  aoProgredir?: (pct: number) => void
): Promise<{ quadrosAac: Uint8Array[]; config: Uint8Array }> {
  const quadrosAac: Uint8Array[] = []
  const estado: { config: Uint8Array | null; falha: unknown } = { config: null, falha: null }
  const enc = new AudioEncoder({
    output: (chunk, meta) => {
      const b = new Uint8Array(chunk.byteLength)
      chunk.copyTo(b)
      quadrosAac.push(b)
      const desc = meta?.decoderConfig?.description
      if (desc && !estado.config) {
        estado.config =
          desc instanceof ArrayBuffer
            ? new Uint8Array(desc).slice()
            : new Uint8Array((desc as ArrayBufferView).buffer, (desc as ArrayBufferView).byteOffset, (desc as ArrayBufferView).byteLength).slice()
      }
    },
    error: (e) => {
      estado.falha = e
    },
  })
  enc.configure({ codec: "mp4a.40.2", sampleRate: TAXA, numberOfChannels: 1, bitrate: KBPS * 1000 })
  const PEDACO = TAXA // 1 s por vez
  for (let i = 0; i < amostras.length; i += PEDACO) {
    const parte = amostras.subarray(i, Math.min(i + PEDACO, amostras.length))
    const dados = new AudioData({
      format: "f32-planar",
      sampleRate: TAXA,
      numberOfFrames: parte.length,
      numberOfChannels: 1,
      timestamp: Math.round((i / TAXA) * 1e6),
      data: parte.slice(),
    })
    enc.encode(dados)
    dados.close()
    if (enc.encodeQueueSize > 20) await new Promise((r) => setTimeout(r, 0))
    aoProgredir?.(Math.min(99, Math.floor((i / amostras.length) * 100)))
  }
  await enc.flush()
  enc.close()
  if (estado.falha) throw estado.falha
  // AAC-LC 44,1 kHz mono: AudioSpecificConfig padrão quando o codificador não informa.
  return { quadrosAac, config: estado.config ?? new Uint8Array([0x12, 0x08]) }
}

/* ─── MP4 mínimo, faststart ─────────────────────────────────────────── */

function u32(n: number) {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
}
function u16(n: number) {
  return [(n >>> 8) & 255, n & 255]
}
function tipo(t: string) {
  return [...t].map((c) => c.charCodeAt(0))
}
function caixa(t: string, ...partes: (number[] | Uint8Array)[]): Uint8Array {
  const tam = 8 + partes.reduce((a, p) => a + p.length, 0)
  const out = new Uint8Array(tam)
  out.set([...u32(tam), ...tipo(t)], 0)
  let o = 8
  for (const p of partes) {
    out.set(p, o)
    o += p.length
  }
  return out
}
const cheia = (t: string, versao: number, flags: number, ...p: (number[] | Uint8Array)[]) =>
  caixa(t, [versao, (flags >>> 16) & 255, (flags >>> 8) & 255, flags & 255], ...p)
const MATRIZ = [...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x10000), ...u32(0), ...u32(0), ...u32(0), ...u32(0x40000000)]

function descritor(tag: number, corpo: number[]): number[] {
  return [tag, 0x80, 0x80, 0x80, corpo.length, ...corpo]
}

function montarM4a(quadros: Uint8Array[], asc: Uint8Array, totalAmostras: number): Uint8Array {
  const dur = totalAmostras
  const tamanhos = quadros.map((q) => q.length)
  const bytesMdat = tamanhos.reduce((a, b) => a + b, 0)
  const taxaMedia = Math.round((bytesMdat * 8 * TAXA) / Math.max(1, dur))

  const esds = cheia(
    "esds",
    0,
    0,
    descritor(0x03, [
      ...u16(1),
      0,
      ...descritor(0x04, [0x40, 0x15, 0, 0, 0, ...u32(KBPS * 1000), ...u32(taxaMedia), ...descritor(0x05, [...asc])]),
      ...descritor(0x06, [0x02]),
    ])
  )
  const mp4a = caixa(
    "mp4a",
    [0, 0, 0, 0, 0, 0, ...u16(1), 0, 0, 0, 0, 0, 0, 0, 0, ...u16(1), ...u16(16), 0, 0, 0, 0, ...u32(TAXA << 16)],
    esds
  )
  const stsd = cheia("stsd", 0, 0, u32(1), mp4a)
  const stts = cheia("stts", 0, 0, u32(1), u32(quadros.length), u32(1024))
  const stsc = cheia("stsc", 0, 0, u32(1), u32(1), u32(quadros.length), u32(1))
  const stszCorpo = new Uint8Array(8 + 4 * tamanhos.length)
  const dvs = new DataView(stszCorpo.buffer)
  dvs.setUint32(4, tamanhos.length)
  tamanhos.forEach((t, i) => dvs.setUint32(8 + 4 * i, t))
  const stsz = cheia("stsz", 0, 0, stszCorpo)

  const montarMoov = (offsetMdat: number) => {
    const stco = cheia("stco", 0, 0, u32(1), u32(offsetMdat))
    const stbl = caixa("stbl", stsd, stts, stsc, stsz, stco)
    const minf = caixa(
      "minf",
      cheia("smhd", 0, 0, [0, 0, 0, 0]),
      caixa("dinf", cheia("dref", 0, 0, u32(1), cheia("url ", 0, 1))),
      stbl
    )
    const mdia = caixa(
      "mdia",
      cheia("mdhd", 0, 0, u32(0), u32(0), u32(TAXA), u32(dur), u16(0x55c4), u16(0)),
      cheia("hdlr", 0, 0, u32(0), tipo("soun"), u32(0), u32(0), u32(0), [...tipo("Som"), 0]),
      minf
    )
    const tkhd = cheia("tkhd", 0, 3, u32(0), u32(0), u32(1), u32(0), u32(dur), u32(0), u32(0), u16(0), u16(0), u16(0x0100), u16(0), MATRIZ, u32(0), u32(0))
    const mvhd = cheia("mvhd", 0, 0, u32(0), u32(0), u32(TAXA), u32(dur), u32(0x10000), u16(0x0100), new Array(10).fill(0), MATRIZ, new Array(24).fill(0), u32(2))
    return caixa("moov", mvhd, caixa("trak", tkhd, mdia))
  }

  const ftyp = caixa("ftyp", tipo("M4A "), u32(0), tipo("M4A "), tipo("isom"), tipo("mp42"))
  const tamMoov = montarMoov(0).length
  const offsetMdat = ftyp.length + tamMoov + 8
  const moov = montarMoov(offsetMdat)

  const out = new Uint8Array(ftyp.length + moov.length + 8 + bytesMdat)
  out.set(ftyp, 0)
  out.set(moov, ftyp.length)
  let o = ftyp.length + moov.length
  out.set([...u32(8 + bytesMdat), ...tipo("mdat")], o)
  o += 8
  for (const q of quadros) {
    out.set(q, o)
    o += q.length
  }
  return out
}

/* ─── Faststart sem recodificar (memo do celular com moov no fim) ──────── */

const CONTEINERES = new Set(["moov", "trak", "mdia", "minf", "stbl"])

/**
 * Move o índice (moov) para logo depois do ftyp e corrige os deslocamentos
 * (stco/co64). Devolve o próprio arquivo se já está em faststart, ou null se
 * não for MP4/M4A. Funciona em qualquer navegador (só reorganiza bytes).
 */
export async function garantirFaststart(arquivo: File): Promise<File | null> {
  const buf = new Uint8Array(await arquivo.arrayBuffer())
  const dv = new DataView(buf.buffer)
  const nome = (o: number) => String.fromCharCode(buf[o + 4], buf[o + 5], buf[o + 6], buf[o + 7])
  const caixas: { tipo: string; ini: number; tam: number }[] = []
  for (let o = 0; o + 8 <= buf.length; ) {
    let tam = dv.getUint32(o)
    if (tam === 1) tam = Number(dv.getBigUint64(o + 8))
    else if (tam === 0) tam = buf.length - o
    if (tam < 8) return null
    caixas.push({ tipo: nome(o), ini: o, tam })
    o += tam
  }
  if (caixas[0]?.tipo !== "ftyp") return null
  const iMoov = caixas.findIndex((c) => c.tipo === "moov")
  const iMdat = caixas.findIndex((c) => c.tipo === "mdat")
  if (iMoov < 0 || iMdat < 0) return null
  if (iMoov < iMdat) return arquivo

  const moov = caixas[iMoov]
  const novoMoov = buf.slice(moov.ini, moov.ini + moov.tam)
  const dm = new DataView(novoMoov.buffer)
  const corrigir = (ini: number, fim: number) => {
    for (let o = ini; o + 8 <= fim; ) {
      const tam = dm.getUint32(o)
      if (tam < 8) return
      const t = String.fromCharCode(novoMoov[o + 4], novoMoov[o + 5], novoMoov[o + 6], novoMoov[o + 7])
      if (CONTEINERES.has(t)) corrigir(o + 8, o + tam)
      else if (t === "stco") {
        const n = dm.getUint32(o + 12)
        for (let k = 0; k < n; k++) dm.setUint32(o + 16 + 4 * k, dm.getUint32(o + 16 + 4 * k) + moov.tam)
      } else if (t === "co64") {
        const n = dm.getUint32(o + 12)
        for (let k = 0; k < n; k++) {
          const p = o + 16 + 8 * k
          dm.setBigUint64(p, dm.getBigUint64(p) + BigInt(moov.tam))
        }
      }
      o += tam
    }
  }
  corrigir(8, moov.tam)

  const ftyp = caixas[0]
  const partes: BlobPart[] = [buf.slice(0, ftyp.tam), novoMoov]
  caixas.forEach((c, i) => {
    if (i !== 0 && i !== iMoov) partes.push(buf.slice(c.ini, c.ini + c.tam))
  })
  return new File(partes, arquivo.name.replace(/\.[^.]+$/, "") + ".m4a", { type: "audio/mp4" })
}
