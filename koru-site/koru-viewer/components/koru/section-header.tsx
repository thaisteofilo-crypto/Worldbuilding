import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Cabeçalho de seção com fio de 1px embaixo (05 §9.6).
 * - "pequeno": Inter 15px bold (índices, carrossel, sumário).
 * - "grande": Inter 800, 48 → 68px (seções da home).
 * `acoes` fica à direita (ex.: setas do carrossel, só ≥ 768px).
 * Quebra de linha permitida (MOB-01: texto a 200% sem rolagem lateral).
 */
interface SectionHeaderProps extends Omit<React.ComponentProps<"header">, "title"> {
  titulo: React.ReactNode
  /** Nível do título (padrão h2). */
  nivel?: 1 | 2 | 3
  tamanho?: "pequeno" | "grande"
  acoes?: React.ReactNode
  /** Mostra as ações também no mobile. */
  acoesMobile?: boolean
  /** Classes extras da caixa de ações (ex.: largura total no celular). */
  classeAcoes?: string
  id?: string
}

export function SectionHeader({
  titulo,
  nivel = 2,
  tamanho = "pequeno",
  acoes,
  acoesMobile,
  classeAcoes,
  className,
  id,
  ...props
}: SectionHeaderProps) {
  const Titulo = `h${nivel}` as "h1" | "h2" | "h3"
  return (
    <header
      data-slot="section-header"
      className={cn(
        // MOB-01: com texto a 200% título e setas quebram de linha em vez de estourar.
        "flex flex-wrap items-end gap-x-4 gap-y-2 border-b border-ink",
        tamanho === "grande" ? "pb-3 sm:pb-5" : "mb-2.5 pb-3 sm:pb-[15px]",
        className
      )}
      {...props}
    >
      <Titulo
        id={id}
        className={cn(
          tamanho === "grande"
            ? "min-w-0 break-words hyphens-auto font-display text-section font-light md:text-section-lg"
            : "relative -bottom-2 font-sans text-ui font-bold"
        )}
      >
        {titulo}
      </Titulo>
      {acoes && <div className={cn("ml-auto gap-2.5", acoesMobile ? "flex" : "hidden md:flex", classeAcoes)}>{acoes}</div>}
    </header>
  )
}
