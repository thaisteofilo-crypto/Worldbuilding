"use client"

import * as React from "react"

import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"

/*
 * Tabela com fio de 2px no cabeçalho e 1px nas linhas. A linha não ganha
 * fundo no hover nem na seleção: com border-collapse o canto das células não
 * arredonda, e uma faixa reta dentro da coluna fere a regra de cantos; a
 * linha selecionada fica em negrito. O contêiner rola sozinho (nunca a
 * página) e é uma região rotulada e focável, com o foco no raio de controle.
 * TableCaption é a legenda abaixo (nome da tabela para leitor de tela) e
 * TableFooter o total, com fio de 2px em cima. O texto quebra linha: em tela
 * estreita a tabela só rola quando a palavra não cabe.
 */
function Table({
  className,
  label,
  size = "md",
  ...props
}: React.ComponentProps<"table"> & {
  /** Nome acessível do contêiner rolável. Padrão: labels.table. */
  label?: string
  /** "sm" aperta o respiro vertical das células. */
  size?: "sm" | "md"
}) {
  const labels = useLabels()
  return (
    <div
      data-slot="table-container"
      role="region"
      aria-label={label ?? labels.table}
      tabIndex={0}
      className="focus-ring relative w-full overflow-x-auto rounded-control"
    >
      <table
        data-slot="table"
        data-size={size}
        className={cn("group/table w-full caption-bottom border-collapse font-sans text-ui", className)}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={cn("[&_tr]:border-b-2 [&_tr]:border-border", className)} {...props} />
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t-2 border-border font-bold [&>tr:last-child]:border-b-0", className)}
      {...props}
    />
  )
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr data-slot="table-row" className={cn("border-b border-border data-[state=selected]:font-bold", className)} {...props} />
  )
}

/* scope="row" (cabeçalho de linha, 1ª coluna do corpo) tem o ritmo da
   célula: sem a altura fixa nem o alinhamento de base do cabeçalho, e
   herda o peso da linha (negrito só se a linha estiver selecionada). */
function TableHead({ className, scope = "col", ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn(
        "px-2 text-left text-ui",
        scope === "row"
          ? "py-3.5 align-middle [font-weight:inherit] group-data-[size=sm]/table:py-2"
          : "h-(--table-head-height) pb-1.5 align-bottom font-bold",
        className
      )}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("px-2 py-3.5 align-middle group-data-[size=sm]/table:py-2", className)} {...props} />
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("mt-3 text-left text-ui text-foreground", className)} {...props} />
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
