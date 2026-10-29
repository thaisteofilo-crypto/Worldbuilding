import * as React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon, CaretDownIcon } from "@phosphor-icons/react/dist/ssr"

import { CATALOGO, MUNDO } from "@/lib/navigation"
import { characterOrder } from "@/lib/characters"
import { getSiteContent } from "@/lib/site-content"
import { getPublishConfig, isPublic } from "@/lib/document-publish"
import { getPublicados } from "@/lib/data/catalog"
import { readMarkdownFresh } from "@/lib/content"
import { BuscaCampo } from "@/components/busca/busca-campo"
import { CharacterDot } from "@/components/koru/character-dot"
import { slugify } from "@/components/koru/content-utils"
import { IlustracaoSlot } from "@/components/koru/ilustracao-slot"
import { LeituraShell, type ItemSumario } from "@/components/leitura"
import { RotuloCapitulo } from "@/components/leitura/rotulo-capitulo"
import { FICHAS } from "@/components/lore/fichas"
import { EstadoVazio } from "@/components/ui/estado-vazio"
import { getImagem } from "@/lib/data/images"
import { MarcarMundoVisto } from "@/components/mundo/dica-mundo"

/*
 * Porta "Mundo" = entrada da Bíblia, lida como um conto (LeituraShell: coluna
 * .corpo + painel à direita, sheet no mobile). Ordem:
 * 1) por onde começar, 2) as 13 regras (lidas de biblia/parte-06-regras.md,
 * sem texto novo), 3) índice de personagens e partes, 4) chamada para Livro e
 * Contos. Tudo alinhado à esquerda.
 */

export const metadata: Metadata = {
  title: "Mundo",
  description: "As regras do mundo, como ele funciona e por onde seguir para o livro e os contos.",
}

interface Campo {
  rotulo: string
  texto: string
}
interface Regra {
  numero: string
  titulo: string
  campos: Campo[]
}

/** Tira marcas de markdown (negrito, itálico, links) de um trecho. */
function limpar(t: string): string {
  return t
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_]{1,3}/g, "")
    .trim()
}

/** Lê a Parte 6 da bíblia: abertura e as 13 regras (fundamento, consequência, cobertura). */
function lerRegras(md: string): { abertura: string; regras: Regra[] } {
  const abertura = limpar(/^\*([^*\n]+)\*\s*$/m.exec(md)?.[1] ?? "")
  const regras: Regra[] = []
  for (const bloco of md.split(/^### REGRA /m).slice(1)) {
    const linhas = bloco.split("\n")
    const m = /^(\d{2}),\s*(.+)$/.exec(linhas[0].trim())
    if (!m) continue
    const campos: Campo[] = []
    let atual: Campo | null = null
    for (const bruta of linhas.slice(1)) {
      const linha = bruta.trim()
      const c = /^\*\*(Fundamento|Consequência[^:*]*|Cobertura):\*\*\s*(.*)$/.exec(linha)
      if (c) {
        atual = { rotulo: c[1], texto: limpar(c[2]) }
        campos.push(atual)
      } else if (/^- /.test(linha) && atual?.rotulo.startsWith("Consequência")) {
        atual.texto += " " + limpar(linha.slice(2))
      } else if (linha !== "") {
        atual = null
      }
    }
    regras.push({ numero: m[1], titulo: limpar(m[2]).replace(/\.$/, "") + ".", campos })
  }
  return { abertura, regras }
}

const ORDEM_LEITURA = ["biblia/parte-01", "biblia/parte-03"] as const

const LINK = "underline underline-offset-4"

/**
 * HEU-02: mock do estado vazio (nada publicado), só fora de produção. Usado
 * por tests/e2e/mundo/heu02-vazio.spec.ts para capturar o EstadoVazio sem
 * despublicar nada: KORU_MOCK_MUNDO_VAZIO=1 npx next dev.
 */
function mockVazio(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.KORU_MOCK_MUNDO_VAZIO === "1"
}

export default async function MundoPage() {
  const [siteContent, publicadosReais] = await Promise.all([getSiteContent(), getPublicados()])
  const publicados: ReadonlySet<string> = mockVazio() ? new Set() : publicadosReais
  const personagens = mockVazio()
    ? []
    : characterOrder.filter((slug) => isPublic(getPublishConfig(siteContent, `personagens/${slug}`)))
  const biblia = CATALOGO.biblia.filter((o) => publicados.has(o.slug))

  const temRegras = publicados.has("biblia/parte-06")
  const { abertura, regras } = temRegras
    ? lerRegras((await readMarkdownFresh("biblia/parte-06-regras.md")).content)
    : { abertura: "", regras: [] }
  const ordem = ORDEM_LEITURA.map((slug) => CATALOGO.biblia.find((o) => o.slug === slug)).filter(
    (o): o is NonNullable<typeof o> => Boolean(o && publicados.has(o.slug))
  )

  const rotuloRegra = (r: Regra) => `${r.numero}. ${r.titulo}`
  // HEU-02: nada publicado ainda (sem regras, personagens nem bíblia).
  const vazio = regras.length === 0 && personagens.length === 0 && biblia.length === 0
  const imagemVazio = vazio ? await getImagem("slot-vazio", "home") : null
  const sumario: ItemSumario[] = [
    ...(vazio ? [] : [{ id: slugify("Por onde começar"), titulo: "Por onde começar" }]),
    // MUN-03 (≤ 32 focáveis): as 13 regras viram 1 entrada só no sumário.
    ...(regras.length ? [{ id: "regras", titulo: "As 13 regras" }] : []),
    ...(personagens.length ? [{ id: "personagens", titulo: "Personagens" }] : []),
    ...(biblia.length ? [{ id: "biblia", titulo: "Bíblia" }] : []),
  ]

  return (
    <LeituraShell
      obra={MUNDO}
      titulo="Mundo"
      subtitulo={abertura || "Quem habita o Akwu, como ele funciona e o que já foi visto lá."}
      sumario={sumario}
      capa={false}
      fim={
        vazio ? undefined : (
        <section aria-labelledby="seguir-titulo" data-slot="fim-de-texto" className="mt-36">
          <div className="site-container">
            <div aria-hidden="true" className="mb-12 h-1.5 w-14 bg-ink lg:w-[90px]" />
          </div>
          <div className="border-t border-mist-200 bg-mist-100 py-12 lg:py-16">
            <div className="site-container flex flex-col items-start gap-6">
              <p id="seguir-titulo" className="font-serif text-[1.5rem] leading-[1.5625rem] lg:text-[1.75rem] lg:leading-[1.875rem]">
                Com as regras lidas, siga para a história.
              </p>
              <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row">
                <Link
                  href="/livro/01"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-ink px-6 py-3 font-sans text-ui font-medium text-paper transition-transform duration-150 ease-[ease] hover:-translate-y-[5px]"
                >
                  Ler o Livro
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </Link>
                <Link
                  href="/contos/amara"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-ink px-6 py-3 font-sans text-ui font-medium transition-transform duration-150 ease-[ease] hover:-translate-y-[5px]"
                >
                  Ler os Contos
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </Link>
              </div>
              <Link href="/perguntas-ao-mundo" className="inline-flex min-h-11 items-center px-2 font-sans text-ui underline underline-offset-4">
                Perguntas ao mundo
              </Link>
            </div>
          </div>
        </section>
        )
      }
    >
      <MarcarMundoVisto />
      {/* HEU-02: no vazio, só a ilustração em traço, 1 frase e 1 ação. */}
      {vazio ? (
        <EstadoVazio imagem={imagemVazio}
          className="items-start text-left"
          frase="O mundo ainda está sendo escrito. Comece pelo Livro."
          acao={
            <Link href="/livro/01" className={`${LINK} inline-flex min-h-11 items-center font-sans text-ui`}>
              Ler o Livro
            </Link>
          }
        />
      ) : (
        <>
      <div className="mb-16 flex flex-col items-start gap-6">
        <IlustracaoSlot nome="mundo" alt="" prioridade className="max-w-[400px]" />
        <div className="w-full">
          <BuscaCampo rotulo="Buscar no Mundo" />
        </div>
      </div>

      <RotuloCapitulo>Por onde começar</RotuloCapitulo>
      {/* Texto corrido, sem links: os destinos estão logo abaixo (regras, lista
          da Bíblia) e no fim da página (Livro, Contos). Mantém /mundo em ≤ 32
          focáveis (MUN-03). */}
      <ol className="mb-[1lh] list-none space-y-1 pl-0">
        <li>1. As 13 regras, logo abaixo.</li>
        {ordem.map((o, i) => (
          <li key={o.slug}>
            {i + 2}. {o.titulo}, na lista da Bíblia.
          </li>
        ))}
        <li>{ordem.length + 2}. Depois, o Livro ou os Contos, no fim da página.</li>
      </ol>

      {regras.length > 0 && (
        <div id="regras" className="scroll-mt-[calc(var(--header-h)+21px)] [&_h2]:mt-20">
          {regras.map((r) => (
            <React.Fragment key={r.numero}>
              <RotuloCapitulo>{rotuloRegra(r)}</RotuloCapitulo>
              {r.campos.map((c) => (
                <p key={c.rotulo} className="mb-[1lh]">
                  <strong className="font-semibold">{c.rotulo}:</strong> {c.texto}
                </p>
              ))}
            </React.Fragment>
          ))}
          <p className="mb-[1lh]">
            <Link href="/biblia/parte-06" className={LINK}>
              Ler a parte completa, com a mecânica do toque de eleição
            </Link>
          </p>
        </div>
      )}

      {personagens.length > 0 && (
        <>
          <RotuloCapitulo>Personagens</RotuloCapitulo>
          <ul className="mb-[1lh] space-y-1">
            {personagens.map((slug) => {
              const f = FICHAS[slug]
              return (
                <li key={slug}>
                  <Link href={`/personagens/${slug}`} className="inline-flex min-h-11 items-center gap-3">
                    <CharacterDot personagem={slug} label={f.nome} decorativa />
                    <span className={LINK}>{f.nome}</span>
                    <span>{f.especie.split(".")[0]}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </>
      )}

      {biblia.length > 0 && (
        <>
          <RotuloCapitulo>Bíblia</RotuloCapitulo>
          {/* As partes em ordem, recolhidas num só controle (1 focável fechado). */}
          <details className="group mb-[1lh] [&:not([open])>ol]:hidden">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 font-sans text-ui font-medium underline underline-offset-4 [&::-webkit-details-marker]:hidden">
              Ver as partes da Bíblia, em ordem
              <CaretDownIcon aria-hidden="true" className="size-4 transition-transform group-open:rotate-180" />
            </summary>
            <ol className="mt-2 list-none space-y-1 pl-0">
              {biblia.map((o) => (
                <li key={o.slug}>
                  <Link href={o.href} className={`${LINK} inline-flex min-h-11 items-center`}>
                    {o.titulo}
                  </Link>
                </li>
              ))}
            </ol>
          </details>
        </>
      )}
        </>
      )}
    </LeituraShell>
  )
}
