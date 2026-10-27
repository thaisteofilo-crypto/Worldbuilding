/*
 * Composições das peças sociais em `next/og` (P7, SOC-01).
 *
 * Identidade switch-lit (05 §10): fundo papel #F9F9F7, tinta preta, fios de
 * 1px, capa granulada do slug (o MESMO componente da P0), título em
 * Newsreader 500, marca em Bricolage Grotesque 800, bolinha do personagem.
 * Sem itálico. Todo texto é preto sobre papel (contraste 19,6:1) e nunca
 * fica sobre a capa. Corpo mínimo de 32px.
 *
 * Formatos:
 * - feed 1080×1350: capa 2:3 à esquerda, título ao lado, frase embaixo.
 * - story 1080×1920: composição central dentro da zona segura
 *   (250px no topo e na base, 120px nas laterais).
 * - og 1200×630: capa sangrando à esquerda, título à direita.
 *
 * O título nunca é cortado: `ajustar()` escolhe o maior corpo em que ele
 * cabe inteiro na caixa. Estilos inline porque o Satori não lê classes.
 */

import * as React from "react"

import { CapaGranulada } from "@/components/koru/capa-granulada"
import { CORES_PERSONAGEM } from "@/lib/characters"

import { HEX, hexDe } from "./cores"
import { FORMATOS, nomePersonagem, type FormatoPeca, type Peca } from "./peca"

/** Versão do desenho: muda a ETag e invalida o cache quando o layout muda. */
export const VERSAO_LAYOUT = "3"

/** Zonas seguras do story (SOC-01). */
export const ZONA_STORY = { topo: 250, base: 250, lateral: 120 } as const

/* ─── Medida de texto ────────────────────────────────────────────── */

/*
 * Largura aproximada (em em) de cada caractere na Newsreader 500. Fica um
 * pouco acima da real (folga de 6%): na dúvida o corpo diminui, nunca corta.
 */
function larguraEm(c: string): number {
  if (c === " ") return 0.25
  if ("iljtfr.,;:'!|ıíìî’‘()-".includes(c)) return 0.31
  if ("mwMW".includes(c)) return c === c.toUpperCase() ? 0.92 : 0.78
  if (/[A-ZÀ-Ý]/.test(c)) return 0.68
  if (/[0-9]/.test(c)) return 0.52
  if ('“”"—…'.includes(c)) return 0.6
  return 0.5
}

function medir(texto: string, corpo: number): number {
  let em = 0
  for (const c of texto) em += larguraEm(c)
  return em * corpo * 1.06
}

/** Quebra gulosa por palavra, a mesma estratégia do Satori. */
function quebrar(
  texto: string,
  corpo: number,
  largura: number
): string[] | null {
  const linhas: string[] = []
  let atual = ""
  for (const palavra of texto.split(/\s+/).filter(Boolean)) {
    if (medir(palavra, corpo) > largura) return null // palavra sozinha não cabe
    const tentativa = atual ? `${atual} ${palavra}` : palavra
    if (medir(tentativa, corpo) <= largura) atual = tentativa
    else {
      linhas.push(atual)
      atual = palavra
    }
  }
  if (atual) linhas.push(atual)
  return linhas
}

export interface Ajuste {
  corpo: number
  linhas: number
}

/**
 * Maior corpo (de `maximo` até `minimo`, passo 2) em que o texto cabe inteiro
 * em `largura` × `altura` com até `maxLinhas`. Abaixo do mínimo, usa o mínimo
 * e deixa crescer as linhas (nunca corta).
 */
export function ajustar(
  texto: string,
  {
    largura,
    altura,
    maxLinhas,
    maximo,
    minimo,
    entrelinha,
  }: {
    largura: number
    altura: number
    maxLinhas: number
    maximo: number
    minimo: number
    entrelinha: number
  }
): Ajuste {
  for (let corpo = maximo; corpo >= minimo; corpo -= 2) {
    const linhas = quebrar(texto, corpo, largura)
    if (
      linhas &&
      linhas.length <= maxLinhas &&
      linhas.length * corpo * entrelinha <= altura
    ) {
      return { corpo, linhas: linhas.length }
    }
  }
  return {
    corpo: minimo,
    linhas: quebrar(texto, minimo, largura)?.length ?? maxLinhas,
  }
}

/* ─── Peças ──────────────────────────────────────────────────────── */

const TINTA = HEX.ink
const PAPEL = HEX.paper
const FIO = `1px solid ${TINTA}`

const fonte = {
  marca: { fontFamily: "Bricolage", fontWeight: 800 },
  titulo: { fontFamily: "Newsreader", fontWeight: 500 },
  rotulo: { fontFamily: "Instrument", fontWeight: 600 },
  ui: { fontFamily: "Instrument", fontWeight: 400 },
} as const

function Capa({
  peca,
  largura,
  altura,
  raio,
}: {
  peca: Peca
  largura: number
  altura: number
  raio: number
}) {
  const svg = CapaGranulada({
    slug: peca.chave,
    a: hexDe(peca.cores[0]),
    b: hexDe(peca.cores[1]),
    variante: peca.dissolucao ? "dissolucao" : "padrao",
  })
  return (
    <div
      style={{
        display: "flex",
        width: largura,
        height: altura,
        borderRadius: raio,
        overflow: "hidden",
        flexShrink: 0,
      }}
    >
      {React.cloneElement(svg, {
        width: largura,
        height: altura,
        style: { borderRadius: raio },
      })}
    </div>
  )
}

function Marca({ corpo }: { corpo: number }) {
  return (
    <div
      style={{
        ...fonte.marca,
        fontSize: corpo,
        lineHeight: 1,
        letterSpacing: "0.01em",
      }}
    >
      KORÚ
    </div>
  )
}

function Rotulo({ texto, corpo = 32 }: { texto: string; corpo?: number }) {
  return (
    <div
      style={{
        ...fonte.rotulo,
        fontSize: corpo,
        lineHeight: 1.2,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
      }}
    >
      {texto}
    </div>
  )
}

/** Bolinha 2× a do site (24px, fio de 2px) + nome em caixa alta. */
function Credito({ peca, corpo = 32 }: { peca: Peca; corpo?: number }) {
  const nome = peca.credito ?? nomePersonagem(peca.personagem)
  if (!nome || !peca.personagem) return null
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: 999,
          border: `2px solid ${TINTA}`,
          background: hexDe(CORES_PERSONAGEM[peca.personagem].dot),
        }}
      />
      <div
        style={{
          ...fonte.ui,
          fontSize: corpo,
          lineHeight: 1.2,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
      >
        {nome}
      </div>
    </div>
  )
}

function Titulo({
  texto,
  ajuste,
  centro,
  largura,
}: {
  texto: string
  ajuste: Ajuste
  centro?: boolean
  largura: number
}) {
  return (
    <div
      style={{
        ...fonte.titulo,
        width: largura,
        fontSize: ajuste.corpo,
        lineHeight: 1.08,
        letterSpacing: "-0.005em",
        textAlign: centro ? "center" : "left",
      }}
    >
      {texto}
    </div>
  )
}

function Frase({
  texto,
  ajuste,
  centro,
  largura,
}: {
  texto: string
  ajuste: Ajuste
  centro?: boolean
  largura: number
}) {
  return (
    <div
      style={{
        ...fonte.titulo,
        width: largura,
        fontSize: ajuste.corpo,
        lineHeight: 1.28,
        textAlign: centro ? "center" : "left",
      }}
    >
      {`“${texto}”`}
    </div>
  )
}

function Rodape({ host }: { host: string }) {
  return (
    <div style={{ display: "flex", borderTop: FIO, paddingTop: 18 }}>
      <div
        style={{
          ...fonte.ui,
          fontSize: 32,
          lineHeight: 1.2,
          letterSpacing: "0.04em",
        }}
      >
        {host}
      </div>
    </div>
  )
}

function Cabecalho({ rotulo, marca }: { rotulo: string; marca: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        borderBottom: FIO,
        paddingBottom: 18,
        gap: 24,
      }}
    >
      <Marca corpo={marca} />
      <Rotulo texto={rotulo} />
    </div>
  )
}

const raiz = (formato: FormatoPeca): React.CSSProperties => ({
  display: "flex",
  flexDirection: "column",
  width: FORMATOS[formato].largura,
  height: FORMATOS[formato].altura,
  background: PAPEL,
  color: TINTA,
})

function Feed({
  peca,
  frase,
  host,
}: {
  peca: Peca
  frase: string | null
  host: string
}) {
  const lateral = 72
  const util = FORMATOS.feed.largura - lateral * 2 // 936
  const capa = { largura: 440, altura: 660 }
  const coluna = util - capa.largura - 48 // 448
  const titulo = ajustar(peca.titulo, {
    largura: coluna,
    altura: capa.altura - 80,
    maxLinhas: 6,
    maximo: 84,
    minimo: 40,
    entrelinha: 1.08,
  })
  const fr = frase
    ? ajustar(`“${frase}”`, {
        largura: util,
        altura: 236,
        maxLinhas: 5,
        maximo: 46,
        minimo: 34,
        entrelinha: 1.28,
      })
    : null
  return (
    <div style={{ ...raiz("feed"), padding: `64px ${lateral}px` }}>
      <Cabecalho rotulo={peca.rotulo} marca={52} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          justifyContent: "center",
          paddingBottom: 24,
        }}
      >
        <div style={{ display: "flex", gap: 48 }}>
          <Capa
            peca={peca}
            largura={capa.largura}
            altura={capa.altura}
            raio={12}
          />
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              width: coluna,
              height: capa.altura,
            }}
          >
            <Titulo texto={peca.titulo} ajuste={titulo} largura={coluna} />
            <Credito peca={peca} />
          </div>
        </div>
        {fr && frase && (
          <div style={{ display: "flex", marginTop: 44 }}>
            <Frase texto={frase} ajuste={fr} largura={util} />
          </div>
        )}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <Rodape host={host} />
      </div>
    </div>
  )
}

function Story({
  peca,
  frase,
  host,
}: {
  peca: Peca
  frase: string | null
  host: string
}) {
  const { topo, base, lateral } = ZONA_STORY
  // 12px de respiro dentro da zona: serifas e aspas passam da caixa do glifo
  const respiro = 12
  const util = FORMATOS.story.largura - (lateral + respiro) * 2 // 816
  const capa = { largura: 460, altura: 690 }
  const titulo = ajustar(peca.titulo, {
    largura: util,
    altura: 190,
    maxLinhas: 3,
    maximo: 84,
    minimo: 44,
    entrelinha: 1.08,
  })
  const fr = frase
    ? ajustar(`“${frase}”`, {
        largura: util,
        altura: 170,
        maxLinhas: 4,
        maximo: 40,
        minimo: 32,
        entrelinha: 1.28,
      })
    : null
  return (
    <div
      style={{ ...raiz("story"), padding: `${topo}px ${lateral + respiro}px ${base}px` }}
    >
      {/* moldura da zona segura: tudo mora aqui dentro */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: util,
          height: FORMATOS.story.altura - topo - base,
        }}
      >
        {/* 16px de respiro: o acento do Ú passa da caixa da linha e não pode sair da zona */}
        <div style={{ display: "flex", flexDirection: "column", paddingTop: 16 }}>
          <Cabecalho rotulo={peca.rotulo} marca={56} />
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flexGrow: 1,
            justifyContent: "center",
            paddingBottom: 24,
          }}
        >
          <div style={{ display: "flex", justifyContent: "center" }}>
            <Capa
              peca={peca}
              largura={capa.largura}
              altura={capa.altura}
              raio={12}
            />
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              marginTop: 36,
              gap: 18,
            }}
          >
            <Titulo texto={peca.titulo} ajuste={titulo} largura={util} centro />
            <Credito peca={peca} />
          </div>
          {fr && frase && (
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: 32,
              }}
            >
              <Frase texto={frase} ajuste={fr} largura={util} centro />
            </div>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Rodape host={host} />
        </div>
      </div>
    </div>
  )
}

function Og({ peca }: { peca: Peca }) {
  const { largura, altura } = FORMATOS.og
  const capa = { largura: 420, altura }
  const pad = 56
  const coluna = largura - capa.largura - pad * 2 // 668
  const titulo = ajustar(peca.titulo, {
    largura: coluna,
    altura: 250,
    maxLinhas: 4,
    maximo: 76,
    minimo: 40,
    entrelinha: 1.08,
  })
  return (
    <div style={{ ...raiz("og"), flexDirection: "row" }}>
      <Capa peca={peca} largura={capa.largura} altura={capa.altura} raio={0} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          width: largura - capa.largura,
          height: altura,
          padding: pad,
          borderLeft: FIO,
        }}
      >
        <Cabecalho rotulo={peca.rotulo} marca={48} />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            marginTop: 40,
            gap: 20,
          }}
        >
          <Titulo texto={peca.titulo} ajuste={titulo} largura={coluna} />
        </div>
        <div style={{ display: "flex", marginTop: "auto" }}>
          <Credito peca={peca} />
        </div>
      </div>
    </div>
  )
}

/** Árvore JSX da peça para `new ImageResponse(...)`. */
export function composicao(
  formato: FormatoPeca,
  peca: Peca,
  frase: string | null,
  host: string
) {
  if (formato === "feed") return <Feed peca={peca} frase={frase} host={host} />
  if (formato === "story")
    return <Story peca={peca} frase={frase} host={host} />
  return <Og peca={peca} />
}
