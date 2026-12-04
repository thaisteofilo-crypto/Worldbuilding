import Link from "next/link"

import { cn } from "@/lib/utils"

export interface Aba {
  href: string
  titulo: string
  /** Rótulo curto para o celular (abaixo de sm), quando o título não cabe. */
  curto?: string
  /** Contador ao lado do rótulo (ex.: perguntas esperando aprovação). */
  contador?: number
  /** Rotas que também marcam esta aba como atual (sub-telas). */
  inclui?: string[]
}

/*
 * Abas de navegação entre telas irmãs (ADM-12, HIE-02): links simples (sem
 * JS), a aba atual leva aria-current="page". Sem margem negativa (ADM-11).
 * `encaixar`: no celular as abas dividem a largura por igual e nenhuma fica
 * cortada (sem rolagem lateral); a partir de sm voltam ao tamanho do texto.
 */
export function Abas({
  itens,
  atual,
  rotulo,
  encaixar = false,
}: {
  itens: Aba[]
  atual: string
  rotulo: string
  encaixar?: boolean
}) {
  return (
    <nav aria-label={rotulo} className={cn(!encaixar && "overflow-x-auto")}>
      <ul className={cn("flex gap-1 border-b border-ink pb-2", encaixar ? "gap-0.5 sm:gap-1" : "min-w-max")}>
        {itens.map((i) => {
          const ativa = i.href === atual || Boolean(i.inclui?.some((p) => atual.startsWith(p)))
          return (
            <li key={i.href} className={cn(encaixar && "min-w-0 flex-auto sm:flex-none")}>
              <Link
                href={i.href}
                aria-current={ativa ? "page" : undefined}
                className={cn(
                  "press centro-otico inline-flex min-h-12 items-center gap-2 rounded-full text-ui",
                  encaixar ? "w-full justify-center px-2 sm:w-auto sm:px-4" : "px-4",
                  ativa ? "bg-mist-200 font-bold" : "hover:bg-mist-50"
                )}
              >
                {i.curto ? (
                  <>
                    <span className="sm:hidden">{i.curto}</span>
                    <span className="hidden sm:inline">{i.titulo}</span>
                  </>
                ) : (
                  <span>{i.titulo}</span>
                )}
                {i.contador ? (
                  <span className="centro-otico inline-flex min-w-6 items-center justify-center rounded-full border border-ink bg-paper px-1.5 text-ui font-bold">
                    <span>{i.contador}</span>
                    <span className="sr-only"> esperando</span>
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/*
 * As 4 abas de Site (R6: HIE-03, ADM-12, PAR-04): o mesmo rótulo em qualquer
 * largura (curto e escaneável). Imagens marca também "ver no site"; Contas
 * (quem criou conta) ganha aba própria, então sempre há uma aba atual.
 */
export function abasSite(perguntasEsperando: number): Aba[] {
  return [
    { href: "/admin/arquivo/imagens", titulo: "Imagens", inclui: ["/admin/arquivo/ao-vivo", "/admin/arquivo/imagens"] },
    { href: "/admin/arquivo/configuracoes", titulo: "Textos" },
    { href: "/admin/arquivo/conversas", titulo: "Perguntas", contador: perguntasEsperando },
    { href: "/admin/arquivo/cadastros", titulo: "Contas" },
  ]
}
