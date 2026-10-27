import * as React from "react"

import { cn } from "@/lib/utils"

/*
 * Tabela switch-lit: fio de 2px no cabeçalho, 1px nas linhas, hover #F0F3EE
 * em 150ms. O contêiner rola sozinho (nunca a página) e é uma região
 * rotulada e focável (MOB-01, MUN-03, A11Y-04).
 */
function Table({
  className,
  rotulo = "Tabela",
  ...props
}: React.ComponentProps<"table"> & {
  /** Nome acessível do contêiner rolável. */
  rotulo?: string
}) {
  return (
    <div
      data-slot="table-container"
      role="region"
      aria-label={rotulo}
      tabIndex={0}
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn("w-full caption-bottom border-collapse font-sans text-ui", className)}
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
  return <tfoot data-slot="table-footer" className={cn("border-t-2 border-ink font-medium", className)} {...props} />
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "border-b border-ink transition-[background-color] duration-150 ease-[ease] hover:bg-mist-50 data-[state=selected]:bg-mist-50",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, scope = "col", ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      scope={scope}
      className={cn("h-11 px-2 pb-1.5 text-left align-bottom text-ui font-bold", className)}
      {...props}
    />
  )
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={cn("px-2 py-3.5 align-middle", className)} {...props} />
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return <caption data-slot="table-caption" className={cn("mt-3 text-left text-ui", className)} {...props} />
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
