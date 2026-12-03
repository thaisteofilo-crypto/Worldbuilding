"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Popover } from "radix-ui"

import { hrefNoMundo, type GlossaryEntry } from "@/lib/glossary"
import { useInertBackground } from "@/components/ui/use-inert-background"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { CharacterDot } from "@/components/koru/character-dot"

/*
 * Painel do glossário (LEI-08, A11Y-05). Abre sem sair da página:
 * - mobile (< 768px): sheet que sobe da base, no máximo 40% da altura;
 * - desktop: popover modal junto ao termo (05 §9.10: sage, raio 12px).
 * Os dois são diálogos (role=dialog, aria-modal, foco preso, Esc fecha e
 * devolve o foco ao termo, fundo inert). Conteúdo: nome, 1 frase e um
 * link com o rótulo do destino (LEI-08, HEU-05): "Ver a ficha" para
 * personagem, "Ver no glossário" para os outros termos.
 * Sem botão "Fechar" no sheet (UX-01): tocar fora ou Esc já fecha.
 * Movimento (MOV-02): o sheet sobe pela receita de F1 (globals.css,
 * data-koru-sheet); o popover nasce de 0.96 a partir do termo
 * (transform-origin do Radix), 200ms ease-out, e sai em 150ms.
 */

const DESKTOP = "(min-width: 768px)"

function assinar(aviso: () => void) {
  const mq = window.matchMedia(DESKTOP)
  mq.addEventListener("change", aviso)
  return () => mq.removeEventListener("change", aviso)
}

/** true a partir de 768px. No servidor e antes de hidratar, mobile. */
function useDesktop(): boolean {
  return React.useSyncExternalStore(
    assinar,
    () => window.matchMedia(DESKTOP).matches,
    () => false
  )
}

function VerDestino({ entrada }: { entrada: GlossaryEntry }) {
  const pathname = usePathname()
  const href = hrefNoMundo(entrada)
  // Ficha aberta de uma leitura ganha "Voltar ao texto" (MUN-01).
  const de = entrada.personagem && pathname ? `?de=${encodeURIComponent(pathname)}` : ""
  return (
    <Link
      href={`${href}${de}`}
      className="press inline-flex min-h-11 items-center self-start rounded-full text-ui font-medium underline underline-offset-4"
    >
      {entrada.personagem ? "Ver a ficha" : "Ver no glossário"}
    </Link>
  )
}

function Nome({ entrada }: { entrada: GlossaryEntry }) {
  return (
    <span className="inline-flex items-center gap-2">
      {entrada.personagem && <CharacterDot personagem={entrada.personagem} label={entrada.term} decorativa />}
      {entrada.term}
    </span>
  )
}

interface PainelProps {
  entrada: GlossaryEntry
  gatilho: React.ReactElement
  abertoInicial?: boolean
}

function PopoverGlossario({ entrada, gatilho, abertoInicial }: PainelProps) {
  const id = React.useId()
  const termo = React.useRef<HTMLButtonElement>(null)
  return (
    <Popover.Root modal defaultOpen={abertoInicial}>
      <Popover.Trigger asChild ref={termo}>
        {gatilho}
      </Popover.Trigger>
      <Popover.Portal>
        <ConteudoPopover id={id} entrada={entrada} termo={termo} />
      </Popover.Portal>
    </Popover.Root>
  )
}

function ConteudoPopover({
  id,
  entrada,
  termo,
}: {
  id: string
  entrada: GlossaryEntry
  termo: React.RefObject<HTMLButtonElement | null>
}) {
  const refConteudo = useInertBackground<HTMLDivElement>()
  return (
    <Popover.Content
      ref={refConteudo}
      // A11Y-12, HEU-13: Esc ou tocar fora devolve o foco ao termo. O Radix
      // tenta no mesmo quadro em que o fundo ainda está `inert` (o foco caía
      // no <body> no desktop); aqui ele volta no quadro seguinte.
      onCloseAutoFocus={(e) => {
        e.preventDefault()
        const alvo = termo.current
        requestAnimationFrame(() => alvo?.focus({ preventScroll: true }))
      }}
      side="top"
      align="center"
      sideOffset={8}
      collisionPadding={18}
      aria-modal="true"
      aria-labelledby={`${id}-nome`}
      aria-describedby={`${id}-frase`}
      data-koru-dialog=""
      className="z-50 flex origin-(--radix-popover-content-transform-origin) w-[min(400px,calc(100vw-36px))] flex-col gap-2 rounded-md border border-mist-200 bg-mist-100 px-5 pb-2 pt-4 text-ink shadow-float"
    >
      <h2 id={`${id}-nome`} className="font-serif text-obra font-medium">
        <Nome entrada={entrada} />
      </h2>
      <p id={`${id}-frase`} className="font-serif text-read">
        {entrada.definition}
      </p>
      <VerDestino entrada={entrada} />
    </Popover.Content>
  )
}

function SheetGlossario({ entrada, gatilho, abertoInicial }: PainelProps) {
  return (
    <Sheet defaultOpen={abertoInicial}>
      <SheetTrigger asChild>{gatilho}</SheetTrigger>
      <SheetContent side="bottom" aria-modal="true" showCloseButton={false} className="max-h-[40dvh] gap-2" data-glossario="">
        <SheetHeader className="pr-[18px]">
          <SheetTitle className="font-serif text-obra font-medium normal-case tracking-normal">
            <Nome entrada={entrada} />
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-1 px-[18px]">
          <SheetDescription className="font-serif text-read">{entrada.definition}</SheetDescription>
          <VerDestino entrada={entrada} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

interface GlossarioPainelProps {
  entrada: GlossaryEntry
  /** O termo no texto (um <button>); recebe aria-expanded e aria-controls. */
  gatilho: React.ReactElement
  /** Abre já montado (PERF-03: o painel é baixado no primeiro toque, ver glossario-termo). */
  abertoInicial?: boolean
}

export function GlossarioPainel({ entrada, gatilho, abertoInicial }: GlossarioPainelProps) {
  const desktop = useDesktop()
  return desktop ? (
    <PopoverGlossario entrada={entrada} gatilho={gatilho} abertoInicial={abertoInicial} />
  ) : (
    <SheetGlossario entrada={entrada} gatilho={gatilho} abertoInicial={abertoInicial} />
  )
}

