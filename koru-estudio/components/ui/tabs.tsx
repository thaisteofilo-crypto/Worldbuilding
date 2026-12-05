"use client"

import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Tabs as TabsPrimitive } from "radix-ui"

import { useLabels } from "@/lib/labels"
import { cn } from "@/lib/utils"

/*
 * Abas sobre Radix (role=tablist/tab/tabpanel, setas movem o foco, Tab vai
 * ao painel). Gatilhos em pílula sem fio: inativa sem fundo (hover leve),
 * ativa preenchida em tinta (surface-inverse), contraste >= 3:1 do estado
 * sem depender de borda. `variant="underline"` troca a pílula por um traço
 * de 2px sob a aba ativa (cresce por escala, sem mudar a largura); só a
 * ativa tem traço. Alvo ≥ 44px. Desabilitado: texto apagado, sem fio.
 * Estados por orientação usam data-[orientation=...] (Radix e Base UI).
 * `TabsCount` é o contador dentro da aba: círculo com 1 dígito, pílula com
 * 2+, e a cor acompanha o estado da aba (apagado inativo, invertido ativo).
 */

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn("group/tabs flex gap-3 data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  )
}

const tabsListVariants = cva(
  [
    "group/tabs-list inline-flex w-fit max-w-full items-center gap-2 overflow-x-auto bg-transparent text-foreground",
    "group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col group-data-[orientation=vertical]/tabs:items-stretch",
  ],
  {
    variants: {
      variant: {
        default: "",
        underline: "gap-4 overflow-visible",
      },
    },
    defaultVariants: { variant: "default" },
  }
)

function TabsList({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

function TabsTrigger({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        "group/tabs-trigger focus-ring press relative inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-pill bg-transparent px-4 font-sans text-ui font-medium text-foreground",
        "hover:bg-surface data-[state=active]:bg-surface-inverse data-[state=active]:text-on-surface-inverse",
        "group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start",
        "disabled:cursor-not-allowed disabled:text-muted-foreground disabled:hover:bg-transparent",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        // Variante underline: sem pílula, só o fio sob a aba ativa.
        "group-data-[variant=underline]/tabs-list:hover:bg-surface-hover",
        "group-data-[variant=underline]/tabs-list:data-[state=active]:bg-transparent group-data-[variant=underline]/tabs-list:data-[state=active]:text-foreground",
        "after:pointer-events-none after:absolute after:bg-foreground after:scale-0 after:transition-transform after:duration-fast after:ease-standard motion-reduce:after:transition-none",
        "group-data-[orientation=horizontal]/tabs:after:inset-x-4 group-data-[orientation=horizontal]/tabs:after:bottom-1 group-data-[orientation=horizontal]/tabs:after:h-0.5",
        "group-data-[orientation=vertical]/tabs:after:inset-y-3 group-data-[orientation=vertical]/tabs:after:left-1.5 group-data-[orientation=vertical]/tabs:after:w-0.5",
        "group-data-[variant=underline]/tabs-list:data-[state=active]:after:scale-100",
        className
      )}
      {...props}
    />
  )
}

/** Contador dentro da aba (ex.: itens não lidos). Aceita número ou texto. */
/**
 * O número fica oculto para o leitor de tela, que ouve `label` no lugar
 * ("3 itens" por padrão, via useLabels().tabsCount). Passe `label` quando o
 * contador tiver sentido próprio, como "3 não lidas".
 */
function TabsCount({
  className,
  children,
  label,
  ...props
}: React.ComponentProps<"span"> & { label?: string }) {
  const labels = useLabels()
  const spoken =
    label ??
    (typeof children === "number" || typeof children === "string"
      ? labels.tabsCount.replace("{count}", String(children))
      : undefined)
  return (
    <span
      data-slot="tabs-count"
      className={cn(
        "optical-center inline-flex h-(--tabs-count-size) min-w-(--tabs-count-size) shrink-0 items-center justify-center rounded-pill px-(--tabs-count-padding-x)",
        "font-sans text-(length:--tabs-count-font-size) font-semibold leading-none tabular-nums",
        "bg-muted-foreground text-background transition-colors duration-fast ease-soft",
        "group-data-[state=active]/tabs-trigger:bg-on-surface-inverse group-data-[state=active]/tabs-trigger:text-surface-inverse",
        "group-data-[variant=underline]/tabs-list:group-data-[state=active]/tabs-trigger:bg-primary group-data-[variant=underline]/tabs-list:group-data-[state=active]/tabs-trigger:text-primary-foreground",
        "group-disabled/tabs-trigger:bg-border",
        className
      )}
      {...props}
    >
      <span aria-hidden={spoken ? true : undefined}>{children}</span>
      {spoken && <span className="sr-only">{spoken}</span>}
    </span>
  )
}

function TabsContent({ className, ...props }: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content data-slot="tabs-content" className={cn("flex-1", className)} {...props} />
}

export { Tabs, TabsContent, TabsCount, TabsList, tabsListVariants, TabsTrigger }
