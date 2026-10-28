"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Popover } from "radix-ui"

import { cn } from "@/lib/utils"
import { hrefNoMundo, type GlossaryEntry } from "@/lib/glossary"
import { useInertBackground } from "@/components/ui/use-inert-background"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { CharacterDot } from "@/components/koru/character-dot"

/*
 * Painel do glossário (LEI-08, A11Y-05). Abre sem sair da página:
 * - mobile (< 768px): sheet que sobe da base, no máximo 40% da altura;
 * - desktop: popover modal junto ao termo (05 §9.10: sage, raio 12px).
 * Os dois são diálogos (role=dialog, aria-modal, foco preso, Esc fecha e
 * devolve o foco ao termo, fundo inert). Conteúdo: nome, 1 frase e
 * "Ver no Mundo".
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

function VerNoMundo({ entrada }: { entrada: GlossaryEntry }) {
  const pathname = usePathname()
  const href = hrefNoMundo(entrada)
  // Ficha aberta de uma leitura ganha "Voltar ao texto" (MUN-01).
  const de = entrada.personagem && pathname ? `?de=${encodeURIComponent(pathname)}` : ""
  return (
    <Link
      href={`${href}${de}`}
      className="inline-flex min-h-11 items-center self-start text-ui font-medium underline underline-offset-4"
    >
      Ver no Mundo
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

function PopoverGlossario({ entrada, gatilho }: { entrada: GlossaryEntry; gatilho: React.ReactElement }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const id = React.useId()
  return (
    <Popover.Root modal>
      <Popover.Trigger asChild>{gatilho}</Popover.Trigger>
      <Popover.Portal>
        <ConteudoPopover refConteudo={ref} id={id} entrada={entrada} />
      </Popover.Portal>
    </Popover.Root>
  )
}

function ConteudoPopover({
  refConteudo,
  id,
  entrada,
}: {
  refConteudo: React.RefObject<HTMLDivElement | null>
  id: string
  entrada: GlossaryEntry
}) {
  useInertBackground(refConteudo)
  return (
    <Popover.Content
      ref={refConteudo}
      side="top"
      align="center"
      sideOffset={8}
      collisionPadding={18}
      aria-modal="true"
      aria-labelledby={`${id}-nome`}
      aria-describedby={`${id}-frase`}
      data-koru-dialog=""
      className="z-50 flex w-[min(400px,calc(100vw-36px))] flex-col gap-2 rounded-md border border-mist-200 bg-mist-100 px-5 pb-2 pt-4 text-ink shadow-float"
    >
      <h2 id={`${id}-nome`} className="font-serif text-obra font-medium">
        <Nome entrada={entrada} />
      </h2>
      <p id={`${id}-frase`} className="font-serif text-read">
        {entrada.definition}
      </p>
      <VerNoMundo entrada={entrada} />
    </Popover.Content>
  )
}

function SheetGlossario({ entrada, gatilho }: { entrada: GlossaryEntry; gatilho: React.ReactElement }) {
  return (
    <Sheet>
      <SheetTrigger asChild>{gatilho}</SheetTrigger>
      <SheetContent side="bottom" aria-modal="true" className="max-h-[40dvh] gap-2" data-glossario="">
        <SheetHeader>
          <SheetTitle className="font-serif text-obra font-medium normal-case tracking-normal">
            <Nome entrada={entrada} />
          </SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-1 px-[18px]">
          <SheetDescription className="font-serif text-read">{entrada.definition}</SheetDescription>
          <VerNoMundo entrada={entrada} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

interface GlossarioPainelProps {
  entrada: GlossaryEntry
  /** O termo no texto (um <button>); recebe aria-expanded e aria-controls. */
  gatilho: React.ReactElement
}

export function GlossarioPainel({ entrada, gatilho }: GlossarioPainelProps) {
  const desktop = useDesktop()
  return desktop ? (
    <PopoverGlossario entrada={entrada} gatilho={gatilho} />
  ) : (
    <SheetGlossario entrada={entrada} gatilho={gatilho} />
  )
}

/**
 * Classe do termo marcado: só o sublinhado tracejado preto, sem mudar a cor.
 * Alvo de toque ≥ 44px (IDV-04): um ::after transparente de 44px de altura,
 * centrado no termo, amplia a área de toque sem mexer na altura da linha
 * (padding num <button> mexeria: o botão é atômico na linha).
 */
export const CLASSE_TERMO = cn(
  "relative inline cursor-help appearance-none border-0 bg-transparent p-0 text-left",
  "after:absolute after:inset-x-0 after:top-1/2 after:h-11 after:-translate-y-1/2 after:content-['']",
  " font-[inherit] text-[length:inherit] leading-[inherit] tracking-[inherit] text-ink",
  "underline decoration-ink decoration-dashed decoration-1 underline-offset-[5px]",
  "hover:bg-mist-50 aria-expanded:bg-mist-100"
)
