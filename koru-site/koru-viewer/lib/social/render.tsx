import "server-only"

import { ImageResponse } from "next/og"

import { hashTexto as hashSlug } from "@/lib/grafismo/base"

import { altSugerido } from "./alt-sugerido"
import { resolverPeca } from "./conteudo"
import { fontesOg } from "./fontes"
import { composicao, VERSAO_LAYOUT } from "./layouts"
import { FORMATOS, MAX_FRASE, nomeArquivo, type FormatoPeca, type Peca } from "./peca"

/*
 * Render das peças (P7, SOC-01): usado pela rota /og/[formato]/[...chave] e
 * pelos opengraph-image.tsx de cada segmento.
 *
 * Cache: a peça depende só de (layout, formato, chave, título, frase, host).
 * Esse conjunto vira a ETag; o PNG fica em memória (LRU curto) e a CDN guarda
 * por um ano (`s-maxage`), porque qualquer mudança de texto muda a URL ou a
 * ETag. A frase faz parte da URL.
 */

export const TAMANHO_OG = { width: FORMATOS.og.largura, height: FORMATOS.og.altura }

/** Frase final: `undefined` = padrão da obra; "" = sem frase; senão, limpa e limitada. */
function fraseFinal(peca: Peca, param: string | null | undefined): string | null {
  if (param === undefined || param === null) return peca.frase
  const limpa = param.replace(/\s+/g, " ").trim().slice(0, MAX_FRASE)
  return limpa || null
}

function hostDoSite(fallback: string): string {
  const env = process.env.NEXT_PUBLIC_SITE_URL
  try {
    if (env) return new URL(env).host
  } catch {
    /* env malformada: usa o host da requisição */
  }
  return fallback
}

const LIMITE_CACHE = 120
const cache = new Map<string, ArrayBuffer>()

/*
 * Render a frio (SOC-01, p95 ≤ 1,5 s): as fontes começam a ser lidas do
 * disco assim que o módulo carrega, não no primeiro pedido de imagem.
 */
void fontesOg().catch(() => null)

function guardar(chave: string, png: ArrayBuffer) {
  if (cache.size >= LIMITE_CACHE) cache.delete(cache.keys().next().value!)
  cache.set(chave, png)
}

async function pngDaPeca(
  formato: FormatoPeca,
  peca: Peca,
  frase: string | null,
  host: string,
  { semCache = false }: { semCache?: boolean } = {}
): Promise<{ png: ArrayBuffer; etag: string }> {
  const assinatura = [VERSAO_LAYOUT, formato, peca.chave, peca.titulo, peca.rotulo, frase ?? "", host].join("|")
  const etag = `"${hashSlug(assinatura).toString(36)}-${assinatura.length.toString(36)}"`
  const pronto = semCache ? undefined : cache.get(etag)
  if (pronto) return { png: pronto, etag }
  const { largura, altura } = FORMATOS[formato]
  const resposta = new ImageResponse(composicao(formato, peca, frase), {
    width: largura,
    height: altura,
    fonts: await fontesOg(),
  })
  const png = await resposta.arrayBuffer()
  guardar(etag, png)
  return { png, etag }
}

const LARGURA_MINI = 360

async function miniatura({ png, etag }: { png: ArrayBuffer; etag: string }): Promise<{ png: ArrayBuffer; etag: string }> {
  const chave = etag.replace(/"$/, '-mini"')
  const pronto = cache.get(chave)
  if (pronto) return { png: pronto, etag: chave }
  const sharp = (await import("sharp")).default
  const buf = await sharp(Buffer.from(png)).resize({ width: LARGURA_MINI }).webp({ quality: 82 }).toBuffer()
  const mini = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer
  guardar(chave, mini)
  return { png: mini, etag: chave }
}

/** Resposta HTTP da rota /og. */
export async function respostaPeca(
  req: Request,
  formato: FormatoPeca,
  chave: string
): Promise<Response> {
  const peca = resolverPeca(chave)
  if (!peca) return new Response("Peça não encontrada.", { status: 404 })

  const url = new URL(req.url)
  const frase = fraseFinal(peca, url.searchParams.get("frase") ?? undefined)
  // `semcache` (só fora de produção): força um render novo, para os testes de determinismo e tempo a frio
  const semCache = process.env.NODE_ENV !== "production" && url.searchParams.has("semcache")
  const inteira = await pngDaPeca(formato, peca, frase, hostDoSite(url.host), { semCache })
  // `mini` (SOC-02): miniatura WebP de 1/3 para a prévia do "Gerar post"; o PNG
  // inteiro fica só para o download. Mesma peça, ~20× menos bytes.
  const mini = url.searchParams.has("mini")
  const { png, etag } = mini ? await miniatura(inteira) : inteira

  const headers: Record<string, string> = {
    "Content-Type": mini ? "image/webp" : "image/png",
    "Cache-Control": "public, max-age=3600, s-maxage=31536000, stale-while-revalidate=86400",
    ETag: etag,
  }
  if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers })
  if (url.searchParams.has("baixar")) {
    headers["Content-Disposition"] = `attachment; filename="${nomeArquivo(peca.chave, formato)}"`
  }
  return new Response(png, { headers })
}

/** Dados que o "Gerar post" precisa (título, frase padrão, alt). */
export function dadosDaPeca(chave: string) {
  const peca = resolverPeca(chave)
  if (!peca) return null
  return {
    chave: peca.chave,
    href: peca.href,
    titulo: peca.titulo,
    rotulo: peca.rotulo,
    frase: peca.frase,
    alt: altSugerido(peca, peca.frase),
  }
}

/** Imagem 1200×630 para os opengraph-image.tsx (sem frase: o card é o título). */
export async function imagemOg(chave: string): Promise<Response> {
  const peca = resolverPeca(chave) ?? resolverPeca("inicio")!
  const { png } = await pngDaPeca("og", peca, null, hostDoSite("korú"))
  return new Response(png, {
    headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=3600, s-maxage=31536000" },
  })
}

/** og:image:alt de um segmento. */
export function altDaPeca(chave: string): string {
  const peca = resolverPeca(chave) ?? resolverPeca("inicio")!
  return altSugerido(peca, null)
}
