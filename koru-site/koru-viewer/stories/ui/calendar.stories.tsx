import * as React from "react"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import type { DateRange } from "react-day-picker"

import { Calendar } from "@/components/ui/calendar"

/*
 * Calendário. Dia escolhido = círculo de tinta com texto papel; hoje = fio
 * interno de 1px; intervalo = faixa areia com as pontas em tinta; dia
 * desabilitado = fio tracejado. Célula de 44px.
 */
const meta = {
  title: "UI/Calendar",
  component: Calendar,
} satisfies Meta<typeof Calendar>
export default meta
type Story = StoryObj<typeof meta>

function Unico() {
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  return <Calendar mode="single" selected={date} onSelect={setDate} />
}
export const Padrao: Story = { render: () => <Unico /> }

function Intervalo() {
  const hoje = new Date()
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: new Date(hoje.getFullYear(), hoje.getMonth(), 8),
    to: new Date(hoje.getFullYear(), hoje.getMonth(), 14),
  })
  return <Calendar mode="range" selected={range} onSelect={setRange} />
}
export const ComIntervalo: Story = { render: () => <Intervalo /> }

function Desabilitado() {
  const [date, setDate] = React.useState<Date | undefined>()
  return <Calendar mode="single" selected={date} onSelect={setDate} disabled={{ before: new Date() }} />
}
export const DiasDesabilitados: Story = { render: () => <Desabilitado /> }

function Dropdowns() {
  const [date, setDate] = React.useState<Date | undefined>(new Date())
  return <Calendar mode="single" selected={date} onSelect={setDate} captionLayout="dropdown" />
}
export const MesEAnoEmLista: Story = { render: () => <Dropdowns /> }

function SemanaNumerada() {
  return <Calendar mode="single" showWeekNumber />
}
export const NumeroDaSemana: Story = { render: () => <SemanaNumerada /> }
