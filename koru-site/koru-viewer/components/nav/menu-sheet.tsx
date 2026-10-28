"use client"

/*
 * Menu do leitor (P4, NAV-01). Assinatura congelada: `MenuSheet({ trigger })`.
 *
 * Sheet #1C1C1C que sobe da base com raio de 24px (05 §9.1, nav-mobile-open):
 * busca no topo, 3 grupos e 7 itens (Ler · Mundo · Conta), links grandes
 * centralizados, item atual em negrito entre duas bolinhas brancas e com
 * aria-current="page". Ao tocar no campo, o sheet vira a tela de busca
 * inteira (sem os grupos) para o teclado não cobrir nada; esvaziar o campo
 * devolve o menu. A partir de 768px o sheet vira um painel à direita.
 */

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { BuscaCampo } from "@/components/busca/busca-campo"
import { useConta } from "@/components/nav/use-conta"

interface MenuSheetProps {
  /** Botão que abre o menu (recebe aria-expanded/aria-controls do Radix). */
  trigger: React.ReactElement
  /** Abre já montado (PERF-03: o menu é baixado no primeiro toque, ver menu-tardio). */
  abertoInicial?: boolean
}

interface ItemMenu {
  href: string
  rotulo: string
  /** Rotas em que o item conta como atual. */
  prefixos: readonly string[]
}

const GRUPOS_MENU: readonly { titulo: string; itens: readonly ItemMenu[] }[] = [
  {
    titulo: "Ler",
    itens: [
      { href: "/livro/01", rotulo: "Livro", prefixos: ["/livro"] },
      { href: "/contos/amara", rotulo: "Contos", prefixos: ["/contos"] },
    ],
  },
  {
    titulo: "Mundo",
    itens: [
      { href: "/mundo#personagens", rotulo: "Personagens", prefixos: ["/mundo", "/personagens"] },
      { href: "/biblia/manifesto", rotulo: "Bíblia", prefixos: ["/biblia"] },
      { href: "/galeria", rotulo: "Galeria", prefixos: ["/galeria"] },
      { href: "/perguntas-ao-mundo", rotulo: "Perguntar", prefixos: ["/perguntas-ao-mundo"] },
    ],
  },
  {
    titulo: "Conta",
    itens: [{ href: "/entrar", rotulo: "Entrar", prefixos: ["/entrar"] }],
  },
]

function itemAtual(pathname: string, prefixos: readonly string[]): boolean {
  return prefixos.some((p) => pathname === p || pathname.startsWith(`${p}/`))
}

export function MenuSheet({ trigger, abertoInicial = false }: MenuSheetProps) {
  const [aberto, setAberto] = React.useState(abertoInicial)
  const [buscando, setBuscando] = React.useState(false)
  const pathname = usePathname() ?? "/"
  const conta = useConta()
  const navRef = React.useRef<HTMLElement>(null)

  function mudar(v: boolean) {
    setAberto(v)
    if (!v) setBuscando(false)
  }

  return (
    <Sheet open={aberto} onOpenChange={mudar}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent
        side="bottom"
        superficie="escura"
        rotuloFechar="Fechar menu"
        aria-describedby={undefined}
        aria-modal="true"
        data-buscando={buscando || undefined}
        // Foco inicial no item atual (ou no primeiro), não no campo: abrir o
        // menu não deve levantar o teclado do celular.
        onOpenAutoFocus={(e) => {
          e.preventDefault()
          const alvo =
            navRef.current?.querySelector<HTMLElement>("[aria-current='page']") ??
            navRef.current?.querySelector<HTMLElement>("a")
          alvo?.focus({ preventScroll: true })
        }}
        className={cn(
          "max-h-none gap-0",
          buscando
            ? "top-0 rounded-none pt-[env(safe-area-inset-top)]"
            : "top-[min(134px,16svh)]",
          // ≥ 768: painel à direita, abaixo do cabeçalho
          "md:inset-x-auto md:bottom-5 md:right-5 md:top-[calc(var(--header-h)+12px)] md:w-[26rem] md:rounded-lg"
        )}
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>

        <div
          className="px-[18px] pt-8 [&_label]:pr-12"
          onFocusCapture={(e) => {
            if (e.target instanceof HTMLInputElement) setBuscando(true)
          }}
          onBlurCapture={(e) => {
            const campo = e.target
            const destino = e.relatedTarget as Node | null
            if (campo instanceof HTMLInputElement && !campo.value.trim() && !e.currentTarget.contains(destino)) {
              setBuscando(false)
            }
          }}
        >
          <BuscaCampo aoEscolher={() => mudar(false)} />
        </div>

        {!buscando && (
          <nav ref={navRef} aria-label="Menu" className="flex flex-1 flex-col justify-center gap-8 px-[18px] pb-6 pt-10 text-center">
            {GRUPOS_MENU.map((grupo) => (
              <div key={grupo.titulo} role="group" aria-label={grupo.titulo}>
                <ul className="flex flex-col items-stretch text-paper">
                  {grupo.itens.map((item) => {
                    const ativo = itemAtual(pathname, item.prefixos)
                    const rotulo = item.href === "/entrar" && conta ? "Sua conta" : item.rotulo
                    return (
                      <li key={item.href} className="relative flex justify-center">
                        {ativo && (
                          <span aria-hidden="true" className="absolute left-3 top-1/2 size-3 -translate-y-1/2 rounded-full bg-paper" />
                        )}
                        <Link
                          href={item.href}
                          aria-current={ativo ? "page" : undefined}
                          onClick={() => mudar(false)}
                          className={cn(
                            "inline-flex min-h-11 items-center px-3 text-nav-sheet",
                            ativo && "font-bold"
                          )}
                        >
                          {rotulo}
                        </Link>
                        {ativo && (
                          <span aria-hidden="true" className="absolute right-3 top-1/2 size-3 -translate-y-1/2 rounded-full bg-paper" />
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </nav>
        )}
      </SheetContent>
    </Sheet>
  )
}
