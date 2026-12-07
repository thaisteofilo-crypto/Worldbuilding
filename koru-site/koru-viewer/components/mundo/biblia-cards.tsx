import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Card, CardDescription, CardHeader } from "@/components/ui/card"

/*
 * Partes da Bíblia em cards (R7, M7-CBI-01..04, M7-RES-01, M7-A11Y-02/03).
 * Server component, sem dados próprios: a página passa os grupos, a 1ª
 * parte ("Comece aqui") e as descrições (fonte única, fora daqui).
 * - Cada grupo: rótulo curto + 1 frase opcional de propósito + grade
 *   (1 coluna; 2 a partir de 768px). Ordem visual = ordem do DOM.
 * - Cada card: o Card de components/ui (raio 12, fio tinta, sem sombra) em
 *   areia; 1 único <a>, no título (h3), com a área estendida ao card
 *   inteiro (::after inset 0). Nome acessível = só o título.
 * - A 1ª parte vira o único destaque: largura total da grade e o rótulo
 *   "Comece aqui" em texto (não só tamanho), no lugar do botão antigo.
 * - Os `!` neutralizam as margens de texto corrido da coluna de leitura
 *   (.corpo p/ul/li), que não valem dentro da grade.
 */

export interface GrupoBiblia {
  titulo: string
  /** 1 frase de propósito (ex.: "Para consultar"), com ponto final. */
  descricao?: string
  obras: Obra[]
}

interface BibliaCardsProps {
  grupos: GrupoBiblia[]
  /** A parte que abre a leitura (destaque "Comece aqui"). */
  primeira?: Obra
  /** Descrição de 1 frase por slug, vinda da fonte (frontmatter/lib). */
  descricoes?: Readonly<Record<string, string>>
  className?: string
}

/** Id estável do rótulo de grupo ("O mundo e quem o habita" → "grupo-o-mundo-e-quem-o-habita"). */
function idDoGrupo(titulo: string): string {
  return (
    "grupo-" +
    titulo
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
  )
}

function CardParte({ obra, descricao, destaque }: { obra: Obra; descricao?: string; destaque: boolean }) {
  const idDescricao = descricao ? `desc-${obra.slug.replace(/\//g, "-")}` : undefined
  return (
    <Card
      size="sm"
      data-destaque={destaque || undefined}
      className={cn(
        "relative h-full gap-0 bg-mist-100 motion-safe:transition-colors",
        // Repouso: fio tinta + título sublinhado já dizem "clicável" (sem hover no toque).
        // Hover: areia escurece e o fio engrossa por dentro (outline não mexe no layout).
        "hover:bg-mist-200 hover:outline-1 hover:-outline-offset-2 hover:outline-ink",
        // Foco do teclado no card inteiro: o anel global, levado do link para o card.
        "has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-ink"
      )}
    >
      <CardHeader className="gap-1">
        {destaque && (
          <p className="mb-0! text-leitura-rotulo text-ink">
            Comece aqui
          </p>
        )}
        <h3 className="m-0! font-display text-read font-light text-balance">
          <Link
            href={obra.href}
            aria-describedby={idDescricao}
            className={cn(
              "underline decoration-1 underline-offset-4 hover:decoration-2 focus-visible:outline-none",
              "after:absolute after:inset-0 after:rounded-md"
            )}
          >
            {obra.titulo}
          </Link>
        </h3>
        {descricao && (
          <CardDescription id={idDescricao} className="text-pretty!">
            {descricao}
          </CardDescription>
        )}
      </CardHeader>
    </Card>
  )
}

export function BibliaCards({ grupos, primeira, descricoes = {}, className }: BibliaCardsProps) {
  const visiveis = grupos.filter((g) => g.obras.length > 0)
  if (visiveis.length === 0) return null

  return (
    <div data-slot="biblia-cards" className={cn("flex flex-col gap-7 hyphens-manual", className)}>
      {visiveis.map((g) => {
        const id = idDoGrupo(g.titulo)
        return (
          <div key={g.titulo} className="flex flex-col gap-2">
            <p id={id} className="mb-0! text-leitura-rotulo text-ink">
              {g.titulo}
            </p>
            {g.descricao && <p className="mb-1! text-ui text-pretty!">{g.descricao}</p>}
            <ul aria-labelledby={id} className="m-0! grid list-none grid-cols-1 gap-3 pl-0 md:grid-cols-2">
              {g.obras.map((o) => {
                const destaque = o.slug === primeira?.slug
                return (
                  <li key={o.slug} className={cn("m-0!", destaque && "md:col-span-2")}>
                    <CardParte obra={o} descricao={descricoes[o.slug]} destaque={destaque} />
                  </li>
                )
              })}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
