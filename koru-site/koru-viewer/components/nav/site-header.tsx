"use client"

/*
 * Cabeçalho do leitor (P4, NAV-01). Assinatura congelada: `SiteHeader({ modo })`.
 *
 * - "padrao": marca, Livro · Contos · Mundo e 1 ação de conta. No celular
 *   as portas vão para o menu (sheet) e a marca fica no centro, como no
 *   switch-lit.
 * - "compacto" (leituras: livro, contos, bíblia): marca, menu e conta. Some
 *   ao rolar para baixo e volta ao rolar para cima (≤ 300ms; sob
 *   reduced-motion, sem animação). Quem controla a leitura (P2) pode forçar
 *   com `window.dispatchEvent(new CustomEvent("koru:cromo", { detail: { visivel } }))`.
 * Sem `modo`, decide pela rota. Item atual em sublinhado + chip, com
 * aria-current="page"; nada de itálico. A inclinação (skewX −8°) só existe
 * no hover de mouse. Sem ícone de busca: ela mora no menu e nos atalhos
 * "/" e Ctrl+K (montados aqui).
 */

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ListIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { MenuSheet } from "@/components/nav/menu-sheet"
import { useConta } from "@/components/nav/use-conta"
import { BuscaGlobal } from "@/components/busca/busca-sheet"

interface SiteHeaderProps {
  /** "padrao": 3 portas + conta. "compacto" (leituras): marca, menu e conta. */
  modo?: "padrao" | "compacto"
}

const PORTAS = [
  { href: "/livro/01", rotulo: "Livro", prefixo: "/livro" },
  { href: "/contos/amara", rotulo: "Contos", prefixo: "/contos" },
  { href: "/mundo", rotulo: "Mundo", prefixo: "/mundo" },
] as const

/** Rotas de leitura, que usam o cabeçalho compacto. */
function ehLeitura(pathname: string): boolean {
  return /^\/(livro|contos|biblia)\/[^/]+/.test(pathname)
}

/** Porta atual: Mundo também cobre personagens, bíblia, galeria e perguntas. */
function portaAtual(pathname: string, prefixo: string): boolean {
  if (prefixo === "/mundo") {
    return /^\/(mundo|personagens|biblia|galeria|perguntas-ao-mundo)(\/|$)/.test(pathname)
  }
  return pathname === prefixo || pathname.startsWith(`${prefixo}/`)
}

function useOcultarAoRolar(ativo: boolean) {
  const [oculto, setOculto] = React.useState(false)
  React.useEffect(() => {
    if (!ativo) return
    let ultimo = window.scrollY
    let quadro = 0
    function aoRolar() {
      if (quadro) return
      quadro = requestAnimationFrame(() => {
        quadro = 0
        const y = window.scrollY
        if (y < 80) setOculto(false)
        else if (y > ultimo + 6) setOculto(true)
        else if (y < ultimo - 6) setOculto(false)
        ultimo = y
      })
    }
    function aoCromo(e: Event) {
      const visivel = (e as CustomEvent<{ visivel?: boolean }>).detail?.visivel
      if (typeof visivel === "boolean") setOculto(!visivel)
    }
    window.addEventListener("scroll", aoRolar, { passive: true })
    window.addEventListener("koru:cromo", aoCromo)
    return () => {
      window.removeEventListener("scroll", aoRolar)
      window.removeEventListener("koru:cromo", aoCromo)
      if (quadro) cancelAnimationFrame(quadro)
    }
  }, [ativo])
  return { oculto: ativo && oculto, mostrar: () => setOculto(false) }
}

export function SiteHeader({ modo }: SiteHeaderProps) {
  const pathname = usePathname() ?? "/"
  const compacto = modo ? modo === "compacto" : ehLeitura(pathname)
  const conta = useConta()
  const { oculto, mostrar } = useOcultarAoRolar(compacto)

  return (
    <header
      data-slot="site-header"
      data-modo={compacto ? "compacto" : "padrao"}
      data-oculto={oculto || undefined}
      onFocusCapture={mostrar}
      className={cn(
        "sticky top-0 z-40 border-b border-ink bg-paper pt-[env(safe-area-inset-top)]",
        "transition-[transform,opacity] duration-300 ease-[ease]",
        "data-[oculto]:-translate-y-full",
        // reduced-motion: sem deslocamento; some e volta sem animação.
        "motion-reduce:transition-none motion-reduce:data-[oculto]:translate-y-0 motion-reduce:data-[oculto]:invisible"
      )}
    >
      <div
        className={cn(
          "site-container grid h-[calc(var(--header-h)-1px)] items-center gap-3",
          "grid-cols-[1fr_auto_1fr]"
        )}
      >
        {/* Esquerda: menu (celular, ou sempre no compacto) + porta atual no compacto */}
        <div className="col-start-1 row-start-1 flex items-center gap-3">
          <MenuSheet
            trigger={
              <button
                type="button"
                className={cn(
                  "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-sm border border-mist-200 bg-mist-100 px-2.5 text-ui hover:bg-mist-200",
                  !compacto && "md:hidden"
                )}
              >
                <ListIcon aria-hidden="true" className="size-5" />
                <span className={compacto ? "max-md:sr-only" : "sr-only"}>Menu</span>
              </button>
            }
          />
          {compacto && <PortaCompacta pathname={pathname} />}
        </div>

        {/* Marca: uma só (centro no celular e no compacto; esquerda no desktop padrão) */}
        <Marca
          atual={pathname === "/"}
          className={cn(
            "col-start-2 row-start-1 justify-self-center",
            !compacto && "md:col-start-1 md:justify-self-start"
          )}
        />

        {/* Centro: as 3 portas (desktop, modo padrão) */}
        {!compacto && (
          <nav aria-label="Principal" className="col-start-2 row-start-1 hidden justify-self-center md:block">
            <ul className="flex items-center gap-[23px]">
              {PORTAS.map((p) => {
                const ativo = portaAtual(pathname, p.prefixo)
                return (
                  <li key={p.href}>
                    <Link
                      href={p.href}
                      aria-current={ativo ? "page" : undefined}
                      className={cn(
                        "group relative isolate inline-flex min-h-11 items-center px-1 text-nav",
                        ativo &&
                          "underline decoration-1 underline-offset-[6px] before:absolute before:inset-x-[-10px] before:inset-y-[7px] before:-z-10 before:rounded-sm before:border before:border-mist-200 before:bg-tint"
                      )}
                    >
                      <span className="inline-block transition-transform duration-300 ease-[ease] group-hover:[transform:skewX(-8deg)]">
                        {p.rotulo}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        {/* Direita: 1 ação de conta */}
        <div className="col-start-3 row-start-1 flex justify-end">
          {conta ? (
            <Link
              href="/entrar"
              aria-current={pathname === "/entrar" ? "page" : undefined}
              className="inline-flex size-11 items-center justify-center rounded-full border border-ink bg-mist-100 font-sans text-ui font-bold hover:bg-mist-200"
            >
              <span aria-hidden="true">{conta.inicial}</span>
              <span className="sr-only">Sua conta</span>
            </Link>
          ) : (
            <Link
              href="/entrar"
              aria-current={pathname === "/entrar" ? "page" : undefined}
              className="inline-flex h-11 items-center rounded-full border border-ink bg-mist-100 px-4 text-ui font-medium text-ink transition-colors duration-150 hover:bg-mist-200"
            >
              Entrar
            </Link>
          )}
        </div>
      </div>
      <BuscaGlobal />
    </header>
  )
}

/** Porta atual nas leituras (compacto): Livro, Contos ou Mundo, com aria-current. */
function PortaCompacta({ pathname }: { pathname: string }) {
  const porta = PORTAS.find((p) => portaAtual(pathname, p.prefixo))
  if (!porta) return null
  return (
    <nav aria-label="Principal">
      <Link
        href={porta.href}
        aria-current="page"
        className="inline-flex min-h-11 items-center px-1 text-ui font-bold underline decoration-1 underline-offset-[6px]"
      >
        {porta.rotulo}
      </Link>
    </nav>
  )
}

function Marca({ className, atual }: { className?: string; atual?: boolean }) {
  return (
    <Link
      href="/"
      aria-current={atual ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center font-display text-[1.5rem] leading-none tracking-tight",
        atual && "font-bold",
        className
      )}
    >
      KORÚ
      <span className="sr-only"> · início</span>
    </Link>
  )
}
