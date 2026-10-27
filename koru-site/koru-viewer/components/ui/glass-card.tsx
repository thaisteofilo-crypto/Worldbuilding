import * as React from "react"
import { cn } from "@/lib/utils"

interface GlassCardProps extends React.ComponentProps<"div"> {
  variant?: "frosted" | "dark" | "black" | "teal"
  blur?: "sm" | "md" | "lg" | "xl"
}

/*
 * Legado (admin): mantém a API antiga, mas desenha o painel switch-lit
 * (raio 12, fio preto, sem vidro nem sombra). "dark"/"black" viram a
 * superfície escura #1C1C1C. A P5 troca por Card; a P8 apaga.
 */
function GlassCard({
  variant = "frosted",
  blur,
  className,
  ...props
}: GlassCardProps) {
  void blur
  const escura = variant === "dark" || variant === "black"
  return (
    <div
      data-slot="glass-card"
      data-surface={escura ? "dark" : undefined}
      className={cn(
        "rounded-md border",
        escura ? "border-ink-soft bg-ink-soft text-paper" : "border-ink bg-paper text-ink",
        className
      )}
      {...props}
    />
  )
}

function GlassCardHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="glass-card-header" className={cn("flex flex-col gap-1.5 p-6", className)} {...props} />
  )
}

function GlassCardTitle({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="glass-card-title" className={cn("font-semibold leading-none tracking-tight", className)} {...props} />
  )
}

function GlassCardDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p data-slot="glass-card-description" className={cn("text-ui", className)} {...props} />
  )
}

function GlassCardContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="glass-card-content" className={cn("p-6 pt-0", className)} {...props} />
  )
}

function GlassCardFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="glass-card-footer" className={cn("flex items-center p-6 pt-0", className)} {...props} />
  )
}

export { GlassCard, GlassCardHeader, GlassCardTitle, GlassCardDescription, GlassCardContent, GlassCardFooter }
