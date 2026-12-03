/*
 * Ficha de personagem (P3, MUN-02; R6: mesma escala de texto da leitura,
 * --text-leitura-*). Server Component.
 * Primeira dobra (HIE-01, HIE-03): o nome (h1, o ponto focal) vem primeiro
 * na leitura e no DOM, com o rótulo "Personagem" (onde estou), uma frase e
 * o botão "Ler o conto de [nome]" (o que faço agora); a imagem (ou a capa
 * gerada) vem depois, como apoio. Três degraus de ênfase: nome; frase e
 * rótulo; botão. O resto (espécie, corpo, marcas, estado, conexões) fica em
 * <details> fechados. Oruku não tem imagem: só o campo azul-frio, o rastro.
 * Mobile: texto no topo, a imagem logo abaixo (38svh, sangrando).
 * Desktop: capa 2:3 à esquerda (sticky), texto e detalhes à direita.
 * Os <details> abrem com altura suave (components/koru/detalhes.ts); cada
 * conexão tem como nome o próprio texto visível (sem aria-label: A11Y-11,
 * label-content-name-mismatch) e `.press-grande`.
 */

import type { ReactNode } from "react"
import { Imagem as Image } from "@/components/ui/imagem"
import Link from "next/link"
import { CaretDownIcon } from "@phosphor-icons/react/ssr"

import type { ImagemObra } from "@/lib/contracts"
import { Button } from "@/components/ui/button"
import { CorpoAdiado } from "@/components/ui/corpo-adiado"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { CharacterDot } from "@/components/koru/character-dot"
import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { cn } from "@/lib/utils"
import { FICHAS, type Ficha as DadosFicha } from "@/components/lore/fichas"
import { VoltarAoTexto } from "@/components/lore/voltar-ao-texto"

interface FichaProps {
  ficha: DadosFicha
  /** Imagem enviada pela autora (contrato P6); null usa a capa gerada. */
  imagem: ImagemObra | null
  /** Existe conto publicado deste personagem. */
  temConto: boolean
  /** Leitura de onde a ficha foi aberta (?de=), já validada; mostra "Voltar ao texto". */
  de?: string | null
}

function Capa({ ficha, imagem }: Pick<FichaProps, "ficha" | "imagem">) {
  if (ficha.semImagem) {
    // Rastro de Oruku: só a cor. A luz desce do teto (papel em cima).
    return (
      <div
        aria-hidden="true"
        data-rastro=""
        className="absolute inset-0"
        style={{ background: "linear-gradient(180deg, var(--color-paper) 0%, var(--color-azulfrio) 62%)" }}
      />
    )
  }
  if (imagem) {
    return (
      <Image
        src={imagem.url}
        alt={imagem.alt}
        fill
        priority
        sizes="(min-width: 768px) 40vw, 100vw"
        className="object-cover"
      />
    )
  }
  return <GrafismoDoppler chave={`personagens/${ficha.slug}`} proporcao={{ base: 1.5, lg: 0.66 }} prioridade />
}

function Detalhe({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <details className={cn("group border-b border-mist-200", DETALHES_SUAVE)}>
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-3.5 font-sans text-leitura [&::-webkit-details-marker]:hidden">
        <span className="wght-hover">{rotulo}</span>
        <CaretDownIcon
          aria-hidden="true"
          weight="fill"
          className="size-3 shrink-0 transition-transform duration-200 ease-out group-open:rotate-180"
        />
      </summary>
      <div className="pb-6 font-sans text-leitura">{children}</div>
    </details>
  )
}

export function Ficha({ ficha, imagem, temConto, de }: FichaProps) {
  const idNome = `ficha-${ficha.slug}`
  return (
    <article
      aria-labelledby={idNome}
      data-slot="ficha"
      className="md:mx-auto md:grid md:max-w-[var(--grid-max)] md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-[10px] md:px-5 md:pb-32 md:pt-12"
    >
      {/* Primeira dobra: nome + frase + botão; a imagem depois (HIE-01). */}
      <div className="flex flex-col md:contents">

        <div className="flex flex-col gap-4 px-[18px] pb-8 pt-6 md:col-span-6 md:col-start-7 md:row-start-1 md:px-0 md:pb-10 md:pt-6">
          <VoltarAoTexto de={de} />
          {/* HIE-03: onde estou (o mesmo rótulo do topo da leitura). */}
          <p data-slot="rotulo-obra" className="font-sans text-leitura text-ink-muted">Personagem</p>
          <h1 id={idNome} className="flex items-center gap-3 font-display text-leitura-titulo font-light">
            <CharacterDot personagem={ficha.slug} label={ficha.nome} decorativa />
            {ficha.nome}
          </h1>
          <p className="max-w-[34em] font-sans text-leitura-lede">{ficha.frase}</p>
          {temConto && (
            <Button asChild className="w-full self-start sm:w-auto">
              <Link href={`/contos/${ficha.slug}`}>Ler o conto de {ficha.nome}</Link>
            </Button>
          )}
        </div>

        <div
          data-slot="ficha-capa"
          className="relative h-[38svh] overflow-hidden md:sticky md:top-[calc(var(--header-h)+env(safe-area-inset-top)+21px)] md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1 md:aspect-[2/3] md:h-auto md:max-h-[calc(100svh-var(--header-h)-42px)] md:self-start md:rounded-sm md:border md:border-ink"
        >
          <Capa ficha={ficha} imagem={imagem} />
        </div>
      </div>

      {/* O resto, recolhido. PERF-02: num boundary próprio, para a capa e o nome irem no HTML inicial. */}
      <CorpoAdiado fallback={null}>
      <section
        aria-label={`Sobre ${ficha.nome}`}
        className="px-[18px] pb-24 pt-8 md:col-span-6 md:col-start-7 md:px-0 md:pb-0 md:pt-2"
      >
        <div className="border-t border-ink">
          <Detalhe rotulo="Espécie">{ficha.especie}</Detalhe>
          <Detalhe rotulo="Corpo">{ficha.corpo}</Detalhe>
          {ficha.marcas && <Detalhe rotulo="Marcas">{ficha.marcas}</Detalhe>}
          <Detalhe rotulo="Estado">{ficha.estado}</Detalhe>
          {ficha.conexoes.length > 0 && (
            <Detalhe rotulo="Conexões">
              <ul className="font-sans text-ui">
                {ficha.conexoes.map((c) => {
                  const nome = FICHAS[c.slug].nome
                  return (
                    <li key={c.slug} className="border-t border-mist-200 first:border-t-0">
                      <Link
                        href={`/personagens/${c.slug}`}
                        className="press-grande group -mx-2 flex min-h-11 flex-wrap items-center gap-x-2.5 gap-y-0.5 rounded-sm px-2 py-2 hover:bg-mist-50"
                      >
                        <CharacterDot personagem={c.slug} label={nome} decorativa />
                        <span className="wght-hover font-bold">{nome}</span>
                        <span>{c.tipo}</span>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </Detalhe>
          )}
        </div>
        <Link href="/mundo#personagens" className="mt-6 inline-flex min-h-11 items-center text-ui underline underline-offset-4">
          Todos os personagens
        </Link>
      </section>
      </CorpoAdiado>
    </article>
  )
}
