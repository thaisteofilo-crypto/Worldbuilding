/*
 * Seções da home (Bíblia, Personagens, Contos, Livro): rótulo, título,
 * descrição e um carrossel de cards de capa com o grafismo da obra.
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
import { PERSONAGENS_ITEMS } from "@/lib/navigation"
import { get } from "@/lib/site-content"

import { Carrossel } from "./carrossel"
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
}

async function Secao({ id, cards, conteudo, slotBanner }: SecaoProps) {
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
          banner ? (
            <div className="site-container mb-8">
              <div className="relative aspect-[3/1] max-h-72 w-full overflow-hidden rounded-sm bg-mist-100 sm:aspect-[4/1]">
                <Image src={banner.url} alt="" fill sizes="(min-width: 1280px) 1240px, 100vw" className="object-cover" />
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
              <p className="mt-1 flex items-center gap-1.5 text-caption uppercase">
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
}: {
  biblia: readonly Obra[]
  contos: readonly Obra[]
  livro: readonly Obra[]
  conteudo: Record<string, string>
}) {
  const personagens: Card[] = await Promise.all(
    PERSONAGENS_ITEMS.filter((p) => isCharacterSlug(p.slug)).map(async (p) => {
      const slug = p.slug as keyof typeof CORES_PERSONAGEM
      return {
        chave: `personagens/${slug}`,
        href: `/personagens/${slug}`,
        titulo: p.title,
        cor: CORES_PERSONAGEM[slug].dot,
        rotuloCor: "Personagem",
        imagem: await getImagem(slug, "personagem"),
      }
    })
  )
  const [cBiblia, cContos, cLivro] = await Promise.all([
    dasObras(biblia, () => "Bíblia"),
    dasObras(contos, (o) => (o.titulo.split(" · ")[1] ?? "Conto").replace(/^./, (c) => c.toUpperCase()).toLowerCase().replace(/^./, (c) => c.toUpperCase())),
    dasObras(livro, (o) => (o.tipo === "epilogo" ? "Epílogo" : `Capítulo ${o.slug.split("/")[1]}`)),
  ])
  return (
    <>
      <Secao id="biblia" cards={cBiblia} conteudo={conteudo} slotBanner="slot-mundo" />
      <Secao id="personagens" cards={personagens} conteudo={conteudo} />
      <Secao id="contos" cards={cContos} conteudo={conteudo} slotBanner="slot-contos" />
      <Secao id="livro" cards={cLivro} conteudo={conteudo} slotBanner="slot-livro" />
    </>
  )
}
