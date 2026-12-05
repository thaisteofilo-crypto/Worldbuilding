"use client"

import * as React from "react"
import { ArrowDownRightIcon, ArrowUpRightIcon } from "@phosphor-icons/react"
import type { RowData } from "@tanstack/react-table"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { DataTable, formatDataTableValue, type DataTableFormat, type DataTableProps } from "@/components/ui/data-table"
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { Skeleton } from "@/components/ui/skeleton"
import { Topbar, TopbarActions, TopbarBreadcrumb } from "@/components/ui/topbar"

/*
 * Modelo de painel: barra lateral + barra superior, título, linha de
 * indicadores, gráfico ao lado da atividade recente e a tabela de dados.
 * Conteúdo até --container-max (page-container: margem 18px no celular e
 * 20px a partir do sm). Sem fios: blocos em `surface` com cantos generosos,
 * separados por espaço. O modelo não conhece rotas: navegação, ações e
 * links chegam prontos como ReactNode.
 * Colunas: 1 no celular; indicadores em 2 a partir do sm e 4 a partir do lg;
 * gráfico e atividade lado a lado a partir do lg (2/3 + 1/3).
 */

type DashboardTone = "neutral" | "info" | "success" | "warning" | "danger"

interface DashboardKpi {
  id: string
  label: string
  value: number
  format?: DataTableFormat
  /** Variação em fração (0.12 = +12%). */
  delta?: number
  /** Contexto da variação (ex.: "vs. mês anterior"). */
  deltaLabel?: string
  /** Quando cair é bom (ex.: cancelamentos), inverte a cor da variação. */
  invertDelta?: boolean
}

interface DashboardActivity {
  id: string
  title: React.ReactNode
  description?: React.ReactNode
  /** Data ISO ou Date. */
  time: string | Date
  tone?: DashboardTone
}

interface DashboardChart {
  title: React.ReactNode
  description?: React.ReactNode
  data: Record<string, string | number>[]
  config: ChartConfig
  /** Campo do eixo X. */
  xKey: string
  /** Campos plotados (chaves do config). */
  series: string[]
  type?: "area" | "bar"
  /** Formato dos valores no eixo Y. */
  format?: DataTableFormat
}

interface DashboardProps<TData extends RowData> extends Omit<React.ComponentProps<"div">, "title"> {
  title: React.ReactNode
  description?: React.ReactNode
  /** Conteúdo da barra lateral (SidebarHeader, SidebarContent, SidebarFooter). */
  navigation: React.ReactNode
  /** Trilha na barra superior (some no celular). */
  breadcrumb?: React.ReactNode
  /** Ações na barra superior. */
  topbarActions?: React.ReactNode
  /** Ações ao lado do título (ex.: período, exportar). */
  headerActions?: React.ReactNode
  kpis: DashboardKpi[]
  chart: DashboardChart
  activity: DashboardActivity[]
  activityTitle?: React.ReactNode
  table: DataTableProps<TData>
  loading?: boolean
  defaultSidebarOpen?: boolean
}

const TONE_DOT: Record<DashboardTone, string> = {
  neutral: "bg-muted-foreground",
  info: "bg-info",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
}

function DashboardPanel({ className, ...props }: React.ComponentProps<"section">) {
  return (
    <section
      data-slot="dashboard-panel"
      className={cn("flex min-w-0 flex-col gap-4 rounded-(--dashboard-kpi-radius) bg-surface p-5", className)}
      {...props}
    />
  )
}

function KpiCard({ kpi, loading }: { kpi: DashboardKpi; loading?: boolean }) {
  const { locale } = useLabels()
  const delta = kpi.delta
  const up = delta !== undefined && delta >= 0
  const good = delta === undefined ? undefined : kpi.invertDelta ? !up : up
  const Arrow = up ? ArrowUpRightIcon : ArrowDownRightIcon
  return (
    <div
      data-slot="dashboard-kpi"
      className="flex min-w-0 flex-col gap-2 rounded-(--dashboard-kpi-radius) bg-surface p-5"
    >
      <dt className="text-ui text-muted-foreground">{kpi.label}</dt>
      <dd className="font-display text-heading tabular-nums text-foreground">
        {loading ? <Skeleton className="h-8 w-28" /> : formatDataTableValue(kpi.value, { format: kpi.format ?? "number", fractionDigits: kpi.format === "currency" ? 0 : undefined }, locale)}
      </dd>
      {delta !== undefined && !loading && (
        <dd className="flex flex-wrap items-center gap-x-1.5 text-body-sm">
          <span
            className={cn(
              "inline-flex items-center gap-0.5 rounded-pill px-1.5 font-medium tabular-nums",
              good ? "bg-success-subtle text-foreground" : "bg-danger-subtle text-foreground"
            )}
          >
            <Arrow aria-hidden="true" weight="bold" className="size-3.5" />
            {new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" }).format(delta)}
          </span>
          {kpi.deltaLabel && <span className="text-muted-foreground">{kpi.deltaLabel}</span>}
        </dd>
      )}
    </div>
  )
}

function DashboardChartView({ chart }: { chart: DashboardChart }) {
  const { locale } = useLabels()
  const tick = (value: number) =>
    chart.format === "currency"
      ? new Intl.NumberFormat(locale, { style: "currency", currency: "BRL", notation: "compact", maximumFractionDigits: 1 }).format(value)
      : new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value)
  const common = (
    <>
      <CartesianGrid vertical={false} />
      <XAxis dataKey={chart.xKey} tickLine={false} axisLine={false} tickMargin={8} />
      <YAxis tickLine={false} axisLine={false} width={72} tickFormatter={tick} />
      <ChartTooltip content={<ChartTooltipContent />} />
    </>
  )
  return (
    <ChartContainer config={chart.config} className="aspect-auto min-h-(--dashboard-chart-height) w-full flex-1">
      {chart.type === "bar" ? (
        <BarChart data={chart.data} accessibilityLayer>
          {common}
          {chart.series.map((key) => (
            <Bar key={key} dataKey={key} fill={`var(--color-${key})`} radius={6} />
          ))}
        </BarChart>
      ) : (
        <AreaChart data={chart.data} accessibilityLayer>
          {common}
          {chart.series.map((key) => (
            <Area
              key={key}
              dataKey={key}
              type="monotone"
              stroke={`var(--color-${key})`}
              strokeWidth={2}
              fill={`var(--color-${key})`}
              fillOpacity={0.12}
            />
          ))}
        </AreaChart>
      )}
    </ChartContainer>
  )
}

function ActivityList({ items }: { items: DashboardActivity[] }) {
  const { locale } = useLabels()
  const format = new Intl.DateTimeFormat(locale, { dateStyle: "short", timeStyle: "short" })
  return (
    <ol className="flex flex-col gap-1">
      {items.map((item) => {
        const date = item.time instanceof Date ? item.time : new Date(item.time)
        return (
          <li key={item.id} className="flex gap-3 rounded-control bg-background p-3">
            <span aria-hidden="true" className={cn("mt-1.5 size-2 shrink-0 rounded-pill", TONE_DOT[item.tone ?? "neutral"])} />
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <p className="text-ui font-medium text-foreground">{item.title}</p>
              {item.description && <p className="text-body-sm text-muted-foreground">{item.description}</p>}
              <time dateTime={date.toISOString()} className="text-caption text-muted-foreground tabular-nums">
                {format.format(date)}
              </time>
            </div>
          </li>
        )
      })}
    </ol>
  )
}

function Dashboard<TData extends RowData>({
  title,
  description,
  navigation,
  breadcrumb,
  topbarActions,
  headerActions,
  kpis,
  chart,
  activity,
  activityTitle = "Atividade recente",
  table,
  loading = false,
  defaultSidebarOpen = true,
  className,
  ...props
}: DashboardProps<TData>) {
  const titleId = React.useId()
  return (
    <SidebarProvider defaultOpen={defaultSidebarOpen} className={cn("min-h-dvh", className)} {...props}>
      <Sidebar collapsible="icon">{navigation}</Sidebar>
      <SidebarInset aria-labelledby={titleId}>
        <Topbar>
          <SidebarTrigger className="mr-auto md:mr-0" />
          {breadcrumb && <TopbarBreadcrumb className="mr-auto pl-3">{breadcrumb}</TopbarBreadcrumb>}
          {topbarActions && <TopbarActions>{topbarActions}</TopbarActions>}
        </Topbar>
        <div data-slot="dashboard" className="page-container flex flex-col gap-(--dashboard-section-gap) py-6 md:py-8">
          <header className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <h1 id={titleId} className="font-display text-heading text-foreground">
                {title}
              </h1>
              {description && <p className="max-w-(--measure) text-body text-muted-foreground">{description}</p>}
            </div>
            {headerActions && <div className="flex flex-wrap items-center gap-2">{headerActions}</div>}
          </header>

          <dl data-slot="dashboard-kpis" className="grid grid-cols-1 gap-(--dashboard-section-gap) sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => (
              <KpiCard key={kpi.id} kpi={kpi} loading={loading} />
            ))}
          </dl>

          <div className="grid grid-cols-1 gap-(--dashboard-section-gap) lg:grid-cols-3">
            <DashboardPanel aria-labelledby={`${titleId}-chart`} className="lg:col-span-2">
              <div className="flex flex-col gap-1">
                <h2 id={`${titleId}-chart`} className="text-ui font-bold text-foreground">
                  {chart.title}
                </h2>
                {chart.description && <p className="text-body-sm text-muted-foreground">{chart.description}</p>}
              </div>
              {loading ? <Skeleton className="h-(--dashboard-chart-height) w-full" /> : <DashboardChartView chart={chart} />}
            </DashboardPanel>
            <DashboardPanel aria-labelledby={`${titleId}-activity`}>
              <h2 id={`${titleId}-activity`} className="text-ui font-bold text-foreground">
                {activityTitle}
              </h2>
              <ActivityList items={activity} />
            </DashboardPanel>
          </div>

          <DataTable {...table} loading={loading || table.loading} />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}

export { Dashboard, DashboardPanel }
export type { DashboardActivity, DashboardChart, DashboardKpi, DashboardProps, DashboardTone }
