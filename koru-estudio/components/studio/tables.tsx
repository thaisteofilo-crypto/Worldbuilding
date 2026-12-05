"use client"

import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { dataTableColumns, DataTable, type DataTableColumn } from "@/components/ui/data-table"
import { STATUS_LABEL_CLIENT } from "./status"

export interface ArquivoRow {
  href: string
  titulo: string
  nome: string
  pasta: string
  mtime: string
}

export interface FichaRow extends ArquivoRow {
  id: string
  status: string
  publicar: boolean
  atualizado: string
}

export interface DecisaoRow {
  id: string
  tema: string
  v0: string
  ebook: string
  pastas: string
  grupo: string
  pendente: boolean
}

const colArq = dataTableColumns<ArquivoRow>()
const colFicha = dataTableColumns<FichaRow>()
const colDec = dataTableColumns<DecisaoRow>()

const linkCell = (info: { row: { original: ArquivoRow }; getValue: () => unknown }) => (
  <Link href={info.row.original.href} className="font-medium underline-offset-2 hover:underline">
    {String(info.getValue())}
  </Link>
)

const arquivoColumns = (comPasta: boolean): DataTableColumn<ArquivoRow>[] => [
  colArq.accessor("titulo", { header: "Arquivo", cell: linkCell, meta: { className: "min-w-56" } }),
  colArq.accessor("nome", { header: "Caminho", meta: { className: "text-muted-foreground" } }),
  ...(comPasta ? [colArq.accessor("pasta", { header: "Pasta", meta: { filter: "select" as const } })] : []),
  colArq.accessor("mtime", { header: "Modificado", sortFn: "datetime", meta: { format: "datetime" } }),
]

export function ArquivosTable({ rows, caption, comPasta = false, pageSize = 8 }: { rows: ArquivoRow[]; caption: string; comPasta?: boolean; pageSize?: number }) {
  return (
    <DataTable
      data={rows}
      columns={arquivoColumns(comPasta)}
      caption={caption}
      getRowId={(r) => r.href}
      getRowLabel={(r) => r.titulo}
      pageSize={pageSize}
      mobileLayout="cards"
    />
  )
}

export function FichasTable({ rows, caption }: { rows: FichaRow[]; caption: string }) {
  const columns: DataTableColumn<FichaRow>[] = [
    colFicha.accessor("id", { header: "ID", cell: (i) => <span className="font-medium tabular-nums">{i.getValue()}</span> }),
    colFicha.accessor("titulo", { header: "Título", cell: linkCell as never, meta: { className: "min-w-56" } }),
    colFicha.accessor("status", {
      header: "Status",
      meta: { filter: "select" },
      cell: (i) => <Badge variant={i.getValue() === "canone-aprovado" ? "success" : "neutral"}>{STATUS_LABEL_CLIENT[i.getValue()] ?? i.getValue()}</Badge>,
    }),
    colFicha.accessor("publicar", { header: "Publicar", cell: (i) => (i.getValue() ? "Sim" : "Não") }),
    colFicha.accessor("atualizado", { header: "Atualizado" }),
  ]
  return <DataTable data={rows} columns={columns} caption={caption} getRowId={(r) => r.href} getRowLabel={(r) => r.titulo} pageSize={10} mobileLayout="cards" />
}

export function DecisoesTable({ rows }: { rows: DecisaoRow[] }) {
  const columns: DataTableColumn<DecisaoRow>[] = [
    colDec.accessor("id", { header: "#", cell: (i) => <span className="font-medium tabular-nums">{i.getValue()}</span> }),
    colDec.accessor("tema", { header: "Tema", meta: { filter: "text", className: "min-w-36 font-medium" } }),
    colDec.accessor("v0", { header: "Opção v0", meta: { className: "min-w-64 whitespace-normal" } }),
    colDec.accessor("ebook", { header: "Opção ebook", meta: { className: "min-w-64 whitespace-normal" } }),
    colDec.accessor("pastas", { header: "Pastas" }),
    colDec.accessor("grupo", { header: "Grupo", meta: { filter: "select", className: "min-w-40" } }),
    colDec.accessor("pendente", {
      header: "Situação",
      meta: { label: "Situação" },
      cell: (i) => <Badge variant={i.getValue() ? "warning" : "success"}>{i.getValue() ? "Pendente" : "v0 prevalece"}</Badge>,
    }),
  ]
  return <DataTable data={rows} columns={columns} caption="Divergências D-01 a D-19" getRowId={(r) => r.id} getRowLabel={(r) => `${r.id} ${r.tema}`} pageSize={20} mobileLayout="cards" />
}
