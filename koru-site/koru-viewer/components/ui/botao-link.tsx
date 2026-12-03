"use client"

import * as React from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"

/*
 * Link com a aparência de botão (as 3 variantes de button.tsx), para usar a
 * partir de Server Components.
 * Por que existe: <Button asChild><Link/></Button> escrito num Server
 * Component às vezes chega ao cliente com o <Link> ainda "preguiçoso" (no
 * streaming do RSC); o Slot do Radix não reconhece esse filho e o botão
 * some da tela. Aqui o <Link> nasce no cliente, dentro do Slot.
 */

type BotaoLinkProps = Omit<React.ComponentProps<typeof Link>, "className"> & {
  variant?: "primaria" | "secundaria" | "segmentado"
  size?: "padrao" | "compacto" | "icone"
  className?: string
}

export function BotaoLink({ variant = "primaria", size, className, children, ...props }: BotaoLinkProps) {
  return (
    <Button asChild variant={variant} size={size} className={className}>
      <Link {...props}>{children}</Link>
    </Button>
  )
}
