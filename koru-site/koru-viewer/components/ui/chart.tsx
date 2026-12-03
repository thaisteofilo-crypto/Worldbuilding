"use client"

import * as React from "react"
import * as RechartsPrimitive from "recharts"
import type { LegendPayload, TooltipPayloadEntry } from "recharts"

import { cn } from "@/lib/utils"

/*
 * Gráficos sobre Recharts. Estrutura do @overlens/legacy-components/core/chart
 * (ChartContainer com config, ChartStyle, ChartTooltip(+Content),
 * ChartLegend(+Content), useChart; `config` mapeia cada série a rótulo,
 * ícone e cor). Trocas para o Korú:
 * - só claro: `theme` (light/dark) saiu do ChartConfig; cada série leva uma
 *   `color` única;
 * - cores das séries: só a paleta do calendário de app/globals.css, passada
 *   como var(--color-jan), var(--color-abr), var(--color-set), var(--color-dez),
 *   var(--color-nov), var(--color-jul)... Mar, mai e ago nunca entram: não
 *   chegam ao contraste de leitura e não podem ficar atrás de texto. O
 *   contêiner emite `--color-<chave>` por série; se a cor da série for a
 *   própria `var(--color-<chave>)`, nada é emitido (evita referência circular);
 * - eixos, grade e cursor em ink-muted / mist-200 / mist-100; borda de
 *   fatias e pontos em papel; sem cor literal;
 * - dica (tooltip): painel papel com fio mist-200, raio 12px e shadow-float;
 *   valor em Hanken (font-sans) com tabular-nums, sem mono;
 * - legenda em texto de 12–13px, ponto redondo. A cor nunca carrega o
 *   significado sozinha: sempre há o rótulo da série (A11Y-07).
 */

/** Mapa de séries: rótulo, ícone e cor (use var(--color-*) da paleta do calendário). */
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
          "flex aspect-video justify-center font-sans text-caption text-ink",
          "[&_.recharts-cartesian-axis-tick_text]:fill-ink-muted",
          "[&_.recharts-cartesian-grid_line]:stroke-mist-200",
          "[&_.recharts-curve.recharts-tooltip-cursor]:stroke-mist-200",
          "[&_.recharts-rectangle.recharts-tooltip-cursor]:fill-mist-100",
          "[&_.recharts-polar-grid_line]:stroke-mist-200",
          "[&_.recharts-radial-bar-background-sector]:fill-mist-100",
          "[&_.recharts-reference-line_line]:stroke-mist-200",
          "[&_.recharts-dot]:stroke-paper [&_.recharts-sector]:stroke-paper",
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

/** Emite `--color-<chave>` por série, no escopo do gráfico. */
const ChartStyle = ({ id, config }: { id: string; config: ChartConfig }) => {
  const colorConfig = Object.entries(config).filter(
    ([key, item]) => item.color && item.color.replace(/\s/g, "") !== `var(--color-${key})`
  )

  if (!colorConfig.length) {
    return null
  }

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `[data-chart=${id}] {\n${colorConfig.map(([key, item]) => `  --color-${key}: ${item.color};`).join("\n")}\n}`,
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
        "grid min-w-32 items-start gap-1.5 rounded-md border border-mist-200 bg-paper px-3 py-2 font-sans text-caption text-ink shadow-float",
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
                  "flex w-full flex-wrap items-stretch gap-2 [&>svg]:h-2.5 [&>svg]:w-2.5 [&>svg]:text-ink-muted",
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
                          className={cn("shrink-0 rounded-full border-(--color-border) bg-(--color-bg)", {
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
                        <span className="text-ink-muted">{itemConfig?.label || item.name}</span>
                      </div>
                      {item.value && (
                        <span className="font-sans font-medium tabular-nums text-ink">{item.value.toLocaleString("pt-BR")}</span>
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
            <div key={item.value} className="flex items-center gap-1.5 [&>svg]:size-3 [&>svg]:text-ink-muted">
              {itemConfig?.icon && !hideIcon ? (
                <itemConfig.icon />
              ) : (
                <div className="size-2 shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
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
