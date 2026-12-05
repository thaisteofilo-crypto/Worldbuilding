"use client"

import * as React from "react"
import * as RechartsPrimitive from "recharts"
import type { LegendPayload, TooltipPayloadEntry } from "recharts"

import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"

/*
 * Gráficos sobre Recharts: ChartContainer com `config`, ChartTooltip(+Content),
 * ChartLegend(+Content), ChartStyle e useChart. `config` mapeia cada série a
 * rótulo, ícone e cor.
 * - cada série leva uma `color` única; sem ela, a série pega --chart-1..8 na
 *   ordem do config. Use cores do tema (var(--chart-N) ou tokens) que tenham
 *   contraste suficiente sobre o fundo; nunca cor literal;
 * - o contêiner emite `--color-<chave>` por série; se a cor da série for a
 *   própria `var(--color-<chave>)`, nada é emitido (evita referência
 *   circular). Cuidado: uma chave igual a um token (`background`, `border`)
 *   sobrescreveria o token dentro do gráfico;
 * - eixos, grade e cursor em muted-foreground / border-subtle / surface;
 *   borda de fatias e pontos em `background`;
 * - dica (tooltip): painel `background` com fio suave, raio de painel e
 *   sombra flutuante; valor em fonte sans com tabular-nums;
 * - número formatado com useLabels().locale;
 * - legenda em texto pequeno com ponto redondo. A cor nunca carrega o
 *   significado sozinha: sempre há o rótulo da série.
 */

/** Mapa de séries: rótulo, ícone e cor. */
export type ChartConfig = {
  [k in string]: {
    label?: React.ReactNode
    icon?: React.ComponentType
    color?: string
  }
}

type ChartContextProps = {
  config: ChartConfig
}

const ChartContext = React.createContext<ChartContextProps | null>(null)

/** Config do gráfico atual; só dentro de ChartContainer. */
function useChart() {
  const context = React.useContext(ChartContext)

  if (!context) {
    throw new Error("useChart deve ser usado dentro de <ChartContainer />")
  }

  return context
}

/** Contêiner responsivo: entrega a config por contexto e as cores por variável CSS. */
function ChartContainer({
  id,
  className,
  children,
  config,
  ...props
}: React.ComponentProps<"div"> & {
  config: ChartConfig
  children: React.ComponentProps<typeof RechartsPrimitive.ResponsiveContainer>["children"]
}) {
  const uniqueId = React.useId()
  const chartId = `chart-${id || uniqueId.replace(/:/g, "")}`

  return (
    <ChartContext.Provider value={{ config }}>
      <div
        data-slot="chart"
        data-chart={chartId}
        className={cn(
          "flex aspect-video justify-center font-sans text-caption text-foreground",
          "[&_.recharts-cartesian-axis-tick_text]:fill-muted-foreground",
          "[&_.recharts-cartesian-grid_line]:stroke-border-subtle",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-border-subtle",
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-surface",
          "[&_.recharts-polar-grid_line]:stroke-border-subtle",
          "[&_.recharts-radial-bar-background-sector]:fill-surface",
          "[&_.recharts-reference-line_line]:stroke-border-subtle",
          "[&_.recharts-dot]:stroke-background [&_.recharts-sector]:stroke-background",
          "[&_.recharts-layer]:outline-hidden [&_.recharts-sector]:outline-hidden [&_.recharts-surface]:outline-hidden",
          className
        )}
        {...props}
      >
        <ChartStyle id={chartId} config={config} />
        <RechartsPrimitive.ResponsiveContainer>{children}</RechartsPrimitive.ResponsiveContainer>
      </div>
    </ChartContext.Provider>
  )
}

const SERIES_COLORS = 8

/** Emite `--color-<chave>` por série, no escopo do gráfico. Sem `color`, usa --chart-N na ordem. */
const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config)
    .map(([key, item], index) => [key, item.color ?? `var(--chart-${(index % SERIES_COLORS) + 1})`] as const)
    .filter(([key, color]) => color.replace(/\s/g, "") !== `var(--color-${key})`)

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `[data-chart=${id}] {\n${colorConfig.map(([key, color]) => `  --color-${key}: ${color};`).join("\n")}\n}`,
      }}
    />
  )
}

/** Tooltip do Recharts (dica ao passar o mouse ou focar). */
const ChartTooltip = RechartsPrimitive.Tooltip

/** Conteúdo da dica: rótulo, ponto de cor e valor por série. */
function ChartTooltipContent({
  active,
  payload,
  className,
  indicator = "dot",
  hideLabel = false,
  hideIndicator = false,
  label,
  labelFormatter,
  labelClassName,
  formatter,
  color,
  nameKey,
  labelKey,
}: React.ComponentProps<typeof RechartsPrimitive.Tooltip> &
  React.ComponentProps<"div"> & {
    hideLabel?: boolean
    hideIndicator?: boolean
    indicator?: "line" | "dot"
    nameKey?: string
    labelKey?: string
    // No Recharts v3 vêm do contexto e saíram das props públicas do Tooltip.
    payload?: TooltipPayloadEntry[]
    label?: unknown
  }) {
  const { config } = useChart()
  const { locale } = useLabels()

  const tooltipLabel = React.useMemo(() => {
    if (hideLabel || !payload?.length) {
      return null
    }

    const [item] = payload
    const key = `${labelKey || item?.dataKey || item?.name || "value"}`
    const itemConfig = getPayloadConfigFromPayload(config, item, key)
    const value =
      !labelKey && typeof label === "string" ? config[label as keyof typeof config]?.label || label : itemConfig?.label

    if (labelFormatter) {
      return <div className={cn("font-medium", labelClassName)}>{labelFormatter(value, payload)}</div>
    }

    if (!value) {
      return null
    }

    return <div className={cn("font-medium", labelClassName)}>{value}</div>
  }, [label, labelFormatter, payload, hideLabel, labelClassName, config, labelKey])

  if (!active || !payload?.length) {
    return null
  }

  const nestLabel = payload.length === 1 && indicator !== "dot"

  return (
    <div
      className={cn(
        "grid min-w-(--chart-tooltip-min-width) items-start gap-1.5 rounded-panel border border-border-subtle bg-background px-3 py-2 font-sans text-caption text-foreground shadow-floating",
        className
      )}
    >
      {!nestLabel ? tooltipLabel : null}
      <div className="grid gap-1.5">
        {payload
          .filter((item) => item.type !== "none")
          .map((item, index) => {
            const key = `${nameKey || item.name || item.dataKey || "value"}`
            const itemConfig = getPayloadConfigFromPayload(config, item, key)
            const indicatorColor = color || item.payload.fill || item.color

            return (
              <div
                key={String(item.dataKey)}
                className={cn(
                  "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-muted-foreground",
                  indicator === "dot" && "items-center"
                )}
              >
                {formatter && item?.value !== undefined && item.name ? (
                  formatter(item.value, item.name, item, index, item.payload)
                ) : (
                  <>
                    {itemConfig?.icon ? (
                      <itemConfig.icon />
                    ) : (
                      !hideIndicator && (
                        <div
                          className={cn("shrink-0 rounded-pill border-(--color-border) bg-(--color-bg)", {
                            "size-2.5": indicator === "dot",
                            "w-1": indicator === "line",
                          })}
                          style={
                            {
                              "--color-bg": indicatorColor,
                              "--color-border": indicatorColor,
                            } as React.CSSProperties
                          }
                        />
                      )
                    )}
                    <div
                      className={cn("flex flex-1 justify-between gap-4 leading-none", nestLabel ? "items-end" : "items-center")}
                    >
                      <div className="grid gap-1.5">
                        {nestLabel ? tooltipLabel : null}
                        <span className="text-muted-foreground">{itemConfig?.label || item.name}</span>
                      </div>
                      {item.value && (
                        <span className="font-sans font-medium text-foreground tabular-nums">
                          {item.value.toLocaleString(locale)}
                        </span>
                      )}
                    </div>
                  </>
                )}
              </div>
            )
          })}
      </div>
    </div>
  )
}

/** Legend do Recharts (rótulos das séries). */
const ChartLegend = RechartsPrimitive.Legend

/** Conteúdo da legenda: ponto de cor (ou ícone) e rótulo. */
function ChartLegendContent({
  className,
  hideIcon = false,
  payload,
  verticalAlign = "bottom",
  nameKey,
}: React.ComponentProps<"div"> & {
  hideIcon?: boolean
  nameKey?: string
  payload?: LegendPayload[]
  verticalAlign?: "top" | "bottom" | "middle"
}) {
  const { config } = useChart()

  if (!payload?.length) {
    return null
  }

  return (
    <div
      className={cn("flex flex-wrap items-center justify-center gap-4", verticalAlign === "top" ? "pb-3" : "pt-3", className)}
    >
      {payload
        .filter((item) => item.type !== "none")
        .map((item) => {
          const key = `${nameKey || item.dataKey || "value"}`
          const itemConfig = getPayloadConfigFromPayload(config, item, key)

          return (
            <div key={item.value} className="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-muted-foreground">
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div className="size-2 shrink-0 rounded-pill" style={{ backgroundColor: item.color }} />
              )}
              {itemConfig?.label}
            </div>
          )
        })}
    </div>
  )
}

// Acha a config da série a partir do item do payload.
function getPayloadConfigFromPayload(config: ChartConfig, payload: unknown, key: string) {
  if (typeof payload !== "object" || payload === null) {
    return undefined
  }

  const payloadPayload =
    "payload" in payload && typeof payload.payload === "object" && payload.payload !== null ? payload.payload : undefined

  let configLabelKey: string = key

  if (key in payload && typeof payload[key as keyof typeof payload] === "string") {
    configLabelKey = payload[key as keyof typeof payload] as string
  } else if (
    payloadPayload &&
    key in payloadPayload &&
    typeof payloadPayload[key as keyof typeof payloadPayload] === "string"
  ) {
    configLabelKey = payloadPayload[key as keyof typeof payloadPayload] as string
  }

  return configLabelKey in config ? config[configLabelKey] : config[key as keyof typeof config]
}

export { ChartContainer, ChartLegend, ChartLegendContent, ChartStyle, ChartTooltip, ChartTooltipContent, useChart }
