/*
 * Composições das peças sociais em `next/og` (P7, SOC-01; pacote A).
 *
 * Estrutura do cartaz Doppler (07-identidade-doppler.md §Estrutura do
 * cartaz, node Figma 25:100) sobre a base switch-lit (SOC-01, rodada 3):
 * fundo papel #F9F9F7, grafismo procedural da obra (lib/grafismo, com grão)
 * em degradê da marca sobre fundo claro, de ponta a ponta na sua área
 * (emenda 07 de 2026-10-28), como no card de obra do site; título em caixa alta em
 * Newsreader 500 com tracking, subtítulo de até 2 linhas e rodapé com a
 * marca "Korú" em Bricolage 800, bolinha da cor do personagem, dado curto
 * e dois círculos de contorno. Texto sempre em tinta #000 sobre papel liso
 * (20:1, ≥7:1). Corpo mínimo de 32px. Sem itálico.
 *
 * Formatos: feed 1080×1350 (padrão), story 1080×1920 (zona segura de
 * 250px no topo e na base, 120px nas laterais) e og 1200×630.
 *
 * O título nunca é cortado: `ajustar()` escolhe o maior corpo em que ele
 * cabe inteiro na caixa. Estilos inline porque o Satori não lê classes.
 */

import * as React from "react"

import { coresDoPersonagem } from "@/lib/characters"
import { dataUri, gerarDoppler } from "@/lib/grafismo/doppler"
import { grafismoDe } from "@/lib/grafismo/mapa"

import { HEX } from "./cores"
import { FORMATOS, nomePersonagem, type FormatoPeca, type Peca } from "./peca"

/** Versão do desenho: muda a ETag e invalida o cache quando o layout muda. */
export const VERSAO_LAYOUT = "6"

const PAPEL = HEX.paper
const TINTA = HEX.ink

/** Hex da bolinha do personagem (CORES_PERSONAGEM guarda var(--color-x)). */
function corDaBolinha(peca: Peca): string {
  const dot = peca.personagem ? coresDoPersonagem(peca.personagem)?.dot : null
  const token = dot ? /--color-([a-z0-9-]+)/.exec(dot)?.[1] : null
  return (token && (HEX as Record<string, string>)[token]) || TINTA
}

/** Zonas seguras do story (SOC-01). */
const ZONA_STORY = { topo: 250, base: 250, lateral: 120 } as const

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

interface Ajuste {
  corpo: number
  linhas: number
}

/**
 * Maior corpo (de `maximo` até `minimo`, passo 2) em que o texto cabe inteiro
 * em `largura` × `altura` com até `maxLinhas`. Abaixo do mínimo, usa o mínimo
 * e deixa crescer as linhas (nunca corta).
 */
function ajustar(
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


/* ─── Cartaz Doppler ─────────────────────────────────────────────── */

const fonte = {
  marca: { fontFamily: "Bricolage", fontWeight: 800 },
  titulo: { fontFamily: "Newsreader", fontWeight: 500 },
  frase: { fontFamily: "Newsreader", fontWeight: 500 },
  ui: { fontFamily: "Instrument", fontWeight: 400 },
  rotulo: { fontFamily: "Instrument", fontWeight: 600 },
} as const

const ROMANOS = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"]

/** Dado curto do rodapé ("Cap. III", "Conto", "Personagem"). */
function dadoCurto(peca: Peca): string {
  const livro = /^livro\/(\d+)$/.exec(peca.chave)
  if (livro) return `Cap. ${ROMANOS[Number(livro[1]) - 1] ?? livro[1]}`
  if (peca.chave === "livro/epilogo") return "Epílogo"
  const secao = peca.chave.split("/")[0]
  const nomes: Record<string, string> = { contos: "Conto", personagens: "Ficha", biblia: "Bíblia", mundo: "Mundo" }
  return nomes[secao] ?? "Korú"
}

/** Corta a frase por palavra até caber em 2 linhas no corpo dado. */
function ate2Linhas(frase: string, largura: number, corpo: number): string {
  const palavras = frase.split(/\s+/).filter(Boolean)
  let texto = frase
  while (palavras.length > 1 && (quebrar(`“${texto}”`, corpo, largura)?.length ?? 3) > 2) {
    palavras.pop()
    texto = `${palavras.join(" ").replace(/[.,;:…]+$/, "")}…`
  }
  return texto
}

/** Nome da obra no rodapé ("Korú · Amara"). */
function nomeObra(peca: Peca): string {
  return peca.credito ?? nomePersonagem(peca.personagem) ?? peca.rotulo.split(" · ")[0]
}

function Grafismo({ peca, lado, x, y, poeira = true }: { peca: Peca; lado: number; x: number; y: number; poeira?: boolean }) {
  const g = grafismoDe(peca.chave)
  // margem: false = o desenho cobre a área inteira (emenda 07: de ponta a ponta)
  const { svg } = gerarDoppler({ slug: peca.chave, modelo: g.modelo, poeira, margem: false })
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Satori: só <img>
    <img
      src={dataUri(svg)}
      alt=""
      width={lado}
      height={lado}
      style={{ position: "absolute", left: x, top: y, width: lado, height: lado }}
    />
  )
}

function Circulo({ diametro, cor, children }: { diametro: number; cor: string; children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: diametro,
        height: diametro,
        borderRadius: 999,
        border: `2px solid ${cor}`,
        ...fonte.rotulo,
        fontSize: Math.round(diametro * 0.3),
        letterSpacing: "0.02em",
      }}
    >
      {children}
    </div>
  )
}

function Rodape({ peca, corpo, cor }: { peca: Peca; corpo: number; cor: string }) {
  const g = grafismoDe(peca.chave)
  const d = Math.round(corpo * 2.6)
  const obra = nomeObra(peca)
  // "Korú · Bíblia" + "Bíblia" repetia o nome; o dado só entra se acrescenta algo
  const dado = dadoCurto(peca)
  const mostrarDado = dado && dado !== obra
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 24, width: "100%" }}>
      {/* a obra encolhe com reticências; o dado e os círculos nunca são cobertos (SOC-01) */}
      <div style={{ display: "flex", alignItems: "baseline", flex: 1, minWidth: 0 }}>
      <div style={{ ...fonte.marca, flexShrink: 0, fontSize: corpo, lineHeight: 1.2 }}>Korú</div>
      <div
        style={{
          ...fonte.ui,
          display: "block",
          flex: 1,
          minWidth: 0,
          fontSize: corpo,
          lineHeight: 1.2,
          letterSpacing: "0.04em",
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {` · ${obra}`}
      </div>
      </div>
      <div style={{ display: "flex", flexShrink: 0, alignItems: "center", gap: Math.round(corpo * 0.5) }}>
        {mostrarDado && (
          <div style={{ ...fonte.ui, fontSize: corpo, lineHeight: 1.2, marginRight: Math.round(corpo * 0.3), whiteSpace: "nowrap" }}>
            {dado}
          </div>
        )}
        <Circulo diametro={d} cor={cor}>
          {/* bolinha da cor do personagem (fio de tinta: o branco de Oruku some no papel) */}
          <div style={{ width: d * 0.34, height: d * 0.34, borderRadius: 999, background: corDaBolinha(peca), border: `2px solid ${cor}` }} />
        </Circulo>
        <Circulo diametro={d} cor={cor}>{`${g.modelo}/8`}</Circulo>
      </div>
    </div>
  )
}

/**
 * Estrutura do "RF · Cartaz Doppler" (07 §Estrutura do cartaz), com a emenda
 * 2026-10-28: fundo papel claro, grafismo em degradê da marca de ponta a ponta,
 * grafismo no canto superior esquerdo sangrando 0,8%, título em caixa alta
 * numa linha, subtítulo até 2 linhas, rodapé com obra, dado e dois círculos.
 * O texto fica sempre em tinta #000 sobre papel liso (o grão mora só dentro
 * do grafismo): contraste 19,8:1.
 */
function Cartaz({
  formato,
  peca,
  frase,
  grafismo,
  texto,
}: {
  formato: FormatoPeca
  peca: Peca
  frase: string | null
  /** Lado e posição do grafismo. */
  grafismo: { lado: number; x: number; y: number }
  /** Caixa do texto (título, subtítulo e rodapé). */
  texto: { x: number; y: number; largura: number; altura: number }
}) {
  const { largura: W, altura: H } = FORMATOS[formato]
  const cor = TINTA
  const titulo = peca.titulo.toLocaleUpperCase("pt-BR")
  const tit = ajustar(titulo, {
    // folga de 8% para o tracking de .02em do título em caixa alta
    largura: texto.largura * 0.92,
    altura: formato === "og" ? H * 0.5 : W * 0.2,
    maxLinhas: formato === "og" ? 3 : 2, // título de obra em serifa pede corpo grande: até 2 linhas
    maximo: Math.round(formato === "og" ? H * 0.12 : W * 0.075),
    minimo: 34,
    entrelinha: 1.15, // folga para til e acento em caixa alta
  })
  const corpoFrase = Math.max(32, Math.round(W * 0.034))
  const sub = frase ? ate2Linhas(frase, texto.largura * 0.92, corpoFrase) : null
  const fr = sub ? { corpo: corpoFrase } : null
  return (
    <div style={{ display: "flex", position: "relative", width: W, height: H, background: PAPEL, color: cor }}>
      <Grafismo peca={peca} {...grafismo} poeira={formato !== "feed"} />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          position: "absolute",
          left: texto.x,
          top: texto.y,
          width: texto.largura,
          height: texto.altura,
        }}
      >
        <div style={{ ...fonte.rotulo, fontSize: 32, lineHeight: 1.2, letterSpacing: "0.12em", textTransform: "uppercase" }}>
          {peca.rotulo}
        </div>
        <div style={{ ...fonte.titulo, fontSize: tit.corpo, lineHeight: 1.15, letterSpacing: "0.02em", marginTop: 24, width: texto.largura }}>
          {titulo}
        </div>
        {fr && sub && (
          <div style={{ ...fonte.frase, fontSize: fr.corpo, lineHeight: 1.3, marginTop: 20, width: texto.largura }}>
            {`“${sub}”`}
          </div>
        )}
        <div style={{ display: "flex", flexDirection: "column", marginTop: "auto" }}>
          <Rodape peca={peca} corpo={32} cor={cor} />
        </div>
      </div>
    </div>
  )
}

interface Caixas {
  grafismo: { lado: number; x: number; y: number }
  texto: { x: number; y: number; largura: number; altura: number }
}

/**
 * Onde ficam o grafismo e o texto em cada formato (exportado para o teste
 * e2e conferir que nenhuma palavra lida cai sobre o grafismo).
 */
export function caixasDoCartaz(formato: FormatoPeca): Caixas {
  const { largura: W, altura: H } = FORMATOS[formato]
  const sangra = Math.round(W * -0.008)
  if (formato === "og") {
    // OG: grafismo à esquerda na altura toda, texto à direita.
    const lado = H - sangra * 2
    const x0 = lado + sangra + 48
    return { grafismo: { lado, x: sangra, y: sangra }, texto: { x: x0, y: 48, largura: W - x0 - 48, altura: H - 96 } }
  }
  if (formato === "story") {
    // story: o grafismo fica dentro da zona segura (as interfaces cobrem as bordas)
    const { topo, base, lateral } = ZONA_STORY
    const lado = W - lateral * 2
    const y0 = topo + lado + 56
    return {
      grafismo: { lado, x: lateral, y: topo },
      // 16px de respiro: o contorno dos círculos não encosta na borda da zona
      texto: { x: lateral, y: y0, largura: W - lateral * 2, altura: H - base - y0 - 16 },
    }
  }
  // feed 1080×1350 (padrão do cartaz): grafismo centrado, com a mesma
  // margem de 68px do texto no topo (SOC-01), sem poeira (ver <Grafismo/>).
  const lado = Math.round(W * 0.65)
  const pad = 68
  const y0 = pad + lado + 48
  return {
    grafismo: { lado, x: Math.round((W - lado) / 2), y: pad },
    texto: { x: pad, y: y0, largura: W - pad * 2, altura: H - y0 - pad },
  }
}

/** Árvore JSX da peça para `new ImageResponse(...)`. */
export function composicao(formato: FormatoPeca, peca: Peca, frase: string | null) {
  const caixas = caixasDoCartaz(formato)
  return <Cartaz formato={formato} peca={peca} frase={formato === "og" ? null : frase} {...caixas} />
}
