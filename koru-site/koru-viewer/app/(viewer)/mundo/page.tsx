import type { Metadata } from "next"
import Link from "next/link"
import { MagnifyingGlassIcon } from "@phosphor-icons/react/dist/ssr"

import type { Obra } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { getSiteContent } from "@/lib/site-content"
import { getPublishConfig, isPublic } from "@/lib/document-publish"
import { getCatalogo } from "@/lib/data/catalog"
import { BuscaTardia } from "@/components/busca/busca-tardia"
import { FimDeTexto, LeituraShell, type ItemSumario } from "@/components/leitura"
import { EstadoVazio } from "@/components/ui/estado-vazio"
import { getImagem } from "@/lib/data/images"
import { MarcarMundoVisto } from "@/components/mundo/marcar-mundo-visto"
import { Carrossel } from "@/components/home/carrossel"
import { CardCarrossel, PersonagensAgrupados } from "@/components/home/personagens-agrupados"
import { dasObras, gruposDePersonagens } from "@/components/home/secoes"
import { semViuva } from "@/lib/sem-viuva"
import { lerLinksCanais } from "@/lib/social/canais"

/*
 * Mundo = porta de entrada da Bíblia (R6, R7, R8). A MESMA página de
 * leitura do livro, dos contos e das partes (LeituraShell + FimDeTexto):
 * rótulo + título + 1 lede, o mesmo painel.
 * R8: os cards são os da home (CardCarrossel, components/home), em três
 * carrosséis na largura do site (LeituraShell `largo`), na ordem:
 * 1) Partes da Bíblia: busca no cabeçalho do bloco; o 1º card é o único
 *    "Comece aqui";
 * 2) Personagens (os publicados, na ordem de aparição, como na home);
 * 3) Livro: capítulos no ar e o epílogo (getCatalogo, a fonte da home).
 * As 13 regras não têm bloco próprio: ficam no card "Regras · Os Acordos"
 * do carrossel (abre a Parte 6). O fim leva à 1ª parte da Bíblia (proximoPasso).
 * components/mundo/biblia-cards.tsx (R7) ficou sem uso, por decisão da autora.
 */

export const metadata: Metadata = {
  title: "Bíblia do Mundo",
  description: "A Bíblia do Mundo de Korú: por onde começar, quem habita o Akwu e os 13 acordos com o mundo.",
}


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

/** Rótulo do card da Bíblia (M8-CAR-03): acrescenta ao h2, sem repetir "Bíblia". */
function rotuloDaParte(o: Obra, primeira: boolean): string {
  if (primeira) return "Comece aqui"
  const parte = /parte-(\d+)$/.exec(o.slug)
  if (parte) return `Parte ${parte[1]}`
  if (o.slug.includes("glossario")) return "Glossário"
  return o.titulo
}

/**
 * Nome do card da Bíblia (M8-PAR-04: 0 dígito no nome do card). Só na /mundo:
 * "Regras · Os 13 Acordos" vira "Regras · Os Acordos"; o título da obra no
 * resto do site não muda.
 */
function nomeDaParte(titulo: string): string {
  return titulo.replace(/\s+\d+\s+/g, " ")
}

/** Espaço entre os blocos e âncora do h2 abaixo do cabeçalho fixo. */
const BLOCO = "[&_h2]:scroll-mt-[calc(var(--header-h)+21px)]"
const ENTRE_BLOCOS = "mt-16 md:mt-24"

export default async function MundoPage() {
  const [siteContent, catalogoReal, { substack }] = await Promise.all([getSiteContent(), getCatalogo(), lerLinksCanais()])
  const catalogo = mockVazio() ? [] : catalogoReal
  const noAr = new Set(catalogo.filter((o) => o.estado === "no_ar").map((o) => o.slug))
  const publicados: ReadonlySet<string> = mockVazio() ? new Set() : new Set([...noAr, MUNDO.slug])
  const biblia = CATALOGO.biblia.filter((o) => publicados.has(o.slug))
  // M8-CAR-05: a mesma fonte da home (getCatalogo), só o que está no ar, na ordem 01 → N → epílogo.
  const livro = CATALOGO.livro.filter((o) => noAr.has(o.slug))

  // Personagens: os grupos da home, só com as fichas publicadas.
  const gruposPersonagem = mockVazio()
    ? []
    : (await gruposDePersonagens())
        .map((g) => ({ ...g, cards: g.cards.filter((c) => isPublic(getPublishConfig(siteContent, c.chave))) }))
        .filter((g) => g.cards.length > 0)
  const temPersonagens = gruposPersonagem.length > 0

  const [cardsBiblia, cardsLivro] = await Promise.all([
    dasObras(biblia, (o) => rotuloDaParte(o, o.slug === biblia[0]?.slug)),
    dasObras(livro, (o) => (o.tipo === "epilogo" ? "Fim do livro" : `Capítulo ${o.slug.split("/")[1]}`)),
  ])

  // HEU-02: nada publicado ainda (sem personagens, bíblia nem livro).
  const vazio = !temPersonagens && biblia.length === 0 && livro.length === 0
  const imagemVazio = vazio ? await getImagem("slot-vazio", "home") : null
  // Sumário na ordem da tela (M8-HIE-01); 1 entrada por bloco.
  const sumario: ItemSumario[] = [
    ...(biblia.length ? [{ id: "partes-da-biblia", titulo: "Partes da Bíblia" }] : []),
    ...(temPersonagens ? [{ id: "personagens", titulo: "Personagens" }] : []),
    ...(livro.length ? [{ id: "livro", titulo: "Livro" }] : []),
  ]

  const blocos = vazio ? null : (
    <>
      {biblia.length > 0 && (
        // M8-PAR-01: no desktop o bloco sobe 32px sobre o respiro lede → corpo,
        // para o 1º card caber inteiro em 1440×900.
        <div id="biblia" className={`${BLOCO} lg:-mt-8`}>
          <Carrossel
            passo="pagina"
            idTitulo="partes-da-biblia"
            titulo="Partes da Bíblia"
            // M8-BUS-01: a busca no cabeçalho do bloco, antes do trilho (1 campo só).
            acoes={
              <div className="min-w-0 flex-1 sm:w-80 sm:flex-none">
                <BuscaTardia compacto rotulo="Buscar no Mundo" icone={<MagnifyingGlassIcon className="size-5" />} />
              </div>
            }
          >
            {cardsBiblia.map((c, i) => (
              // M8-PERF-01: só o 1º card (1º viewport, provável LCP) sai com prioridade.
              <CardCarrossel key={c.chave} chave={c.chave} href={c.href} titulo={semViuva(nomeDaParte(c.titulo))} rotulo={c.rotuloCor} cor={c.cor} rotuloBolinha={c.rotuloCor} imagem={c.imagem} prioridade={i === 0} />
            ))}
          </Carrossel>
        </div>
      )}
      {temPersonagens && (
        <div className={`${BLOCO} ${ENTRE_BLOCOS}`}>
          <PersonagensAgrupados id="bloco-personagens" idTitulo="personagens" grupos={gruposPersonagem} titulo="Personagens" passo="pagina" />
        </div>
      )}
      {livro.length > 0 && (
        <div id="bloco-livro" className={`${BLOCO} ${ENTRE_BLOCOS}`}>
          <Carrossel idTitulo="livro" titulo="Livro" passo="pagina">
            {cardsLivro.map((c) => (
              <CardCarrossel key={c.chave} chave={c.chave} href={c.href} titulo={semViuva(c.titulo)} rotulo={c.rotuloCor} cor={c.cor} rotuloBolinha={c.rotuloCor} imagem={c.imagem} />
            ))}
          </Carrossel>
        </div>
      )}
    </>
  )

  return (
    <LeituraShell
      obra={MUNDO}
      titulo={MUNDO.titulo}
      lede={LEDE_PADRAO}
      sumario={sumario}
      largo={blocos}
      cabecalhoAEsquerda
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
      ) : null}
    </LeituraShell>
  )
}
