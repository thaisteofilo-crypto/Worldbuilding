"use client"

/*
 * STUB P0 → dono na onda 1: P4.
 * Assinatura final congelada: `MenuSheet({ trigger })`.
 * Provisório funcional: sheet escuro #1C1C1C vindo da base, 3 grupos e
 * ≤ 9 itens. A P4 acrescenta o campo de busca no topo.
 */

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"

export interface MenuSheetProps {
  /** Botão que abre o menu (recebe aria-expanded/aria-controls do Radix). */
  trigger: React.ReactElement
}

export const GRUPOS_MENU = [
  {
    titulo: "Ler",
    itens: [
      { href: "/livro/01", rotulo: "Livro" },
      { href: "/contos/amara", rotulo: "Contos" },
    ],
  },
  {
    titulo: "Mundo",
    itens: [
      { href: "/mundo", rotulo: "Personagens" },
      { href: "/biblia/manifesto", rotulo: "Bíblia" },
      { href: "/galeria", rotulo: "Galeria" },
      { href: "/perguntas-ao-mundo", rotulo: "Perguntar" },
    ],
  },
  {
    titulo: "Conta",
    itens: [{ href: "/entrar", rotulo: "Entrar" }],
  },
] as const

export function MenuSheet({ trigger }: MenuSheetProps) {
  const [aberto, setAberto] = React.useState(false)
  const pathname = usePathname() ?? "/"

  return (
    <Sheet open={aberto} onOpenChange={setAberto}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="bottom"
        superficie="escura"
        className="top-[134px] max-h-none"
        rotuloFechar="Fechar menu"
        aria-describedby={undefined}
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <nav aria-label="Menu" className="flex flex-col gap-8 px-[18px] pb-6 pt-16 text-center">
          {GRUPOS_MENU.map((grupo) => (
            <div key={grupo.titulo} role="group" aria-label={grupo.titulo}>
              <ul className="flex flex-col items-center gap-1">
                {grupo.itens.map((item) => {
                  const ativo = pathname === item.href
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={ativo ? "page" : undefined}
                        onClick={() => setAberto(false)}
                        className={cn(
                          "inline-flex min-h-11 items-center gap-3 px-2 text-nav-sheet text-paper",
                          ativo && "font-bold"
                        )}
                      >
                        {ativo && <span aria-hidden="true" className="size-3 rounded-full bg-paper" />}
                        {item.rotulo}
                        {ativo && <span aria-hidden="true" className="size-3 rounded-full bg-paper" />}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
