"use client"

import Link from "next/link"

import { Badge } from "@/components/ui/badge"
import { STATUS_LABEL_CLIENT } from "./status"
import { TabelaDados, type Coluna } from "./tabela"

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

const linkTitulo = (r: ArquivoRow) => (
  <Link href={r.href} className="font-medium underline-offset-2 hover:underline">
    {r.titulo}
  </Link>
)

export function ArquivosTable({ rows, caption, comPasta = false, pageSize = 8 }: { rows: ArquivoRow[]; caption: string; comPasta?: boolean; pageSize?: number }) {
  const colunas: Coluna<ArquivoRow>[] = [
    { id: "titulo", header: "Arquivo", cell: linkTitulo, className: "min-w-56" },
    { id: "nome", header: "Caminho", className: "text-ink-muted" },
    ...(comPasta ? [{ id: "pasta" as const, header: "Pasta", filtro: "select" as const }] : []),
    { id: "mtime", header: "Modificado", data: true, className: "whitespace-nowrap tabular-nums" },
  ]
  return <TabelaDados rows={rows} colunas={colunas} caption={caption} getRowId={(r) => r.href} pageSize={pageSize} />
}

export function FichasTable({ rows, caption }: { rows: FichaRow[]; caption: string }) {
  const colunas: Coluna<FichaRow>[] = [
    { id: "id", header: "ID", cell: (r) => <span className="font-medium tabular-nums">{r.id}</span> },
    { id: "titulo", header: "Título", cell: linkTitulo, className: "min-w-56" },
    {
      id: "status",
      header: "Status",
      filtro: "select",
      rotuloFiltro: (v) => STATUS_LABEL_CLIENT[v] ?? v,
      cell: (r) => <Badge variant={r.status === "canone-aprovado" ? "primary" : "default"}>{STATUS_LABEL_CLIENT[r.status] ?? r.status}</Badge>,
    },
    { id: "publicar", header: "Publicar", cell: (r) => (r.publicar ? "Sim" : "Não") },
    { id: "atualizado", header: "Atualizado", className: "whitespace-nowrap tabular-nums" },
  ]
  return <TabelaDados rows={rows} colunas={colunas} caption={caption} getRowId={(r) => r.href} pageSize={10} />
}

export function DecisoesTable({ rows }: { rows: DecisaoRow[] }) {
  const colunas: Coluna<DecisaoRow>[] = [
    { id: "id", header: "#", cell: (r) => <span className="font-medium whitespace-nowrap tabular-nums">{r.id}</span> },
    { id: "tema", header: "Tema", className: "min-w-36 font-medium" },
    { id: "v0", header: "Opção v0", className: "min-w-64 whitespace-normal" },
    { id: "ebook", header: "Opção ebook", className: "min-w-64 whitespace-normal" },
    { id: "pastas", header: "Pastas" },
    { id: "grupo", header: "Grupo", filtro: "select", className: "min-w-40" },
    {
      id: "pendente",
      header: "Situação",
      cell: (r) => <Badge variant={r.pendente ? "info" : "primary"}>{r.pendente ? "Pendente" : "v0 prevalece"}</Badge>,
    },
  ]
  return <TabelaDados rows={rows} colunas={colunas} caption="Divergências entre a v0 e o ebook" getRowId={(r) => r.id} pageSize={20} />
}
