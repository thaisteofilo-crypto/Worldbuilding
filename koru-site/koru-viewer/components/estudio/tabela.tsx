"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { formatarData } from "./formato"

/*
 * Tabela de dados do estúdio, sobre a Table do site: busca em texto,
 * filtros de seleção por coluna, ordenação pelo cabeçalho e paginação.
 * No celular (abaixo de md) cada linha vira um cartão.
 * Substitui o DataTable (@tanstack) do koru-estudio, que o site não tem.
 */

export interface Coluna<T> {
  id: keyof T & string
  header: string
  cell?: (row: T) => React.ReactNode
  className?: string
  filtro?: "select"
  /** Texto de cada opção do filtro (padrão: o próprio valor). */
  rotuloFiltro?: (valor: string) => string
  /** Valor em data ISO: mostrado formatado (a ordem do texto ISO já é cronológica). */
  data?: boolean
}


function texto(v: unknown) {
  return v == null ? "" : String(v)
}

export function TabelaDados<T extends object>({
  rows,
  colunas,
  caption,
  getRowId,
  pageSize = 10,
}: {
  rows: T[]
  colunas: Coluna<T>[]
  caption: string
  getRowId: (r: T) => string
  pageSize?: number
}) {
  const [busca, setBusca] = React.useState("")
  const [filtros, setFiltros] = React.useState<Record<string, string>>({})
  const [ordem, setOrdem] = React.useState<{ id: string; desc: boolean } | null>(null)
  const [pagina, setPagina] = React.useState(0)
  const idBase = React.useId()

  const opcoes = React.useMemo(() => {
    const out: Record<string, string[]> = {}
    for (const c of colunas.filter((c) => c.filtro === "select")) {
      out[c.id] = [...new Set(rows.map((r) => texto(r[c.id])))].filter(Boolean).sort((a, b) => a.localeCompare(b, "pt-BR"))
    }
    return out
  }, [rows, colunas])

  const q = busca.trim().toLowerCase()
  const filtradas = rows.filter(
    (r) =>
      Object.entries(filtros).every(([id, v]) => !v || texto(r[id as keyof T]) === v) &&
      (!q || colunas.some((c) => texto(r[c.id]).toLowerCase().includes(q)))
  )
  const ordenadas = ordem
    ? [...filtradas].sort((a, b) => {
        const x = texto(a[ordem.id as keyof T])
        const y = texto(b[ordem.id as keyof T])
        const n = x.localeCompare(y, "pt-BR", { numeric: true })
        return ordem.desc ? -n : n
      })
    : filtradas
  const paginas = Math.max(1, Math.ceil(ordenadas.length / pageSize))
  const atual = Math.min(pagina, paginas - 1)
  const visiveis = ordenadas.slice(atual * pageSize, (atual + 1) * pageSize)

  const conteudo = (c: Coluna<T>, r: T) => (c.cell ? c.cell(r) : c.data ? formatarData(texto(r[c.id])) : texto(r[c.id]))

  const alternarOrdem = (id: string) => {
    setOrdem((o) => (o?.id !== id ? { id, desc: false } : o.desc ? null : { id, desc: true }))
    setPagina(0)
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-wrap items-end gap-3" role="search">
        <div className="min-w-60 flex-1 md:max-w-sm">
          <Input
            type="search"
            aria-label={`Buscar em ${caption}`}
            placeholder="Buscar"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPagina(0)
            }}
          />
        </div>
        {colunas
          .filter((c) => c.filtro === "select")
          .map((c) => (
            <div key={c.id} className="w-full sm:w-56">
              <NativeSelect
                aria-label={`Filtrar por ${c.header.toLowerCase()}`}
                value={filtros[c.id] ?? ""}
                onChange={(e) => {
                  setFiltros((f) => ({ ...f, [c.id]: e.target.value }))
                  setPagina(0)
                }}
              >
                <NativeSelectOption value="">{`${c.header}: todos`}</NativeSelectOption>
                {opcoes[c.id]?.map((v) => (
                  <NativeSelectOption key={v} value={v}>
                    {c.rotuloFiltro ? c.rotuloFiltro(v) : v}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
            </div>
          ))}
        <p className="min-h-11 content-center text-caption text-ink-muted" aria-live="polite">
          {filtradas.length} de {rows.length}
        </p>
      </div>

      {/* Desktop e tablet: tabela */}
      <div className="hidden md:block">
        <Table rotulo={caption} size="compacto">
          <TableCaption className="sr-only">{caption}</TableCaption>
          <TableHeader>
            <TableRow>
              {colunas.map((c) => {
                const ativo = ordem?.id === c.id
                return (
                  <TableHead key={c.id} aria-sort={ativo ? (ordem.desc ? "descending" : "ascending") : undefined} className="whitespace-nowrap">
                    <button type="button" onClick={() => alternarOrdem(c.id)} className="inline-flex items-center gap-1 underline-offset-4 hover:underline">
                      {c.header}
                      <span aria-hidden="true" className="text-caption text-ink-muted">
                        {ativo ? (ordem.desc ? "↓" : "↑") : ""}
                      </span>
                    </button>
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visiveis.map((r) => (
              <TableRow key={getRowId(r)}>
                {colunas.map((c) => (
                  <TableCell key={c.id} className={cn("align-top", c.className)}>
                    {conteudo(c, r)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Celular: cartões */}
      <ul className="flex flex-col gap-2 md:hidden" aria-label={caption}>
        {visiveis.map((r) => (
          <li key={getRowId(r)} className="rounded-md bg-mist-100 p-4">
            <dl className="flex flex-col gap-2">
              {colunas.map((c) => (
                <div key={c.id} className="flex flex-col gap-0.5">
                  <dt className="text-caption text-ink-muted">{c.header}</dt>
                  <dd className="text-ui break-words text-ink">{conteudo(c, r) || "—"}</dd>
                </div>
              ))}
            </dl>
          </li>
        ))}
      </ul>

      {!visiveis.length && <p className="text-ui text-ink-muted">Nada encontrado com esses filtros.</p>}

      {paginas > 1 && (
        <nav aria-label={`Páginas de ${caption}`} className="flex flex-wrap items-center gap-3">
          <Button variant="secundaria" size="compacto" disabled={atual === 0} onClick={() => setPagina(atual - 1)} aria-controls={idBase}>
            Anterior
          </Button>
          <p className="text-caption text-ink-muted tabular-nums" id={idBase}>
            Página {atual + 1} de {paginas}
          </p>
          <Button variant="secundaria" size="compacto" disabled={atual >= paginas - 1} onClick={() => setPagina(atual + 1)} aria-controls={idBase}>
            Próxima
          </Button>
        </nav>
      )}
    </div>
  )
}
