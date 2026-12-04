"use client"

import { DotsSixVerticalIcon } from "@phosphor-icons/react"
import * as ResizablePrimitive from "react-resizable-panels"

import { cn } from "@/lib/utils"

/*
 * Painéis redimensionáveis (react-resizable-panels v4). Estrutura do
 * @overlens/legacy-components/core/resizable: PanelGroup, Panel e Handle com
 * `withHandle`. Trocas para o Korú: o divisor é um fio de areia (mist-200)
 * que escurece para tinta no hover e no foco, em 150ms ease-suave; a área de
 * arrasto tem 44px (A11Y-01) num pseudo-elemento, sem engrossar o fio. A pega
 * é pílula de papel com fio de tinta e ícone Phosphor (DotsSixVertical), no
 * lugar do ListIcon em caixa de canto reto. Sem anel do shadcn: o foco vem da
 * camada base (A11Y-03). As setas do teclado movem o divisor (vem do pacote).
 */

function ResizablePanelGroup({ className, ...props }: ResizablePrimitive.GroupProps) {
  return (
    <ResizablePrimitive.Group
      data-slot="resizable-panel-group"
      className={cn("h-full w-full overflow-hidden", className)}
      {...props}
    />
  )
}

function ResizablePanel(props: ResizablePrimitive.PanelProps) {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />
}

function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & { withHandle?: boolean }) {
  return (
    <ResizablePrimitive.Separator
      data-slot="resizable-handle"
      className={cn(
        "group/handle relative flex w-px items-center justify-center bg-mist-200",
        "transition-colors duration-fast ease-suave hover:bg-ink focus-visible:bg-ink motion-reduce:transition-none",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-11 after:-translate-x-1/2 after:content-['']",
        "aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full",
        "aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:top-1/2 aria-[orientation=horizontal]:after:h-11 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2",
        "[&[aria-orientation=horizontal]>div]:rotate-90",
        className
      )}
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-8 w-5 items-center justify-center rounded-full border border-ink bg-paper">
          <DotsSixVerticalIcon aria-hidden="true" weight="bold" className="size-4 text-ink" />
        </div>
      )}
    </ResizablePrimitive.Separator>
  )
}

export { ResizableHandle, ResizablePanel, ResizablePanelGroup }
