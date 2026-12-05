"use client"

import { Badge } from "@/components/ui/badge"
import { Dashboard, type DashboardActivity, type DashboardChart, type DashboardKpi } from "@/components/dashboard/dashboard"
import { dataTableColumns, type DataTableColumn } from "@/components/ui/data-table"
import type { ChartConfig } from "@/components/ui/chart"
import Link from "next/link"
import { STATUS_LABEL_CLIENT } from "./status"
import type { ArquivoRow } from "./tables"

const col = dataTableColumns<ArquivoRow>()
const columns: DataTableColumn<ArquivoRow>[] = [
  col.accessor("titulo", {
    header: "Arquivo",
    meta: { className: "min-w-56" },
    cell: (i) => (
      <Link href={i.row.original.href} className="font-medium underline-offset-2 hover:underline">
        {i.getValue()}
      </Link>
    ),
  }),
  col.accessor("pasta", { header: "Pasta", meta: { filter: "select" } }),
  col.accessor("nome", { header: "Caminho", meta: { className: "text-muted-foreground" } }),
  col.accessor("mtime", { header: "Modificado", sortFn: "datetime", meta: { format: "datetime" } }),
]

const chartConfig = { arquivos: { label: "Arquivos", color: "var(--chart-1)" } } satisfies ChartConfig

export function Overview({
  navigation,
  kpis,
  porPasta,
  status,
  recentes,
  atividade,
}: {
  navigation: React.ReactNode
  kpis: DashboardKpi[]
  porPasta: { pasta: string; arquivos: number }[]
  status: { status: string; total: number }[]
  recentes: ArquivoRow[]
  atividade: DashboardActivity[]
}) {
  const chart: DashboardChart = {
    title: "Arquivos por pasta",
    description: "Arquivos .md em cada pasta do ateliê, de 00 a 20.",
    type: "bar",
    config: chartConfig,
    xKey: "pasta",
    series: ["arquivos"],
    data: porPasta,
  }
  return (
    <Dashboard
      title="Visão geral"
      description="Como anda o desenvolvimento do mundo de Korú, do ateliê ao cânone."
      breadcrumb="Korú estúdio / Visão geral"
      navigation={navigation}
      headerActions={status.map((s) => (
        <Badge key={s.status} variant={s.status === "canone-aprovado" ? "success" : "neutral"}>
          {STATUS_LABEL_CLIENT[s.status]}: {s.total}
        </Badge>
      ))}
      kpis={kpis}
      chart={chart}
      activity={atividade}
      activityTitle="Modificados agora há pouco"
      table={{
        data: recentes,
        columns,
        caption: "Arquivos modificados mais recentemente em criacao",
        getRowId: (r: ArquivoRow) => r.href,
        getRowLabel: (r: ArquivoRow) => r.titulo,
        pageSize: 10,
        mobileLayout: "cards",
      }}
    />
  )
}
