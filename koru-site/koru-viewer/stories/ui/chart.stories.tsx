import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis } from "recharts"

import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart"

/*
 * Gráficos: cores só da paleta do calendário (jan, abr, set, dez, nov, jul).
 * Mar, mai e ago nunca entram. A legenda e a dica sempre trazem o rótulo
 * da série: a cor não carrega o significado sozinha.
 */
const DADOS = [
  { mes: "Jan", leituras: 186, ouvintes: 80 },
  { mes: "Fev", leituras: 305, ouvintes: 200 },
  { mes: "Mar", leituras: 237, ouvintes: 120 },
  { mes: "Abr", leituras: 273, ouvintes: 190 },
  { mes: "Mai", leituras: 209, ouvintes: 130 },
  { mes: "Jun", leituras: 314, ouvintes: 140 },
]

const CONFIG = {
  leituras: { label: "Leituras", color: "var(--color-nov)" },
  ouvintes: { label: "Ouvintes", color: "var(--color-jan)" },
} satisfies ChartConfig

const meta = {
  title: "UI/Chart",
  component: ChartContainer,
  args: { config: CONFIG, children: <div /> },
} satisfies Meta<typeof ChartContainer>
export default meta
type Story = StoryObj<typeof meta>

export const Barras: Story = {
  render: () => (
    <ChartContainer config={CONFIG} className="min-h-[220px] w-full max-w-xl">
      <BarChart data={DADOS} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="mes" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Bar dataKey="leituras" fill="var(--color-leituras)" radius={6} />
        <Bar dataKey="ouvintes" fill="var(--color-ouvintes)" radius={6} />
      </BarChart>
    </ChartContainer>
  ),
}

export const Linhas: Story = {
  render: () => (
    <ChartContainer
      config={{ leituras: { label: "Leituras", color: "var(--color-set)" }, ouvintes: { label: "Ouvintes", color: "var(--color-abr)" } }}
      className="min-h-[220px] w-full max-w-xl"
    >
      <LineChart data={DADOS} accessibilityLayer>
        <CartesianGrid vertical={false} />
        <XAxis dataKey="mes" tickLine={false} axisLine={false} tickMargin={8} />
        <ChartTooltip content={<ChartTooltipContent indicator="line" />} />
        <ChartLegend content={<ChartLegendContent />} />
        <Line dataKey="leituras" type="monotone" stroke="var(--color-leituras)" strokeWidth={2} dot={false} />
        <Line dataKey="ouvintes" type="monotone" stroke="var(--color-ouvintes)" strokeWidth={2} dot={false} />
      </LineChart>
    </ChartContainer>
  ),
}
