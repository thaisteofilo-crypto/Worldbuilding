"use client"

/*
 * STUB P0 → dono na onda 1: P4 (busca e navegação).
 * Assinatura final congelada: `SiteHeader({ modo })`.
 * Provisório funcional: barra de 56px com fio de 1px, marca à esquerda,
 * Livro · Contos · Mundo, "Entrar" e o menu sheet no mobile.
 */

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Menu } from "lucide-react"

import { cn } from "@/lib/utils"
import { MenuSheet } from "@/components/nav/menu-sheet"

export interface SiteHeaderProps {
  /** "padrao": 3 portas + conta. "compacto" (leituras): marca, menu e conta. */
  modo?: "padrao" | "compacto"
}

export const PORTAS = [
  { href: "/livro/01", rotulo: "Livro", prefixo: "/livro" },
  { href: "/contos/amara", rotulo: "Contos", prefixo: "/contos" },
  { href: "/mundo", rotulo: "Mundo", prefixo: "/mundo" },
] as const

export function SiteHeader({ modo = "padrao" }: SiteHeaderProps) {
  const pathname = usePathname() ?? "/"
  return (
    <header
      data-slot="site-header"
      className="sticky top-0 z-40 border-b border-ink bg-paper pt-[env(safe-area-inset-top)]"
    >
      <div className="site-container flex h-[calc(var(--header-h)-1px)] items-center gap-4">
        <MenuSheet
          trigger={
            <button
              type="button"
              className={cn(
                "inline-flex size-11 items-center justify-center rounded-sm border border-ink bg-mist-100 hover:bg-mist-200",
                modo === "padrao" && "md:hidden"
              )}
              aria-label="Abrir menu"
            >
              <Menu aria-hidden="true" className="size-5" />
            </button>
          }
        />
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-[1.5rem] leading-none tracking-tight">
          KORÚ
        </Link>
        {modo === "padrao" && (
          <nav aria-label="Principal" className="mx-auto hidden md:block">
            <ul className="flex items-center gap-[23px]">
              {PORTAS.map((p) => {
                const ativo = pathname.startsWith(p.prefixo)
                return (
                  <li key={p.href}>
                    <Link
                      href={p.href}
                      aria-current={ativo ? "page" : undefined}
                      className={cn(
                        "inline-flex min-h-11 items-center px-1 text-nav",
                        ativo && "font-bold underline underline-offset-4"
                      )}
                    >
                      {p.rotulo}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}
        <Link
          href="/entrar"
          className="ml-auto inline-flex h-11 items-center rounded-full bg-ink px-4 text-ui font-medium text-paper"
        >
          Entrar
        </Link>
      </div>
    </header>
  )
}
