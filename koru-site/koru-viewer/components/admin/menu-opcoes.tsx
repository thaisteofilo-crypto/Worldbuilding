"use client"

import * as React from "react"
import { DropdownMenu } from "radix-ui"
import { DotsThreeIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

/*
 * Menu "Opções" do admin (UX-01, HEU-03, MOV-02): 1 círculo por linha no
 * lugar de botões repetidos. Abre a partir do gatilho (transform-origin do
 * Radix), entra em 200ms ease-out e sai em 150ms (data-koru-menu, globals.css). Ação destrutiva fica só
 * aqui dentro e sempre volta com "Desfazer" no aviso.
 */

export function MenuOpcoes({
  rotulo,
  children,
  gatilho,
  alinhar = "end",
  className,
  aoFechar,
}: {
  /** Nome acessível do gatilho, ex.: "Opções: Manhãs". */
  rotulo: string
  children: React.ReactNode
  /** Gatilho próprio (pílula com texto). Sem ele, círculo com reticências. */
  gatilho?: React.ReactNode
  alinhar?: "start" | "end"
  className?: string
  /** Impede que o foco volte ao gatilho (o editor guarda a seleção). */
  aoFechar?: (e: Event) => void
}) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger asChild>
        {gatilho ?? (
          <Button
            type="button"
            variant="segmentado"
            size="icone"
            aria-label={rotulo}
            title={rotulo}
            className={cn("border-transparent bg-transparent hover:bg-mist-100", className)}
          >
            <DotsThreeIcon size={22} weight="bold" aria-hidden="true" className="size-[22px]" />
          </Button>
        )}
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align={alinhar}
          sideOffset={6}
          collisionPadding={12}
          onCloseAutoFocus={aoFechar}
          data-koru-menu=""
          className={cn(
            "z-[60] max-h-[var(--radix-dropdown-menu-content-available-height)] min-w-56 max-w-[calc(100vw-24px)] overflow-y-auto rounded-lg border border-ink bg-paper p-1.5 text-ink shadow-float"
          )}
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}

/*
 * A11Y-02: o item em destaque (teclado ou mouse) ganha, além do fundo mist,
 * um fio de tinta de 2px por dentro (21:1 sobre o papel, ≥3:1 exigido). Só o
 * fundo mist-100 dava 1,07:1 e o foco sumia. IDV-01: o fio é o mesmo contorno
 * de foco do sistema (outline 2px ink, por dentro), não uma sombra avulsa.
 * IDV-03: o item desabilitado não depende só da opacidade; o texto vem
 * riscado e em ink-soft (dois sinais além da cor).
 */
const ITEM =
  "flex min-h-11 w-full cursor-pointer select-none items-center gap-2.5 rounded-full px-3.5 text-left text-ui outline-none transition-[background-color,outline-color] duration-150 ease-suave data-[highlighted]:bg-mist-100 data-[highlighted]:outline-2 data-[highlighted]:outline-solid data-[highlighted]:-outline-offset-2 data-[highlighted]:outline-ink data-[disabled]:cursor-not-allowed data-[disabled]:text-ink-soft data-[disabled]:line-through [&_svg]:shrink-0"

export function ItemMenu({
  children,
  onSelect,
  className,
  href,
  ...resto
}: {
  children: React.ReactNode
  onSelect?: () => void
  className?: string
  href?: string
  disabled?: boolean
}) {
  if (href) {
    return (
      <DropdownMenu.Item asChild className={cn(ITEM, className)} {...resto}>
        <a href={href}>{children}</a>
      </DropdownMenu.Item>
    )
  }
  return (
    <DropdownMenu.Item className={cn(ITEM, className)} onSelect={onSelect} {...resto}>
      {children}
    </DropdownMenu.Item>
  )
}

export function SeparadorMenu({ className }: { className?: string }) {
  return <DropdownMenu.Separator className={cn("mx-3 my-1 h-px bg-mist-200", className)} />
}

/** Grupo de escolha única dentro do menu (ex.: alinhamento). */
export function EscolhaMenu<T extends string>({
  rotulo,
  valor,
  opcoes,
  aoEscolher,
  className,
}: {
  rotulo: string
  valor: T
  opcoes: { valor: T; rotulo: string; icone?: React.ReactNode }[]
  aoEscolher: (v: T) => void
  className?: string
}) {
  return (
    <DropdownMenu.Group className={className}>
      <DropdownMenu.Label className="px-3.5 pb-1 pt-2 text-ui text-ink-soft">{rotulo}</DropdownMenu.Label>
      <DropdownMenu.RadioGroup value={valor} onValueChange={(v) => aoEscolher(v as T)}>
        {opcoes.map((o) => (
          <DropdownMenu.RadioItem key={o.valor} value={o.valor} className={cn(ITEM, "data-[state=checked]:font-bold")}>
            {o.icone}
            {o.rotulo}
          </DropdownMenu.RadioItem>
        ))}
      </DropdownMenu.RadioGroup>
    </DropdownMenu.Group>
  )
}
