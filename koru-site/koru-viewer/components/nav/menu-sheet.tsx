"use client"

/*
 * Menu do leitor (P4, NAV-01). Assinatura congelada: `MenuSheet({ trigger })`.
 *
 * Sheet #1C1C1C que sobe da base com raio de 24px (05 §9.1, nav-mobile-open):
 * busca "Buscar no Korú" no topo, 3 grupos com rótulo visível (Ler: Bíblia ·
 * Contos · Livro, na ordem de lançamento e só o que está no ar, FLX-01; Explorar: Personagens · Perguntas
 * ao mundo; Conta), 6 itens no total (PAR-06), links grandes
 * alinhados à esquerda, item atual em negrito com uma bolinha branca e com
 * aria-current="page". Ao digitar no campo (não só ao focá-lo, A11Y-04), o
 * sheet vira a tela de busca inteira (sem os grupos) para o teclado não
 * cobrir nada; esvaziar o campo devolve o menu. Assim, quem passa pelo
 * campo com Tab continua chegando aos links do menu. A partir de 768px o sheet vira um painel à direita.
 * Safe-area nos quatro lados (MOB-02); altura em svh (MOB-01). Entrada e
 * saída pela receita de sheet do globals.css (F1, 09-movimento §4.2).
 */

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { BuscaCampo } from "@/components/busca/busca-campo"
import { useConta } from "@/components/nav/use-conta"
import { PORTAS_PADRAO, PORTA_PERGUNTAS, portaAtiva, portasDeLeitura, type Porta, type PortasEditoriais } from "@/components/nav/portas"

interface MenuSheetProps {
  /** Botão que abre o menu (recebe aria-expanded/aria-controls do Radix). */
  trigger: React.ReactElement
  /** Abre já montado (PERF-03: o menu é baixado no primeiro toque, ver menu-tardio). */
  abertoInicial?: boolean
  /** Portas no ar (FLX-01); sem elas, o catálogo estático. */
  portas?: PortasEditoriais
}

/* FLX-01: o grupo "Ler" vem das portas no ar (portas.ts), na ordem de lançamento;
 * Contos leva ao passo "Contos" da home (o índice do caminho), Livro ao 1º
 * capítulo no ar. Sem nada publicado, o item não aparece. */
function gruposDoMenu(portas: PortasEditoriais): readonly { titulo: string; itens: readonly Porta[] }[] {
  return [
    { titulo: "Ler", itens: portasDeLeitura(portas) },
    {
      titulo: "Explorar",
      itens: [
        { href: "/mundo#personagens", rotulo: "Personagens", prefixos: ["/personagens"] },
        { ...PORTA_PERGUNTAS, rotulo: "Perguntas ao mundo" },
      ],
    },
    { titulo: "Conta", itens: [{ href: "/entrar", rotulo: "Entrar", prefixos: ["/entrar"] }] },
  ]
}

/* No menu, "Bíblia" não acende em /personagens: lá o atual é "Personagens". */
function itemAtual(pathname: string, item: Porta): boolean {
  const prefixos = item.href === "/mundo" ? item.prefixos.filter((p) => p !== "/personagens") : item.prefixos
  return portaAtiva(pathname, prefixos)
}

export function MenuSheet({ trigger, abertoInicial = false, portas = PORTAS_PADRAO }: MenuSheetProps) {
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
            ? // Busca em tela cheia (faixa de largura total: cantos retos, FORM-02).
              "top-0 rounded-t-none pt-[env(safe-area-inset-top)]"
            : "top-[min(134px,16svh)]",
          "pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]",
          // ≥ 768: painel à direita, abaixo do cabeçalho
          "md:inset-x-auto md:bottom-5 md:right-5 md:top-[calc(var(--header-h)+12px)] md:w-[26rem] md:rounded-lg"
        )}
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>

        <div
          className="px-[18px] pt-8 [&_label]:pr-12"
          // MUN-06: na fase de bolha (não captura). Um setState na captura
          // re-renderiza entre as duas fases e o React devolve ao campo
          // controlado o valor antigo antes do onChange: a 1ª tecla sumia.
          onInput={(e) => {
            if (e.target instanceof HTMLInputElement) setBuscando(e.target.value.trim() !== "")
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
          <nav ref={navRef} aria-label="Menu" className="flex flex-1 flex-col justify-center gap-6 px-[18px] pb-6 pt-8">
            {gruposDoMenu(portas).map((grupo) => (
              <div key={grupo.titulo} role="group" aria-labelledby={`menu-grupo-${grupo.titulo}`}>
                {/* HIE-02: cada grupo com rótulo visível; vão interno (0) ≤ metade do vão entre grupos (24px). */}
                <p id={`menu-grupo-${grupo.titulo}`} className="mb-1 pl-8 text-leitura-rotulo font-bold uppercase text-paper">
                  {grupo.titulo}
                </p>
                <ul className="flex flex-col items-stretch text-paper">
                  {grupo.itens.map((item) => {
                    const ativo = itemAtual(pathname, item)
                    const rotulo = item.href === "/entrar" && conta ? "Sua conta" : item.rotulo
                    return (
                      <li key={item.href} className="relative flex justify-start">
                        {ativo && (
                          <span aria-hidden="true" className="absolute left-3 top-1/2 size-2.5 -translate-y-1/2 rounded-full bg-paper" />
                        )}
                        <Link
                          href={item.href}
                          aria-current={ativo ? "page" : undefined}
                          onClick={() => mudar(false)}
                          className={cn(
                            "press centro-otico inline-flex min-h-11 items-center rounded-full pl-8 pr-3 text-nav-sheet",
                            ativo && "font-bold"
                          )}
                        >
                          <span>{rotulo}</span>
                        </Link>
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
