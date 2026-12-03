import "server-only"

/*
 * Áudio (AUD-03). Bucket `audio` privado; caminho versionado
 * <secao>/<doc>/<versão>.m4a, nunca sobrescrito (cacheControl de 1 ano).
 * A leitora recebe uma signed URL de 6 h gerada no servidor e reutilizada
 * por 5 h (cache por obra), para o CDN do Storage servir do cache.
 * Upload: direto do navegador da autora para o Storage, com o token da
 * sessão dela (Authorization Bearer, só admin pela policy), x-upsert false e
 * cacheControl 31536000 nos metadados (area-audio.tsx). Até 6 MB, envio
 * padrão; acima, TUS com retomada. Depois finalizarUploadAudio() confere o
 * arquivo e marca "pronto".
 * Cache da signed URL: unstable_cache com revalidate de 5 h e tag "audio".
 * É o equivalente de `'use cache'` + cacheLife({ revalidate: 5 h }) +
 * cacheTag("audio"); a troca exige ligar cacheComponents no next.config,
 * o que muda o modelo de cache do site inteiro (fora desta área).
 */

import { unstable_cache } from "next/cache"
import { requireAdmin } from "@/lib/auth/require-admin"
import { getObra } from "./catalog"
import type { FaixaAudio, IdParagrafo, MapaParagrafos, TrechoParagrafo } from "@/lib/contracts"
import { isOffline } from "@/lib/offline"
import { obraPorSlug } from "@/lib/navigation"
import { readMarkdownFresh } from "@/lib/content"
import { prepararTexto } from "@/components/koru/content-utils"
import { paragrafosDe } from "@/components/admin/paragrafos"
import { mapaParaPublicar } from "@/lib/audio/mapa-publicacao"
import { revalidarAudio } from "@/lib/revalidate"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"
import type { Json } from "@/lib/supabase/database.types"

const BUCKET = "audio"
const VALIDADE_URL_S = 6 * 60 * 60
const CACHE_S = 5 * 60 * 60
const SLUG = /^(livro|contos|biblia)\/[a-z0-9-]+$/
/** Tamanho máximo aceito para um arquivo de narração. */
const LIMITE_AUDIO_BYTES = 200 * 1024 * 1024

function ehIdParagrafo(v: unknown): v is IdParagrafo {
  return typeof v === "string" && /^p-\d+$/.test(v)
}

/** Parse tipado do jsonb `mapa` (AUD-05): devolve null se algum trecho vier fora do contrato. */
function mapaValido(mapa: Json | null): MapaParagrafos | null {
  if (!Array.isArray(mapa)) return null
  const trechos: TrechoParagrafo[] = []
  for (const t of mapa) {
    if (t === null || typeof t !== "object" || Array.isArray(t)) return null
    const { paragrafo, inicio, fim } = t
    if (!ehIdParagrafo(paragrafo) || typeof inicio !== "number" || typeof fim !== "number") return null
    trechos.push({ paragrafo, inicio, fim })
  }
  return trechos
}

function mimeDoContrato(mime: string): FaixaAudio["mime"] {
  return mime === "audio/mpeg" || mime === "audio/aac" ? mime : "audio/mp4"
}

const faixaEmCache = unstable_cache(
  async (slug: string): Promise<FaixaAudio | null> => {
    const db = createAdminDb()
    const { data: faixa } = await db
      .from("audio_tracks")
      .select("id, slug, caminho, mime, duracao, versao, mapa")
      .eq("slug", slug)
      .eq("estado", "publicada")
      .maybeSingle()
    if (!faixa || !faixa.duracao) return null

    const { data: assinada } = await db.storage.from(BUCKET).createSignedUrl(faixa.caminho, VALIDADE_URL_S)
    if (!assinada?.signedUrl) return null

    return {
      id: faixa.id,
      slug: faixa.slug,
      url: assinada.signedUrl,
      mime: mimeDoContrato(faixa.mime),
      duracao: Number(faixa.duracao),
      versao: faixa.versao,
      publicada: true,
      mapa: mapaValido(faixa.mapa),
    }
  },
  ["audio:faixa:v1"],
  { revalidate: CACHE_S, tags: ["audio"] }
)

/** Faixa publicada da obra, com signed URL; null quando não há áudio. */
export async function getFaixa(slug: string): Promise<FaixaAudio | null> {
  if (!SLUG.test(slug) || isOffline() || !supabaseConfigurado()) return null
  try {
    // A obra precisa estar no ar para a leitora ouvir.
    const obra = await getObra(slug)
    if (!obra || obra.estado !== "no_ar") return null
    return await faixaEmCache(slug)
  } catch {
    return null
  }
}

interface UploadAudio {
  /** Endpoint TUS assinado. */
  url: string
  /** Caminho versionado de destino: audio/<doc>/<versão>.m4a */
  caminho: string
  versao: number
}

/**
 * Prepara um upload TUS (só admin). Cria a linha da nova versão em
 * "enviando" e devolve o endpoint resumable do Storage. O navegador da
 * autora envia com o próprio token (a policy só deixa admin gravar) e
 * `x-upsert: false` (nunca sobrescreve). null quando indisponível.
 */
export async function prepararUploadAudio(slug: string, mime: "audio/mp4" | "audio/mpeg" | "audio/wav" = "audio/mp4"): Promise<UploadAudio | null> {
  const sessao = await requireAdmin()
  if (!SLUG.test(slug) || isOffline() || !supabaseConfigurado()) return null

  const db = createAdminDb()
  const { data: ultima } = await db
    .from("audio_tracks")
    .select("versao")
    .eq("slug", slug)
    .order("versao", { ascending: false })
    .limit(1)
    .maybeSingle()
  const versao = (ultima?.versao ?? 0) + 1
  // MP3/WAV original só quando o navegador da autora não tem codificador AAC (AUD-04).
  const ext = mime === "audio/mpeg" ? "mp3" : mime === "audio/wav" ? "wav" : "m4a"
  const caminho = `${slug}/${versao}.${ext}`

  const { error } = await db.from("audio_tracks").insert({
    slug,
    versao,
    caminho,
    mime,
    estado: "enviando",
    criado_por: sessao.userId === "offline" ? null : sessao.userId,
  })
  if (error) return null

  const host = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).host.replace(".supabase.co", ".storage.supabase.co")
  return { url: `https://${host}/storage/v1/upload/resumable`, caminho, versao }
}

type ResultadoAudio =
  | { ok: true; id: string; duracao: number }
  | { ok: false; mensagem: string }

/** Lê duração e canais de um M4A com o índice (moov) no começo. */
function lerCabecalhoMp4(buf: Uint8Array): { ftyp: boolean; duracao: number | null; moovNoInicio: boolean } {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  const tipo = (o: number) => String.fromCharCode(buf[o], buf[o + 1], buf[o + 2], buf[o + 3])
  const ftyp = buf.length > 12 && tipo(4) === "ftyp"
  let duracao: number | null = null
  let moovNoInicio = false

  const varrer = (inicio: number, fim: number) => {
    let o = inicio
    while (o + 8 <= fim) {
      const tam = dv.getUint32(o)
      const t = tipo(o + 4)
      if (tam < 8) break
      if (t === "moov") {
        moovNoInicio = true
        varrer(o + 8, Math.min(o + tam, buf.length))
      } else if (t === "mvhd" && o + 32 <= buf.length) {
        const versao = buf[o + 8]
        if (versao === 0) {
          const escala = dv.getUint32(o + 20)
          const dur = dv.getUint32(o + 24)
          duracao = escala ? dur / escala : null
        } else if (o + 44 <= buf.length) {
          const escala = dv.getUint32(o + 28)
          const dur = Number(dv.getBigUint64(o + 32))
          duracao = escala ? dur / escala : null
        }
      }
      if (t === "mdat" && !moovNoInicio) break
      o += tam
    }
  }
  if (ftyp) varrer(0, buf.length)
  return { ftyp, duracao, moovNoInicio }
}

/**
 * Confere o arquivo enviado (só admin) e marca a versão como "pronto".
 * Aceita AAC em .m4a com o índice no começo (faststart), até 200 MB. O admin
 * converte WAV/MP3/M4A no navegador antes (lib/audio/converter-m4a.ts).
 * Mensagens em português, sem código, com uma ação de correção.
 */
export async function finalizarUploadAudio(slug: string, versao: number, duracaoCliente?: number): Promise<ResultadoAudio> {
  await requireAdmin()
  if (!SLUG.test(slug) || !Number.isInteger(versao) || versao < 1) {
    return { ok: false, mensagem: "Não encontramos este áudio. Envie o arquivo de novo." }
  }
  if (isOffline() || !supabaseConfigurado()) {
    return { ok: false, mensagem: "O envio de áudio precisa do banco ligado. Tente no site publicado." }
  }

  const db = createAdminDb()
  const { data: faixa } = await db
    .from("audio_tracks")
    .select("id, caminho")
    .eq("slug", slug)
    .eq("versao", versao)
    .maybeSingle()
  if (!faixa) return { ok: false, mensagem: "Não encontramos este áudio. Envie o arquivo de novo." }

  const falhar = async (mensagem: string): Promise<ResultadoAudio> => {
    await db.from("audio_tracks").update({ estado: "falhou", erro: mensagem }).eq("id", faixa.id)
    return { ok: false, mensagem }
  }

  await db.from("audio_tracks").update({ estado: "preparando" }).eq("id", faixa.id)

  const { data: assinada } = await db.storage.from(BUCKET).createSignedUrl(faixa.caminho, 120)
  if (!assinada?.signedUrl) return falhar("O arquivo não chegou inteiro. Envie de novo.")

  const resp = await fetch(assinada.signedUrl, { headers: { Range: "bytes=0-524287" } })
  if (!resp.ok) return falhar("O arquivo não chegou inteiro. Envie de novo.")
  const total = Number(resp.headers.get("content-range")?.split("/")[1] ?? resp.headers.get("content-length") ?? 0)
  const cabeca = new Uint8Array(await resp.arrayBuffer())

  if (total > LIMITE_AUDIO_BYTES) return falhar("O arquivo passa de 200 MB. Divida a gravação em partes menores e envie de novo.")
  // MP3/WAV original (navegador sem AAC): confere a assinatura; a duração vem
  // do aparelho, que já tocou o arquivo, limitada a 6 h.
  const ehWav = faixa.caminho.endsWith(".wav")
  if (faixa.caminho.endsWith(".mp3") || ehWav) {
    const txt = (i: number) => String.fromCharCode(cabeca[i], cabeca[i + 1], cabeca[i + 2], cabeca[i + 3])
    const id3 = cabeca[0] === 0x49 && cabeca[1] === 0x44 && cabeca[2] === 0x33
    const quadro = cabeca[0] === 0xff && (cabeca[1] & 0xe0) === 0xe0
    const assinatura = ehWav ? txt(0) === "RIFF" && txt(8) === "WAVE" : id3 || quadro
    const dur = Number(duracaoCliente)
    if (!assinatura || !Number.isFinite(dur) || dur <= 0 || dur > 6 * 3600) {
      return falhar("O áudio não foi preparado no envio. Escolha o arquivo de novo.")
    }
    const kbpsMp3 = total ? (total * 8) / dur / 1000 : 0
    if (!ehWav && kbpsMp3 > 320) return falhar("O áudio não foi preparado no envio. Escolha o arquivo de novo.")
    await db
      .from("audio_tracks")
      .update({ estado: "pronto", duracao: Math.round(dur * 100) / 100, bytes: total || null, erro: null })
      .eq("id", faixa.id)
    return { ok: true, id: faixa.id, duracao: dur }
  }

  const mp4 = lerCabecalhoMp4(cabeca)
  if (!mp4.ftyp) return falhar("O áudio não foi preparado no envio. Escolha o arquivo de novo.")
  // M4A original do celular (sem AAC no navegador) pode ter o índice no fim:
  // aceita com a duração do aparelho; o player busca o índice por Range.
  const durCliente = Number(duracaoCliente)
  if (!mp4.duracao && Number.isFinite(durCliente) && durCliente > 0 && durCliente <= 6 * 3600) mp4.duracao = durCliente
  if (!mp4.duracao) {
    return falhar("O áudio não foi preparado no envio. Escolha o arquivo de novo.")
  }
  const kbps = total && mp4.duracao ? (total * 8) / mp4.duracao / 1000 : 0
  if (kbps > 320) return falhar("O áudio não foi preparado no envio. Escolha o arquivo de novo.")

  await db
    .from("audio_tracks")
    .update({ estado: "pronto", duracao: Math.round(mp4.duracao * 100) / 100, bytes: total || null, erro: null })
    .eq("id", faixa.id)
  return { ok: true, id: faixa.id, duracao: mp4.duracao }
}

/** Mapa conferido (ou gerado) para a faixa da obra, a partir do texto publicado. */
async function mapaDaObra(slug: string, mapa: MapaParagrafos | null, duracao: number): Promise<MapaParagrafos | null> {
  const obra = obraPorSlug(slug)
  if (!obra?.caminho || !(duracao > 0)) return null
  const doc = await readMarkdownFresh(obra.caminho)
  return mapaParaPublicar(mapa, paragrafosDe(prepararTexto(doc.content).corpo), duracao)
}

/** Publica a versão (arquiva a anterior sem cortar quem está ouvindo). Só admin. */
async function publicarAudio(id: string, mapa: MapaParagrafos | null = null): Promise<boolean> {
  await requireAdmin()
  if (isOffline() || !supabaseConfigurado()) return false
  const db = createAdminDb()
  if (mapa) await db.from("audio_tracks").update({ mapa: mapa.map((t): Json => ({ paragrafo: t.paragrafo, inicio: t.inicio, fim: t.fim })) }).eq("id", id)
  const { data: faixa } = await db.from("audio_tracks").select("slug").eq("id", id).maybeSingle()
  const { error } = await db.rpc("publicar_audio", { p_id: id })
  if (error || !faixa) return false
  revalidarAudio(faixa.slug)
  return true
}

/**
 * Publica a versão `versao` do áudio da obra, ou tira o áudio do ar com
 * `null` (P8, contrato pedido pela P5 para "Publicar áudio" e "Tirar do ar").
 * Devolve a versão que estava no ar antes, para o "Desfazer". Só admin.
 */
export async function publicarFaixa(
  slug: string,
  versao: number | null,
  mapa: MapaParagrafos | null = null
): Promise<{ ok: true; anterior: number | null } | { ok: false }> {
  await requireAdmin()
  if (!SLUG.test(slug) || isOffline() || !supabaseConfigurado()) return { ok: false }
  const db = createAdminDb()
  const { data: noAr } = await db
    .from("audio_tracks")
    .select("versao")
    .eq("slug", slug)
    .eq("estado", "publicada")
    .maybeSingle()
  const anterior = noAr?.versao ?? null

  if (versao === null) {
    const { error } = await db
      .from("audio_tracks")
      .update({ estado: "arquivada" })
      .eq("slug", slug)
      .eq("estado", "publicada")
    if (error) return { ok: false }
    revalidarAudio(slug)
    return { ok: true, anterior }
  }

  const { data: faixa } = await db
    .from("audio_tracks")
    .select("id, duracao")
    .eq("slug", slug)
    .eq("versao", versao)
    .maybeSingle()
  if (!faixa) return { ok: false }
  // AUD-05: nenhuma faixa vai ao ar sem mapa p-N válido (o do admin, se
  // estiver certo; senão o automático gerado aqui do texto e da duração).
  const final = await mapaDaObra(slug, mapa, Number(faixa.duracao))
  if (!final || !(await publicarAudio(faixa.id, final))) return { ok: false }
  return { ok: true, anterior }
}
