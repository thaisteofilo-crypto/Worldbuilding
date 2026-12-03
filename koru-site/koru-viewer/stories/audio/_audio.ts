/*
 * Dados e preparo da store do áudio para as stories (não é uma story).
 * A store (components/audio/audio-store.ts) é um módulo global: cada story
 * zera o estado num loader antes de renderizar.
 */
import type { FaixaAudio } from "@/lib/contracts"
import {
  definirLeitura,
  definirPagina,
  fechar,
  pausar,
  tocar,
  type OfertaAudio,
} from "@/components/audio/audio-store"

const mapa: FaixaAudio["mapa"] = [
  { paragrafo: "p-1", inicio: 0, fim: 42 },
  { paragrafo: "p-2", inicio: 42, fim: 118 },
  { paragrafo: "p-3", inicio: 118, fim: 260 },
]

function faixa(slug: string, url: string, comMapa = true): FaixaAudio {
  return {
    id: `faixa-${slug.replace("/", "-")}`,
    slug,
    url,
    mime: "audio/mpeg",
    duracao: 1260,
    versao: 1,
    publicada: true,
    mapa: comMapa ? mapa : null,
  }
}

/** WAV de 1 s em silêncio, gerado no navegador (sem rede). */
let silencio: string | null = null
function urlSilencio(): string {
  if (silencio) return silencio
  const taxa = 8000
  const n = taxa
  const buf = new ArrayBuffer(44 + n)
  const v = new DataView(buf)
  const txt = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)))
  txt(0, "RIFF")
  v.setUint32(4, 36 + n, true)
  txt(8, "WAVE")
  txt(12, "fmt ")
  v.setUint32(16, 16, true)
  v.setUint16(20, 1, true)
  v.setUint16(22, 1, true)
  v.setUint32(24, taxa, true)
  v.setUint32(28, taxa, true)
  v.setUint16(32, 1, true)
  v.setUint16(34, 8, true)
  txt(36, "data")
  v.setUint32(40, n, true)
  for (let i = 0; i < n; i++) v.setUint8(44 + i, 128)
  silencio = URL.createObjectURL(new Blob([buf], { type: "audio/wav" }))
  return silencio
}

export function ofertaAmara(opcoes: { comMapa?: boolean; url?: string } = {}): OfertaAudio {
  return {
    faixa: faixa("contos/amara", opcoes.url ?? "/audio/storybook-inexistente.mp3", opcoes.comMapa ?? true),
    obra: { slug: "contos/amara", titulo: "Amara · Conto de Origem", href: "/contos/amara" },
    proxima: {
      obra: { slug: "contos/oruku", titulo: "Oruku · Conto de Origem", href: "/contos/oruku" },
      faixa: null,
    },
    anterior: {
      obra: { slug: "contos/temiku", titulo: "Temiku · Conto de Origem", href: "/contos/temiku" },
      faixa: null,
    },
  }
}

/** Store em repouso: nada carregado, nenhuma página de leitura. */
export function audioParado() {
  fechar()
  definirPagina(null)
  definirLeitura(false)
}

/** A página de leitura oferece a faixa, mas ninguém tocou ainda. */
export function audioOferecido(comMapa = true) {
  audioParado()
  definirPagina(ofertaAmara({ comMapa }))
}

/** Faixa carregada e pausada (toca o silêncio e pausa no mesmo instante). */
export function audioPausado(naPagina = true) {
  audioParado()
  const oferta = ofertaAmara({ url: urlSilencio() })
  if (naPagina) definirPagina(oferta)
  tocar(oferta, 0)
  pausar()
}

/** Faixa carregada cujo arquivo não existe: a store cai em "erro". */
export async function audioComErro(naPagina = true) {
  audioParado()
  const oferta = ofertaAmara()
  if (naPagina) definirPagina(oferta)
  tocar(oferta, 0)
  // Espera o 404 do arquivo virar "erro" na store.
  await new Promise((r) => setTimeout(r, 400))
}

/** Faixa pedida cujo arquivo não chega (endereço que não responde): a store
 * fica em "carregando" e o botão mostra três pontos em onda (parados sob reduce). */
export function audioCarregando(naPagina = true) {
  audioParado()
  const oferta = ofertaAmara({ url: "http://10.255.255.1/storybook-sem-resposta.mp3" })
  if (naPagina) definirPagina(oferta)
  tocar(oferta, 0)
}
