"use client"

/*
 * Cabeçalho do leitor (P4, NAV-01). Assinatura: `SiteHeader({ modo, portas })` (portas opcional).
 *
 * Um cabeçalho só, igual na home e na leitura (NAV-01, MUN-06, tarefa 12):
 * - desktop (Figma 21:153, Nav 21:52): marca "Korú" à esquerda, Bíblia ·
 *   Contos · Livro · Perguntas ao lado (R6: ordem de lançamento; Contos e
 *   Livro só quando há algo no ar, FLX-01, ver portas.ts) e a conta à direita. Nada mais:
 *   a busca abre por "/" ou Ctrl+K (⌘K) e mora no topo de /mundo e do menu
 *   (NAV-01, MUN-06, rodada 3: o botão "Buscar" saiu do cabeçalho);
 * - celular: menu (sheet com a busca no topo), marca no centro, conta.
 * Fio de 1px ink embaixo. Item atual em chip mist-100 com fio ink e rótulo
 * em negrito (700, NAV-01/IDV-07), aria-current="page"; nada de itálico. A
 * inclinação (skewX −8°) só existe no hover de mouse.
 *
 * Conta (IDV-04, UX-01, UI-02): "Entrar" é a variante secundária do Button
 * (fio ink), nunca preta: a única pílula preta da tela é a ação principal
 * da página. Em /entrar ele some (o submit do formulário já diz "Entrar").
 * Abaixo de 640px vira o círculo de conta (ícone), que não estoura a largura.
 *
 * `modo="compacto"` (sem `modo`, decide pela rota), LEI-05/PAR-02/PAR-04: no
 * desktop o cabeçalho fica com 3 controles, como no celular: menu (portas e
 * busca no sheet), marca e conta. Vale para as leituras (livro, contos,
 * bíblia), para /mundo (também página de leitura, TIP-05) e para a home,
 * cuja primeira dobra já é o caminho Bíblia → Contos → Livro (as portas no
 * topo repetiriam as ações dos cards). Ctrl+K continua abrindo a busca.
 * Nas páginas longas de leitura (livro, contos, bíblia, mundo) ele ainda
 * some ao rolar para baixo e volta ao rolar para cima, em 200ms na curva de gaveta, a mesma definição do cromo da
 * leitura (components/leitura/leitura.module.css, 09-movimento §4.11). Sob reduced-motion some sem deslocar. Quem
 * controla a leitura (P2) pode forçar com
 * `window.dispatchEvent(new CustomEvent("koru:cromo", { detail: { visivel } }))`.
 */

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ListIcon, UserIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ItemMenu } from "@/components/nav/item-menu"
import { Marca } from "@/components/nav/marca"
import { MenuTardio } from "@/components/nav/menu-tardio"
import { useConta } from "@/components/nav/use-conta"
import { BuscaGlobal } from "@/components/busca/busca-sheet"
import { PORTAS_PADRAO, PORTA_PERGUNTAS, portaAtiva, portasDeLeitura, type PortasEditoriais } from "@/components/nav/portas"

interface SiteHeaderProps {
  /** "compacto": menu, marca e conta também no desktop. Sem `modo`, decide pela rota. */
  modo?: "padrao" | "compacto"
  /** Portas no ar (FLX-01), lidas do catálogo no servidor; sem elas, o catálogo estático. */
  portas?: PortasEditoriais
}

/** Páginas longas de leitura: cabeçalho compacto que some ao rolar. */
function ehLeitura(pathname: string): boolean {
  return /^\/(livro|contos|biblia)\/[^/]+/.test(pathname) || /^\/mundo(\/|$)/.test(pathname)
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

export function SiteHeader({ modo, portas = PORTAS_PADRAO }: SiteHeaderProps) {
  const pathname = usePathname() ?? "/"
  const leitura = ehLeitura(pathname)
  const compacto = modo ? modo === "compacto" : leitura || pathname === "/"
  const conta = useConta()
  const { oculto, mostrar } = useOcultarAoRolar(compacto && (leitura || modo === "compacto") && pathname !== "/")
  const itens = [...portasDeLeitura(portas), PORTA_PERGUNTAS]

  return (
    <header
      data-slot="site-header"
      data-modo={compacto ? "compacto" : "padrao"}
      data-oculto={oculto || undefined}
      onFocusCapture={mostrar}
      className={cn(
        "sticky top-0 z-40 border-b border-ink bg-paper",
        "pt-[env(safe-area-inset-top)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]",
        // Uma definição só com o cromo da leitura (leitura.module.css): 200ms na curva de gaveta.
        "transition-[translate] duration-200 ease-drawer",
        "data-[oculto]:-translate-y-full",
        // reduced-motion: sem deslocamento; some e volta sem animação.
        "motion-reduce:data-[oculto]:invisible motion-reduce:data-[oculto]:translate-y-0"
      )}
    >
      <div
        className={cn(
          "site-container grid h-[calc(var(--header-h)-1px)] grid-cols-[1fr_auto_1fr] items-center gap-3",
          !compacto && "md:flex md:gap-8"
        )}
      >
        {/* Esquerda (celular; no modo compacto, também no desktop): menu */}
        <div className={cn("col-start-1 row-start-1 flex items-center", !compacto && "md:hidden")}>
          <MenuTardio
            portas={portas}
            trigger={
              <Button variant="secundaria" size="icone" title="Menu">
                <ListIcon aria-hidden="true" className="size-5" />
                <span className="sr-only">Menu</span>
              </Button>
            }
          />
        </div>

        {/* Marca: uma só (centro no celular; esquerda no desktop) */}
        <Marca
          atual={pathname === "/"}
          className={cn(
            "col-start-2 row-start-1 justify-self-center",
            !compacto && "md:col-auto md:justify-self-start"
          )}
        />

        {/* Centro: as portas no ar (desktop, fora do modo compacto) */}
        <nav aria-label="Principal" className={cn("hidden", !compacto && "md:block")}>
          <ul className="flex items-center gap-[23px]">
            {itens.map((p) => (
              <li key={p.href}>
                <ItemMenu href={p.href} ativo={portaAtiva(pathname, p.prefixos)}>
                  {p.rotulo}
                </ItemMenu>
              </li>
            ))}
          </ul>
        </nav>

        {/* Direita: 1 ação de conta (a busca fica nos atalhos "/" e Ctrl+K) */}
        <div className={cn("col-start-3 row-start-1 flex items-center justify-end gap-4", !compacto && "md:ml-auto")}>
          {conta ? (
            <Button asChild variant="secundaria" size="icone" className="font-bold">
              <Link href="/entrar" aria-current={pathname === "/entrar" ? "page" : undefined}>
                <span aria-hidden="true">{conta.inicial}</span>
                <span className="sr-only">Sua conta</span>
              </Link>
            </Button>
          ) : pathname === "/entrar" ? null : (
            // UI-02: a secundária do sistema. MOB-01: abaixo de 640px vira o círculo de conta (ícone).
            <Button asChild variant="secundaria" size="compacto" className="max-sm:size-11 max-sm:px-0">
              <Link href="/entrar">
                <UserIcon aria-hidden="true" className="size-5 sm:hidden" />
                <span className="max-sm:sr-only">Entrar</span>
              </Link>
            </Button>
          )}
        </div>
      </div>
      <BuscaGlobal />
    </header>
  )
}
