"use client"

import { usePathname } from "next/navigation"

import { ItemMenu } from "@/components/nav/item-menu"
import { Marca } from "@/components/nav/marca"

/*
 * As 3 portas do admin (ADM-01): Escrever · Leitoras · Arquivo.
 * Cabem numa linha a 320px, então não há menu escondido no celular.
 * Mesma marca, mesmo item de menu e mesma altura do header do leitor
 * (IDV-08), sem estilo próprio.
 */
const PORTAS = [
  { href: "/admin", rotulo: "Início", ativa: (p: string) => p === "/admin" || p.startsWith("/admin/texto") },
  { href: "/admin/leitoras", rotulo: "Leitoras", ativa: (p: string) => p.startsWith("/admin/leitoras") },
  { href: "/admin/arquivo", rotulo: "Arquivo", ativa: (p: string) => p.startsWith("/admin/arquivo") },
] as const

export function AdminNav() {
  const pathname = usePathname() ?? "/admin"
  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-paper pt-safe pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div className="mx-auto flex h-[calc(var(--header-h)-1px)] max-w-[960px] items-center gap-2 px-[var(--gutter)] sm:gap-3 sm:px-5">
        <Marca />
        <nav aria-label="Admin" className="ml-auto">
          <ul className="flex items-center gap-2.5 min-[360px]:gap-4 sm:gap-[23px]">
            {PORTAS.map((porta) => {
              const ativa = porta.ativa(pathname)
              return (
                <li key={porta.href}>
                  <ItemMenu href={porta.href} ativo={ativa} className="max-sm:text-ui">
                    {porta.rotulo}
                  </ItemMenu>
                </li>
              )
            })}
          </ul>
        </nav>
      </div>
    </header>
  )
}
