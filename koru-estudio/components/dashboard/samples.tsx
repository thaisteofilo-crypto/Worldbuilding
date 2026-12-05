"use client"

import * as React from "react"
import {
  BellIcon,
  ChartLineIcon,
  GearIcon,
  HouseIcon,
  PackageIcon,
  ReceiptIcon,
  UsersIcon,
} from "@phosphor-icons/react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { ChartConfig } from "@/components/ui/chart"
import { dataTableColumns, type DataTableColumn } from "@/components/ui/data-table"
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import type { DashboardActivity, DashboardChart, DashboardKpi } from "@/components/dashboard/dashboard"

/*
 * Dados fictícios de uma loja genérica, para stories e para começar um
 * painel. Determinísticos (sem Math.random) para as capturas não mudarem.
 */

type OrderStatus = "Pago" | "Pendente" | "Enviado" | "Cancelado"

interface Order {
  id: string
  customer: string
  channel: string
  status: OrderStatus
  items: number
  total: number
  createdAt: string
}

const CUSTOMERS = [
  "Ana Souza",
  "Bruno Lima",
  "Carla Mendes",
  "Diego Rocha",
  "Elisa Prado",
  "Fábio Nunes",
  "Gabriela Reis",
  "Heitor Campos",
  "Isabela Moura",
  "João Teixeira",
  "Larissa Pinto",
  "Marcos Vieira",
]
const CHANNELS = ["Loja online", "Aplicativo", "Loja física", "Marketplace"]
const STATUSES: OrderStatus[] = ["Pago", "Enviado", "Pago", "Pendente", "Enviado", "Cancelado"]

const sampleOrders: Order[] = Array.from({ length: 42 }, (_, i) => {
  const day = 28 - (i % 28)
  const hour = 8 + ((i * 5) % 12)
  return {
    id: String(1042 - i),
    customer: CUSTOMERS[(i * 7) % CUSTOMERS.length],
    channel: CHANNELS[(i * 3) % CHANNELS.length],
    status: STATUSES[(i * 5) % STATUSES.length],
    items: 1 + ((i * 3) % 6),
    total: Math.round((89.9 + ((i * 137.35) % 1180)) * 100) / 100,
    createdAt: `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${String((i * 13) % 60).padStart(2, "0")}:00-03:00`,
  }
})

const STATUS_VARIANT = {
  Pago: "success",
  Enviado: "info",
  Pendente: "warning",
  Cancelado: "danger",
} as const

const col = dataTableColumns<Order>()

const sampleOrderColumns: DataTableColumn<Order>[] = [
  col.accessor("id", { header: "Pedido", cell: (info) => <span className="font-medium">#{info.getValue()}</span> }),
  col.accessor("customer", { header: "Cliente", meta: { filter: "text", className: "min-w-40" } }),
  col.accessor("channel", { header: "Canal", meta: { filter: "select" } }),
  col.accessor("status", {
    header: "Status",
    meta: { filter: "select" },
    cell: (info) => {
      const status = info.getValue() as OrderStatus
      return <Badge variant={STATUS_VARIANT[status]}>{status}</Badge>
    },
  }),
  col.accessor("items", { header: "Itens", meta: { format: "number" } }),
  col.accessor("total", { header: "Total", meta: { format: "currency" } }),
  col.accessor("createdAt", { header: "Data", sortFn: "datetime", meta: { format: "datetime" } }),
]

const sampleKpis: DashboardKpi[] = [
  { id: "revenue", label: "Receita", value: 128430, format: "currency", delta: 0.124, deltaLabel: "vs. mês anterior" },
  { id: "orders", label: "Pedidos", value: 1284, format: "number", delta: 0.068, deltaLabel: "vs. mês anterior" },
  { id: "ticket", label: "Ticket médio", value: 100.02, format: "currency", delta: -0.021, deltaLabel: "vs. mês anterior" },
  { id: "cancel", label: "Cancelamentos", value: 0.031, format: "percent", delta: -0.18, deltaLabel: "vs. mês anterior", invertDelta: true },
]

const chartConfig = {
  online: { label: "Online", color: "var(--chart-1)" },
  store: { label: "Loja física", color: "var(--chart-2)" },
} satisfies ChartConfig

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]
const sampleChart: DashboardChart = {
  title: "Receita por canal",
  description: "Últimos 12 meses, em reais.",
  config: chartConfig,
  xKey: "month",
  series: ["online", "store"],
  format: "currency",
  data: MONTHS.map((month, i) => ({
    month,
    online: 52000 + i * 4100 + ((i * 7919) % 9000),
    store: 38000 + i * 1300 + ((i * 3571) % 7000),
  })),
}

const sampleActivity: DashboardActivity[] = [
  { id: "a1", title: "Pedido #1042 pago", description: "Ana Souza · Loja online", time: "2026-11-28T18:42:00-03:00", tone: "success" },
  { id: "a2", title: "Estoque baixo", description: "Caneca esmaltada azul, 4 unidades", time: "2026-11-28T16:10:00-03:00", tone: "warning" },
  { id: "a3", title: "Pedido #1039 enviado", description: "Diego Rocha · Aplicativo", time: "2026-11-28T11:25:00-03:00", tone: "info" },
  { id: "a4", title: "Pedido #1036 cancelado", description: "Pagamento recusado pelo banco", time: "2026-11-27T20:03:00-03:00", tone: "danger" },
  { id: "a5", title: "Novo cliente cadastrado", description: "Larissa Pinto", time: "2026-11-27T09:48:00-03:00" },
]

function SampleNavigation({ active = "overview" }: { active?: string }) {
  const items = [
    { id: "overview", label: "Visão geral", icon: HouseIcon },
    { id: "orders", label: "Pedidos", icon: ReceiptIcon, badge: "12" },
    { id: "products", label: "Produtos", icon: PackageIcon },
    { id: "customers", label: "Clientes", icon: UsersIcon },
    { id: "reports", label: "Relatórios", icon: ChartLineIcon },
  ]
  return (
    <>
      <SidebarHeader>
        <span className="px-2 font-display text-lead group-data-[collapsible=icon]:hidden">Loja</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navegação</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map(({ id, label, icon: Icon, badge }) => (
                <SidebarMenuItem key={id}>
                  <SidebarMenuButton asChild isActive={active === id} tooltip={label} closeOnSelect>
                    <a href={`#${id}`} aria-current={active === id ? "page" : undefined}>
                      <Icon aria-hidden="true" />
                      <span>{label}</span>
                    </a>
                  </SidebarMenuButton>
                  {badge && <SidebarMenuBadge>{badge}</SidebarMenuBadge>}
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenuButton size="sm" tooltip="Configurações">
          <GearIcon aria-hidden="true" />
          <span>Configurações</span>
        </SidebarMenuButton>
      </SidebarFooter>
    </>
  )
}

function SampleTopbarActions() {
  return (
    <Button variant="ghost" size="icon" aria-label="Notificações">
      <BellIcon aria-hidden="true" />
    </Button>
  )
}

export {
  SampleNavigation,
  SampleTopbarActions,
  sampleActivity,
  sampleChart,
  sampleKpis,
  sampleOrderColumns,
  sampleOrders,
}
export type { Order, OrderStatus }
