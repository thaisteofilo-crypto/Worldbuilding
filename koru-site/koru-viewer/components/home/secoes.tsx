/*
 * Seções da home (Bíblia, Personagens, Contos, Livro): rótulo, título,
 * descrição e um carrossel de cards de capa com o grafismo da obra.
 * R6 (parcimônia, FLX-01): a home pública mostra só "Personagens" abaixo do
 * caminho de leitura (Bíblia, contos e livro já estão nos 3 passos do
 * topo); `secoes` escolhe quais entram. O editor ao vivo do admin continua
 * com as quatro, na ordem Bíblia → contos → personagens → livro.
 * Personagens (PAR-06, HIE-02, TIP-01): as 9 fichas em 3 grupos com rótulo,
 * pelo tipo do conto de cada uma (Contos de origem, Contos de contexto,
 * Conto especial), na ordem de leitura dos contos, em carrossel
 * (components/home/personagens-agrupados.tsx).
 * Banner da seção (admin, bucket banners) como faixa no topo; sem banner,
 * fundo claro. Só obras publicadas entram.
 */

import { Imagem as Image } from "@/components/ui/imagem"
import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { CharacterDot } from "@/components/koru/character-dot"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { CORES_PERSONAGEM, isCharacterSlug } from "@/lib/characters"
import { getImagem } from "@/lib/data/images"
import { CATALOGO, PERSONAGENS_ITEMS } from "@/lib/navigation"
import { get } from "@/lib/site-content"

import { Carrossel } from "./carrossel"
import { GRUPOS_PERSONAGEM, PersonagensAgrupados, type CardPersonagem } from "./personagens-agrupados"
import { corDaBolinha, tituloCurto } from "./rotulos"

interface Card {
  chave: string
  href: string
  titulo: string
  cor: string
  rotuloCor: string
  imagem: { url: string; alt: string } | null
}

interface SecaoProps {
  id: string
  cards: readonly Card[]
  conteudo: Record<string, string>
  /** Chave do slot de banner no admin (bucket banners). */
  slotBanner?: string
  /** Editor ao vivo do admin: a faixa aparece mesmo vazia (tracejada), para receber imagem. */
  editor?: boolean
}

async function Secao({ id, cards, conteudo, slotBanner, editor = false }: SecaoProps) {
  if (cards.length === 0) return null
  const banner = slotBanner ? await getImagem(slotBanner, "home") : null
  return (
    <div className="mt-16 md:mt-24">
      <Carrossel
        idTitulo={`secao-${id}`}
        rotulo={get(conteudo, `section.${id}.label`)}
        titulo={get(conteudo, `section.${id}.titulo`)}
        descricao={get(conteudo, `section.${id}.description`)}
        banner={
          banner || (editor && slotBanner) ? (
            <div className="site-container mb-8">
              <div
                data-slot-banner={slotBanner}
                className={`relative aspect-[3/1] max-h-72 w-full overflow-hidden rounded-sm bg-mist-100 sm:aspect-[4/1] ${banner ? "" : "border border-dashed border-ink"}`}
              >
                {banner && <Image src={banner.url} alt="" fill sizes="(min-width: 1280px) 1240px, 100vw" className="object-cover" />}
              </div>
            </div>
          ) : null
        }
      >
        {cards.map((c) => (
          <li
            key={c.chave}
            className="shrink-0 snap-start basis-[78%] sm:basis-[calc((100%-10px)/2)] md:basis-[calc((100%-20px)/3)] lg:basis-[calc((100%-30px)/4)]"
          >
            <Link href={c.href} className="group block rounded-sm text-ink">
              <div className="relative aspect-square overflow-hidden rounded-sm bg-mist-100">
                {c.imagem ? (
                  <Image src={c.imagem.url} alt={c.imagem.alt} fill sizes="(min-width: 992px) 25vw, 78vw" className="object-cover" />
                ) : (
                  <GrafismoDoppler chave={c.chave} />
                )}
              </div>
              <h3 className="mt-2 font-serif text-obra">
                <span className="wght-reserve" data-text={c.titulo}>
                  <span className="wght-hover">{c.titulo}</span>
                </span>
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-leitura-rotulo font-bold uppercase">
                <CharacterDot label={c.rotuloCor} cor={c.cor} decorativa />
                <span>{c.rotuloCor}</span>
              </p>
            </Link>
          </li>
        ))}
      </Carrossel>
    </div>
  )
}

async function dasObras(obras: readonly Obra[], rotulo: (o: Obra) => string): Promise<Card[]> {
  return Promise.all(
    obras.map(async (o) => ({
      chave: o.slug,
      href: o.href,
      titulo: tituloCurto(o),
      cor: corDaBolinha(o),
      rotuloCor: rotulo(o),
      imagem: await getImagem(o.slug, "capa"),
    }))
  )
}

export async function SecoesDaHome({
  biblia,
  contos,
  livro,
  conteudo,
  editor = false,
  secoes = ["biblia", "contos", "personagens", "livro"],
}: {
  secoes?: readonly ("biblia" | "contos" | "personagens" | "livro")[]
  biblia: readonly Obra[]
  contos: readonly Obra[]
  livro: readonly Obra[]
  conteudo: Record<string, string>
  editor?: boolean
}) {
  // Ordem de leitura dos contos (CATALOGO.contos) e o tipo de cada um (origem, contexto, especial).
  const ordemPersonagens = CATALOGO.contos
    .map((c) => ({ slug: c.personagem, tipo: c.titulo.split(" · ")[1] ?? "" }))
    .filter((c): c is { slug: keyof typeof CORES_PERSONAGEM; tipo: string } => c.slug !== null && isCharacterSlug(c.slug))
  const nomes = new Map(PERSONAGENS_ITEMS.map((p) => [p.slug, p.title]))
  const cardsPersonagem = await Promise.all(
    ordemPersonagens.map(async (p) => ({
      tipo: p.tipo,
      card: {
        chave: `personagens/${p.slug}`,
        href: `/personagens/${p.slug}`,
        nome: nomes.get(p.slug) ?? p.slug,
        cor: CORES_PERSONAGEM[p.slug].dot,
        imagem: await getImagem(p.slug, "personagem"),
      } satisfies CardPersonagem,
    }))
  )
  const gruposPersonagem = GRUPOS_PERSONAGEM.map((g) => ({
    chave: g.chave,
    rotulo: g.rotulo,
    cards: cardsPersonagem.filter((c) => g.casa.test(c.tipo)).map((c) => c.card),
  }))
  const [cBiblia, cContos, cLivro] = await Promise.all([
    dasObras(biblia, () => "Bíblia"),
    dasObras(contos, (o) => (o.titulo.split(" · ")[1] ?? "Conto").replace(/^./, (c) => c.toUpperCase()).toLowerCase().replace(/^./, (c) => c.toUpperCase())),
    dasObras(livro, (o) => (o.tipo === "epilogo" ? "Epílogo" : `Capítulo ${o.slug.split("/")[1]}`)),
  ])
  const tem = (s: (typeof secoes)[number]) => secoes.includes(s)
  return (
    <>
      {tem("biblia") && <Secao id="biblia" cards={cBiblia} conteudo={conteudo} slotBanner="slot-mundo" editor={editor} />}
      {tem("contos") && <Secao id="contos" cards={cContos} conteudo={conteudo} slotBanner="slot-contos" editor={editor} />}
      {tem("personagens") && (
        <PersonagensAgrupados
          grupos={gruposPersonagem}
          rotulo={get(conteudo, "section.personagens.label")}
          titulo={get(conteudo, "section.personagens.titulo")}
          descricao={get(conteudo, "section.personagens.description")}
          banner={
            <div className="site-container mb-8">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-mist-100 sm:aspect-[16/9] lg:aspect-[2.4]">
                <Image
                  src="/imagens/home/seres.webp"
                  alt=""
                  fill
                  sizes="(min-width: 1440px) 1400px, 100vw"
                  unoptimized
                  className="object-cover object-[62%_30%] lg:object-[50%_12%]"
                />
              </div>
            </div>
          }
        />
      )}
      {tem("livro") && <Secao id="livro" cards={cLivro} conteudo={conteudo} slotBanner="slot-livro" editor={editor} />}
    </>
  )
}
