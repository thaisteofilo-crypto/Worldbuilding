"use client"

/*
 * Cabeçalho do leitor (P4, NAV-01). Assinatura congelada: `SiteHeader({ modo })`.
 *
 * - "padrao" (Figma 21:153, Nav 21:52): marca "Korú" (Bricolage 800, caixa
 *   normal) à esquerda, Bíblia · Contos · Livro logo ao lado da marca (Figma 55:150); "Buscar"
 *   e o botão preto "Entrar" à direita; fio de 1px ink embaixo. No celular
 *   as portas e a busca vão para o menu (sheet) e a marca fica no centro.
 * - "compacto" (leituras: livro, contos, bíblia): marca, menu e conta. Some
 *   ao rolar para baixo e volta ao rolar para cima (≤ 300ms; sob
 *   reduced-motion, sem animação). Quem controla a leitura (P2) pode forçar
 *   com `window.dispatchEvent(new CustomEvent("koru:cromo", { detail: { visivel } }))`.
 * Sem `modo`, decide pela rota. Item atual em chip mist-100 com fio ink
 * (Medium), com aria-current="page"; nada de itálico. A inclinação (skewX
 * −8°) só existe no hover de mouse. "Buscar" abre a mesma busca dos atalhos
 * "/" e Ctrl+K (montados aqui).
 */

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ListIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { ItemMenu } from "@/components/nav/item-menu"
import { MenuTardio } from "@/components/nav/menu-tardio"
import { useConta } from "@/components/nav/use-conta"
import { BuscaGlobal, abrirBusca } from "@/components/busca/busca-sheet"

interface SiteHeaderProps {
  /** "padrao": 3 portas + conta. "compacto" (leituras): marca, menu e conta. */
  modo?: "padrao" | "compacto"
}

const PORTAS = [
  { href: "/mundo", rotulo: "Bíblia", prefixo: "/mundo" },
  { href: "/contos/amara", rotulo: "Contos", prefixo: "/contos" },
  { href: "/livro/01", rotulo: "Livro", prefixo: "/livro" },
] as const

/** Rotas de leitura, que usam o cabeçalho compacto. */
function ehLeitura(pathname: string): boolean {
  return /^\/(livro|contos|biblia)\/[^/]+/.test(pathname)
}

/** Porta atual: Bíblia (entrada em /mundo) também cobre personagens e as partes da bíblia. */
function portaAtual(pathname: string, prefixo: string): boolean {
  if (prefixo === "/mundo") {
    return /^\/(mundo|personagens|biblia|perguntas-ao-mundo)(\/|$)/.test(pathname)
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
          "grid-cols-[1fr_auto_1fr]",
          !compacto && "md:flex md:gap-8"
        )}
      >
        {/* Esquerda: menu (celular, ou sempre no compacto) + porta atual no compacto */}
        <div className={cn("col-start-1 row-start-1 flex items-center gap-3", !compacto && "md:hidden")}>
          <MenuTardio
            trigger={
              <button
                type="button"
                className={cn(
                  "inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-sm border border-ink bg-mist-100 px-2.5 text-ui hover:bg-mist-200",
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
            !compacto && "md:col-auto md:justify-self-start"
          )}
        />

        {/* Centro: as 3 portas (desktop, modo padrão) */}
        {!compacto && (
          <nav aria-label="Principal" className="hidden md:block">
            <ul className="flex items-center gap-[23px]">
              {PORTAS.map((p) => {
                const ativo = portaAtual(pathname, p.prefixo)
                return (
                  <li key={p.href}>
                    <ItemMenu href={p.href} ativo={ativo}>
                      {p.rotulo}
                    </ItemMenu>
                  </li>
                )
              })}
            </ul>
          </nav>
        )}

        {/* Direita: Buscar (desktop) + 1 ação de conta */}
        <div className="col-start-3 row-start-1 flex items-center justify-end gap-4 md:ml-auto">
          {!compacto && (
            <button
              type="button"
              onClick={abrirBusca}
              className="hidden min-h-11 items-center px-1 text-nav md:inline-flex"
            >
              Buscar
            </button>
          )}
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
              className="group inline-flex min-h-11 items-center"
            >
              {/* Figma: bloco ink 32px, raio 6; o alvo de toque (44px) é o link inteiro. */}
              <span className="inline-flex h-8 items-center rounded-sm bg-ink px-[19px] text-ui font-medium text-paper transition-transform duration-150 ease-[ease] group-hover:-translate-y-0.5">
                Entrar
              </span>
            </Link>
          )}
        </div>
      </div>
      <BuscaGlobal />
    </header>
  )
}

/** Porta atual nas leituras (compacto): Bíblia, Contos ou Livro, com aria-current. */
function PortaCompacta({ pathname }: { pathname: string }) {
  const porta = PORTAS.find((p) => portaAtual(pathname, p.prefixo))
  if (!porta) return null
  return (
    // LEI-05: na leitura a porta atual é só sinal de onde se está (texto, sem
    // foco); os controles do cabeçalho ficam em marca, menu e conta.
    <span
      aria-current="page"
      className="inline-flex min-h-11 items-center px-1 text-ui font-bold underline decoration-1 underline-offset-[6px]"
    >
      {porta.rotulo}
    </span>
  )
}

function Marca({ className, atual }: { className?: string; atual?: boolean }) {
  return (
    <Link
      href="/"
      aria-current={atual ? "page" : undefined}
      className={cn(
        "inline-flex min-h-11 items-center font-display text-marca font-extrabold",
        className
      )}
    >
      Korú
      <span className="sr-only"> · início</span>
    </Link>
  )
}
