import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Tabela switch-lit: fio de 2px no cabeçalho, 1px nas linhas. A linha não
 * ganha fundo no hover nem na seleção: com border-collapse o canto das
 * células não arredonda, e uma faixa reta dentro da coluna fere a regra de
 * cantos (FORM-02); a linha selecionada fica em negrito. O contêiner rola
 * sozinho (nunca a página) e é uma região rotulada e focável (MOB-01,
 * MUN-03, A11Y-04); o foco dele segue o raio de 6px.
 * Da base shadcn: TableCaption (legenda abaixo, nome da tabela para leitor
 * de tela) e TableFooter (total, fio de 2px em cima, como o cabeçalho).
 * O texto quebra linha (sem whitespace-nowrap): a 390px a tabela rola só
 * quando a palavra não cabe.
 * Estrutura do @overlens/legacy-components/core/table: `size` (aqui
 * "padrao" | "compacto", via data-size) que aperta o respiro das células. O
 * modo skeleton do legacy não veio: o Korú tem skeletons.tsx próprio.
 */
function Table({
  className,
  rotulo = "Tabela",
  size = "padrao",
  ...props
}: React.ComponentProps<"table"> & {
  /** Nome acessível do contêiner rolável. */
  rotulo?: string
  /** "compacto" aperta o respiro vertical das células. */
  size?: "padrao" | "compacto"
}) {
  return (
    <div
      data-slot="table-container"
      role="region"
      aria-label={rotulo}
      tabIndex={0}
      className="relative w-full overflow-x-auto rounded-sm"
    >
      <table
        data-slot="table"
        data-size={size}
        className={cn("group/tabela w-full caption-bottom border-collapse font-sans text-ui", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b-2 [&_tr]:border-ink", className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t-2 border-ink font-bold [&>tr:last-child]:border-b-0", className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn("border-b border-ink data-[state=selected]:font-bold", className)}
      {...props}
    />
  )
}

/* scope="row" (cabeçalho de linha, 1ª coluna do corpo) tem o ritmo da
   célula: sem a altura fixa nem o alinhamento de base do cabeçalho, e
   herda o peso da linha (fica em negrito só se a linha estiver selecionada). */
function TableHead({ className, scope = "col", ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(
        "px-2 text-left text-ui",
        scope === "row" ? "py-3.5 align-middle [font-weight:inherit] group-data-[size=compacto]/tabela:py-2" : "h-11 pb-1.5 align-bottom font-bold",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("px-2 py-3.5 align-middle group-data-[size=compacto]/tabela:py-2", className)} {...props} />
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("mt-3 text-left text-ui text-ink", className)} {...props} />
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
