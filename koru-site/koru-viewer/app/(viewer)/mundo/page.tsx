import * as React from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { ArrowRightIcon, MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { characterOrder } from "@/lib/characters"
import { getSiteContent } from "@/lib/site-content"
import { getPublishConfig, isPublic } from "@/lib/document-publish"
import { getPublicados } from "@/lib/data/catalog"
import { readMarkdownFresh } from "@/lib/content"
import { BuscaTardia } from "@/components/busca/busca-tardia"
import { CharacterDot } from "@/components/koru/character-dot"
import { Button } from "@/components/ui/button"
import { FimDeTexto, LeituraShell, type ItemSumario } from "@/components/leitura"
import { RotuloCapitulo, SubtituloSecao } from "@/components/leitura/rotulo-capitulo"
import { FICHAS } from "@/components/lore/fichas"
import { EstadoVazio } from "@/components/ui/estado-vazio"
import { getImagem } from "@/lib/data/images"
import { MarcarMundoVisto } from "@/components/mundo/marcar-mundo-visto"
import leitura from "@/components/leitura/leitura.module.css"
import { lerLinksCanais } from "@/lib/social/canais"

/*
 * Mundo = porta de entrada da Bíblia (R6, FLX-01, HIE-01..03). A MESMA página
 * de leitura do livro, dos contos e das partes (LeituraShell + FimDeTexto):
 * rótulo + título + 1 lede, nenhuma imagem acima do título, o mesmo painel.
 * Ordem por importância:
 * 1) Por onde começar: a Bíblia em ordem, agrupada (12 partes > 7: grupos
 *    com rótulo, HIE-02), a 1ª parte no ar como a ação principal da tela;
 *    a busca logo depois, para quem vem consultar;
 * 2) Personagens, agrupados por espécie (fichas a 1 toque, MUN-01);
 * 3) As 13 regras (lidas de biblia/parte-06-regras.md, sem texto novo).
 * O fim leva à 1ª parte da Bíblia (proximoPasso).
 */

export const metadata: Metadata = {
  title: "Bíblia do Mundo",
  description: "A Bíblia do Mundo de Korú: por onde começar, quem habita o Akwu e os 13 acordos com o mundo.",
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

/** A Bíblia em grupos de leitura (HIE-02: nenhuma lista com mais de 7 itens solta). */
const GRUPOS_BIBLIA: { titulo: string; slugs: string[] }[] = [
  { titulo: "Fundamentos", slugs: ["biblia/manifesto", "biblia/parte-00", "biblia/parte-01"] },
  { titulo: "O mundo e quem o habita", slugs: ["biblia/parte-02", "biblia/parte-03", "biblia/parte-04", "biblia/parte-05"] },
  { titulo: "Como se vive", slugs: ["biblia/parte-06", "biblia/parte-07", "biblia/parte-08"] },
  { titulo: "Para consultar", slugs: ["biblia/glossario-de-koru", "biblia/glossario-de-lugares"] },
]

const LINK = "underline underline-offset-4"
const LEDE_PADRAO = "Como Korú funciona: a luz, a memória, os lugares, quem habita o Akwu e os acordos com o mundo."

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

  const grupos = GRUPOS_BIBLIA.map((g) => ({
    titulo: g.titulo,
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
    ...(biblia.length ? [{ id: "por-onde-comecar", titulo: "Por onde começar" }] : []),
    ...(personagens.length ? [{ id: "personagens", titulo: "Personagens" }] : []),
    // MUN-03 (≤ 32 focáveis): as 13 regras viram 1 entrada só no sumário.
    ...(regras.length ? [{ id: "as-13-regras", titulo: "As 13 regras" }] : []),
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
            <section id="biblia" aria-labelledby="por-onde-comecar" className="scroll-mt-[calc(var(--header-h)+21px)]">
              {/* HIE-01: a 1ª seção continua logo depois do cabeçalho (o rótulo e o
                  lede já dizem o que é): o título fica para o leitor de tela e o
                  sumário, e a 1ª tela tem 3 degraus (título, texto, ação). */}
              <h2 id="por-onde-comecar" className={`${leitura.secao} sr-only`}>
                Por onde começar
              </h2>
              <p>A Bíblia explica como Korú funciona. Leia na ordem: cada parte termina indicando a próxima.</p>
              {grupos.map((g) => (
                <React.Fragment key={g.titulo}>
                  <SubtituloSecao>{g.titulo}</SubtituloSecao>
                  <ol className="list-none pl-0">
                    {g.obras.map((o) =>
                      o === primeira ? (
                        <li key={o.slug} className="pb-2">
                          {/* A ação principal da tela: começar pela 1ª parte, dentro da própria lista (sem link repetido). */}
                          {/* UI-02: a pílula primária como ela é (sem ajuste por classe); o rótulo
                              curto ("Começar: Manifesto") cabe numa linha até em 320px. */}
                          <Button asChild>
                            <Link href={o.href}>
                              Começar: {o.titulo.split(" · ")[0]}
                              <ArrowRightIcon aria-hidden="true" className="size-4" />
                            </Link>
                          </Button>
                        </li>
                      ) : (
                        <li key={o.slug}>
                          <Link href={o.href} className={`${LINK} inline-flex min-h-11 items-center`}>
                            {o.titulo}
                          </Link>
                        </li>
                      )
                    )}
                  </ol>
                </React.Fragment>
              ))}
              <SubtituloSecao>Procurar um termo</SubtituloSecao>
              <BuscaTardia rotulo="Buscar no Mundo" icone={<MagnifyingGlassIcon className="size-5" />} />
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

          {regras.length > 0 && (
            <section id="regras" aria-labelledby="as-13-regras" className="scroll-mt-[calc(var(--header-h)+21px)]">
              <RotuloCapitulo id="as-13-regras">As 13 regras</RotuloCapitulo>
              {abertura && <p>{abertura}</p>}
              {regras.map((r) => (
                <React.Fragment key={r.numero}>
                  <SubtituloSecao>{`Regra ${r.numero}, ${r.titulo}`}</SubtituloSecao>
                  {r.campos.map((c) => (
                    <p key={c.rotulo}>
                      <strong className="font-semibold">{c.rotulo}:</strong> {c.texto}
                    </p>
                  ))}
                </React.Fragment>
              ))}
              <p>
                {/* Link sozinho na linha (fora do texto corrido): alvo ≥ 44px (RESP-02). */}
                <Link href="/biblia/parte-06" className={`${LINK} inline-flex min-h-11 items-center`}>
                  Ler a parte completa, com a mecânica do toque de eleição
                </Link>
              </p>
            </section>
          )}
        </>
      )}
    </LeituraShell>
  )
}
