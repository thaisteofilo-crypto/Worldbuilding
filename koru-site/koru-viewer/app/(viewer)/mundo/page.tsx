import * as React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { characterOrder } from "@/lib/characters"
import { getSiteContent } from "@/lib/site-content"
import { getPublishConfig, isPublic } from "@/lib/document-publish"
import { getPublicados } from "@/lib/data/catalog"
import { readMarkdownFresh } from "@/lib/content"
import { DESCRICOES_BIBLIA } from "@/lib/biblia-descricoes"
import { BuscaTardia } from "@/components/busca/busca-tardia"
import { CharacterDot } from "@/components/koru/character-dot"
import { Button } from "@/components/ui/button"
import { FimDeTexto, LeituraShell, type ItemSumario } from "@/components/leitura"
import { RotuloCapitulo, SubtituloSecao } from "@/components/leitura/rotulo-capitulo"
import { FICHAS } from "@/components/lore/fichas"
import { EstadoVazio } from "@/components/ui/estado-vazio"
import { getImagem } from "@/lib/data/images"
import { MarcarMundoVisto } from "@/components/mundo/marcar-mundo-visto"
import { BibliaCards, type GrupoBiblia } from "@/components/mundo/biblia-cards"
import { RegrasCards, type RegraCard } from "@/components/mundo/regras-cards"
import { semViuva } from "@/lib/sem-viuva"
import { lerLinksCanais } from "@/lib/social/canais"

/*
 * Mundo = porta de entrada da Bíblia (R6 + R7). A MESMA página de leitura do
 * livro, dos contos e das partes (LeituraShell + FimDeTexto): rótulo +
 * título + 1 lede, nenhuma imagem acima do título, o mesmo painel.
 * Ordem por importância (M7-HIE-01):
 * 1) Partes da Bíblia: busca no topo, 1 frase de orientação e as partes em
 *    cards por grupo; o Manifesto é o único "Comece aqui" (BibliaCards);
 * 2) As 13 regras em cards: número + título à vista, fundamento e
 *    consequência sob demanda (RegrasCards, lidas de parte-06-regras.md);
 * 3) Personagens em pílulas, agrupados por espécie (fichas a 1 toque).
 * O fim leva à 1ª parte da Bíblia (proximoPasso).
 */

export const metadata: Metadata = {
  title: "Bíblia do Mundo",
  description: "A Bíblia do Mundo de Korú: por onde começar, quem habita o Akwu e os 13 acordos com o mundo.",
}


/** Tira marcas de markdown (negrito, itálico, links) de um trecho. */
function limpar(t: string): string {
  return t
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_]{1,3}/g, "")
    .trim()
}

/** Lê a Parte 6 da bíblia: abertura e as 13 regras (fundamento, consequência, cobertura). */
function lerRegras(md: string): { abertura: string; regras: RegraCard[] } {
  const abertura = limpar(/^\*([^*\n]+)\*\s*$/m.exec(md)?.[1] ?? "")
  const regras: RegraCard[] = []
  for (const bloco of md.split(/^### REGRA /m).slice(1)) {
    const linhas = bloco.split("\n")
    const m = /^(\d{2}),\s*(.+)$/.exec(linhas[0].trim())
    if (!m) continue
    const campos: RegraCard["campos"] = []
    let atual: RegraCard["campos"][number] | null = null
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
    regras.push({ numero: m[1], titulo: limpar(m[2]).replace(/\.$/, ""), campos })
  }
  return { abertura, regras }
}

/** A Bíblia em grupos de leitura (HIE-02: nenhuma lista com mais de 7 itens solta). */
const GRUPOS_BIBLIA: { titulo: string; descricao?: string; slugs: string[] }[] = [
  { titulo: "Fundamentos", slugs: ["biblia/manifesto", "biblia/parte-00", "biblia/parte-01"] },
  { titulo: "O mundo e quem o habita", slugs: ["biblia/parte-02", "biblia/parte-03", "biblia/parte-04", "biblia/parte-05"] },
  { titulo: "Como se vive", slugs: ["biblia/parte-06", "biblia/parte-07", "biblia/parte-08"] },
  {
    titulo: "Para consultar",
    descricao: "Para tirar uma dúvida de nome ou de lugar no meio da leitura.",
    slugs: ["biblia/glossario-de-koru", "biblia/glossario-de-lugares"],
  },
]

const LINK = "underline underline-offset-4"
const LEDE_PADRAO = "Como Korú funciona: a luz, a memória, os lugares, quem habita o Akwu e os acordos com o mundo."
/** M7-HIE-02: a orientação de leitura, 1 vez só. */
const ORIENTACAO = "Depois do Manifesto, qualquer ordem serve: cada parte indica a próxima."

/**
 * HEU-02: mock do estado vazio (nada publicado), só fora de produção. Usado
 * por tests/e2e/mundo/heu02-vazio.spec.ts para capturar o EstadoVazio sem
 * despublicar nada: KORU_MOCK_MUNDO_VAZIO=1 npx next dev.
 */
function mockVazio(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.KORU_MOCK_MUNDO_VAZIO === "1"
}

/** Personagens por espécie: Onkweri juntos; as origens únicas num grupo só. */
function porEspecie(slugs: readonly string[]): { titulo: string; slugs: string[] }[] {
  const onkweri = slugs.filter((s) => FICHAS[s as keyof typeof FICHAS].especie.startsWith("Onkweri"))
  const outros = slugs.filter((s) => !onkweri.includes(s))
  return [
    { titulo: "Onkweri", slugs: onkweri },
    { titulo: "Outras origens", slugs: outros },
  ].filter((g) => g.slugs.length > 0)
}

export default async function MundoPage() {
  const [siteContent, publicadosReais, { substack }] = await Promise.all([getSiteContent(), getPublicados(), lerLinksCanais()])
  const publicados: ReadonlySet<string> = mockVazio() ? new Set() : publicadosReais
  const personagens = mockVazio()
    ? []
    : characterOrder.filter((slug) => isPublic(getPublishConfig(siteContent, `personagens/${slug}`)))
  const biblia = CATALOGO.biblia.filter((o) => publicados.has(o.slug))

  const temRegras = publicados.has("biblia/parte-06")
  const { abertura, regras } = temRegras
    ? lerRegras((await readMarkdownFresh("biblia/parte-06-regras.md")).content)
    : { abertura: "", regras: [] }

  const grupos: GrupoBiblia[] = GRUPOS_BIBLIA.map((g) => ({
    titulo: g.titulo,
    descricao: g.descricao,
    obras: g.slugs.map((s) => biblia.find((o) => o.slug === s)).filter((o): o is Obra => Boolean(o)),
  })).filter((g) => g.obras.length > 0)
  // Parte publicada fora dos grupos (nova no catálogo) não some: vai para o fim.
  const agrupadas = new Set(GRUPOS_BIBLIA.flatMap((g) => g.slugs))
  const soltas = biblia.filter((o) => !agrupadas.has(o.slug))
  if (soltas.length) grupos.push({ titulo: "Outras partes", obras: soltas })
  const primeira = biblia[0]

  // HEU-02: nada publicado ainda (sem regras, personagens nem bíblia).
  const vazio = regras.length === 0 && personagens.length === 0 && biblia.length === 0
  const imagemVazio = vazio ? await getImagem("slot-vazio", "home") : null
  const sumario: ItemSumario[] = [
    ...(biblia.length ? [{ id: "partes-da-biblia", titulo: "Partes da Bíblia" }] : []),
    // MUN-03 (≤ 32 focáveis): as 13 regras viram 1 entrada só no sumário.
    ...(regras.length ? [{ id: "as-13-regras", titulo: "As 13 regras" }] : []),
    ...(personagens.length ? [{ id: "personagens", titulo: "Personagens" }] : []),
  ]

  return (
    <LeituraShell
      obra={MUNDO}
      titulo={MUNDO.titulo}
      lede={LEDE_PADRAO}
      sumario={sumario}
      fim={vazio ? undefined : <FimDeTexto obra={MUNDO} publicados={publicados} substack={substack} />}
    >
      <MarcarMundoVisto />
      {/* HEU-02: no vazio, só a ilustração em traço, 1 frase e 1 ação. */}
      {vazio ? (
        <EstadoVazio
          imagem={imagemVazio}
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
          {biblia.length > 0 && (
            <section id="biblia" aria-labelledby="partes-da-biblia" className="scroll-mt-[calc(var(--header-h)+21px)]">
              <RotuloCapitulo id="partes-da-biblia">Partes da Bíblia</RotuloCapitulo>
              {/* BUS-01: a busca no topo da seção, antes dos grupos (1 campo só). */}
              <BuscaTardia rotulo="Buscar no Mundo" icone={<MagnifyingGlassIcon className="size-5" />} />
              <p className="mt-6! text-pretty!">{ORIENTACAO}</p>
              <BibliaCards grupos={grupos} primeira={primeira} descricoes={DESCRICOES_BIBLIA} />
            </section>
          )}

          {regras.length > 0 && (
            <section id="regras" aria-labelledby="as-13-regras" className="scroll-mt-[calc(var(--header-h)+21px)]">
              <RotuloCapitulo id="as-13-regras">As 13 regras</RotuloCapitulo>
              {abertura && <p>{semViuva(abertura)}</p>}
              <RegrasCards regras={regras} />
            </section>
          )}

          {personagens.length > 0 && (
            <section aria-labelledby="personagens" className="scroll-mt-[calc(var(--header-h)+21px)]">
              <RotuloCapitulo id="personagens">Personagens</RotuloCapitulo>
              {porEspecie(personagens).map((g) => (
                <React.Fragment key={g.titulo}>
                  <SubtituloSecao>{g.titulo}</SubtituloSecao>
                  <ul className="flex list-none flex-wrap gap-2 pl-0">
                    {g.slugs.map((slug) => {
                      const ficha = FICHAS[slug as keyof typeof FICHAS]
                      return (
                        <li key={slug}>
                          <Button asChild variant="secundaria" size="compacto" className="font-normal">
                            <Link href={`/personagens/${slug}`}>
                              <CharacterDot personagem={slug} label={ficha.nome} decorativa />
                              {ficha.nome}
                            </Link>
                          </Button>
                        </li>
                      )
                    })}
                  </ul>
                </React.Fragment>
              ))}
            </section>
          )}
        </>
      )}
    </LeituraShell>
  )
}
