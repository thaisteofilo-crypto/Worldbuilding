import type { ReactNode } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { CATALOGO } from "@/lib/navigation"
import { characterOrder } from "@/lib/characters"
import { getSiteContent } from "@/lib/site-content"
import { getPublishConfig, isPublic } from "@/lib/document-publish"
import { getPublicados } from "@/lib/data/catalog"
import { readMarkdownFresh } from "@/lib/content"
import { BuscaCampo } from "@/components/busca/busca-campo"
import { CharacterDot } from "@/components/koru/character-dot"
import { IlustracaoSlot } from "@/components/koru/ilustracao-slot"
import { SectionHeader } from "@/components/koru/section-header"
import { FICHAS } from "@/components/lore/fichas"
import { MarcarMundoVisto } from "@/components/mundo/dica-mundo"

/*
 * Porta "Mundo" = entrada da Bíblia ("Sempre começar pelo Mundo"). Ordem:
 * 1) por onde começar, 2) as 13 regras (lidas de biblia/parte-06-regras.md,
 * sem texto novo), 3) índice de personagens e partes, 4) chamada para Livro e
 * Contos. Tudo alinhado à esquerda.
 */

export const metadata: Metadata = {
  title: "Mundo",
  description: "As regras do mundo, como ele funciona e por onde seguir para o livro e os contos.",
}

const LINHA = "group flex min-h-[52px] items-center gap-3 border-b border-ink py-3.5 transition-colors duration-150 hover:bg-mist-50"
/* Título de linha (IDV-07): o eixo wght acende de 400 a 700 em .3s no hover,
   com a largura em 700 reservada (wght-reserve), então nada ao lado se mexe. */
function Titulo({ children }: { children: string }) {
  return (
    <span className="wght-reserve font-serif text-obra" data-text={children}>
      <span className="wght-hover wght-movel">{children}</span>
    </span>
  )
}

function Linha({ href, children, extra }: { href: string; children: ReactNode; extra?: ReactNode }) {
  return (
    <li>
      <Link href={href} className={LINHA}>
        {children}
        {extra && <span className="ml-auto hidden max-w-[50%] text-ui md:block">{extra}</span>}
      </Link>
    </li>
  )
}

function Bloco({ id, titulo, children, className }: { id: string; titulo: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={cn("scroll-mt-[calc(var(--header-h)+21px)]", className)}>
      <SectionHeader id={`${id}-titulo`} titulo={titulo} />
      <ul>{children}</ul>
    </section>
  )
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

export default async function MundoPage() {
  const [siteContent, publicados] = await Promise.all([getSiteContent(), getPublicados()])
  const personagens = characterOrder.filter((slug) => isPublic(getPublishConfig(siteContent, `personagens/${slug}`)))
  const biblia = CATALOGO.biblia.filter((o) => publicados.has(o.slug))

  const temRegras = publicados.has("biblia/parte-06")
  const { abertura, regras } = temRegras
    ? lerRegras((await readMarkdownFresh("biblia/parte-06-regras.md")).content)
    : { abertura: "", regras: [] }
  const ordem = ORDEM_LEITURA.map((slug) => CATALOGO.biblia.find((o) => o.slug === slug)).filter(
    (o): o is NonNullable<typeof o> => Boolean(o && publicados.has(o.slug))
  )

  return (
    <div className="site-container pb-24 pt-10 md:pt-[66px]">
      <MarcarMundoVisto />
      <header className="flex max-w-[868px] flex-col items-start gap-6">
        <h1 className="font-serif text-caps font-medium uppercase tracking-[0.011em] md:text-caps-lg">Mundo</h1>
        <IlustracaoSlot nome="mundo" alt="" prioridade className="max-w-[400px]" />
        <p className="max-w-[48ch] font-serif text-obra">
          {abertura || "Quem habita o Akwu, como ele funciona e o que já foi visto lá."}
        </p>
        <div className="w-full max-w-[560px]">
          <BuscaCampo rotulo="Buscar no Mundo" />
        </div>
      </header>

      <div className="mt-16 flex max-w-[868px] flex-col gap-16 md:mt-24">
        <section aria-labelledby="ordem-titulo">
          <SectionHeader id="ordem-titulo" titulo="Por onde começar" />
          <ol className="mt-4 flex flex-col gap-2 text-ui">
            <li>
              1.{" "}
              <a href="#regras" className="underline underline-offset-4">
                As 13 regras
              </a>
              , logo abaixo.
            </li>
            {ordem.map((o, i) => (
              <li key={o.slug}>
                {i + 2}.{" "}
                <Link href={o.href} className="underline underline-offset-4">
                  {o.titulo}
                </Link>
              </li>
            ))}
            <li>
              {ordem.length + 2}. Depois, o{" "}
              <Link href="/livro/01" className="underline underline-offset-4">
                Livro
              </Link>{" "}
              ou os{" "}
              <Link href="/contos/amara" className="underline underline-offset-4">
                Contos
              </Link>
              .
            </li>
          </ol>
        </section>

        {regras.length > 0 && (
          <section id="regras" aria-labelledby="regras-titulo" className="scroll-mt-[calc(var(--header-h)+21px)]">
            <SectionHeader id="regras-titulo" titulo="As 13 regras" />
            <ol>
              {regras.map((r) => (
                <li key={r.numero} className="border-b border-ink py-6">
                  <p className="text-caption font-bold uppercase tracking-[0.14em]">Regra {r.numero}</p>
                  <h3 className="mt-2 font-serif text-obra font-medium">{r.titulo}</h3>
                  {r.campos.map((c) => (
                    <p key={c.rotulo} className="mt-3 max-w-[62ch] text-ui">
                      <strong className="font-bold">{c.rotulo}:</strong> {c.texto}
                    </p>
                  ))}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-ui">
              <Link href="/biblia/parte-06" className="underline underline-offset-4">
                Ler a parte completa, com a mecânica do toque de eleição
              </Link>
            </p>
          </section>
        )}
      </div>

      <div className="mt-16 grid max-w-[1100px] gap-16 md:mt-24 lg:grid-cols-2 lg:gap-x-10">
        {personagens.length > 0 && (
          <Bloco id="personagens" titulo="Personagens">
            {personagens.map((slug) => {
              const f = FICHAS[slug]
              return (
                <Linha key={slug} href={`/personagens/${slug}`} extra={f.especie.split(".")[0]}>
                  <CharacterDot personagem={slug} label={f.nome} decorativa />
                  <Titulo>{f.nome}</Titulo>
                </Linha>
              )
            })}
          </Bloco>
        )}

        {biblia.length > 0 && (
          <Bloco id="biblia" titulo="Bíblia">
            {biblia.map((o) => (
              <Linha key={o.slug} href={o.href}>
                <Titulo>{o.titulo}</Titulo>
              </Linha>
            ))}
          </Bloco>
        )}
      </div>

      <section aria-labelledby="seguir-titulo" className="mt-16 max-w-[868px] md:mt-24">
        <SectionHeader id="seguir-titulo" titulo="Agora, as obras" />
        <p className="mt-4 max-w-[48ch] font-serif text-obra">Com as regras lidas, siga para a história.</p>
        <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row">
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
        <p className="mt-6 text-ui">
          <Link href="/perguntas-ao-mundo" className="underline underline-offset-4">
            Perguntas ao mundo
          </Link>
        </p>
      </section>
    </div>
  )
}
