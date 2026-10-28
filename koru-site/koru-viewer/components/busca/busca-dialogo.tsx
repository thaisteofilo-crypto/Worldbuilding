"use client"

/*
 * Diálogo da busca (P4, MUN-06), baixado só quando a leitora abre a busca
 * pela primeira vez (PERF-03). Os atalhos ficam em busca-sheet.tsx.
 */

import * as React from "react"

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog"
import { BuscaCampo } from "@/components/busca/busca-campo"

interface BuscaSheetProps {
  aberto: boolean
  aoMudar: (aberto: boolean) => void
  /** Elemento com foco quando a busca abriu (para devolver ao fechar). */
  origemRef?: React.RefObject<HTMLElement | null>
}

export function BuscaSheet({ aberto, aoMudar, origemRef }: BuscaSheetProps) {
  return (
    <Dialog open={aberto} onOpenChange={aoMudar}>
      <DialogContent
        aria-describedby={undefined}
        // Aberta por atalho, sem gatilho: o foco volta para onde estava (A11Y-05).
        // Se a busca navegou, o elemento sumiu e o Next cuida do foco.
        onCloseAutoFocus={(e) => {
          const alvo = origemRef?.current ?? null
          if (origemRef) origemRef.current = null
          if (alvo && alvo.isConnected && alvo !== document.body) {
            e.preventDefault()
            alvo.focus()
          }
        }}
        rotuloFechar="Fechar busca"
        className={[
          // celular: tela inteira
          "inset-0 left-0 top-0 h-dvh max-h-none w-full max-w-none translate-x-0 translate-y-0 content-start gap-0",
          "rounded-none border-0 px-[18px] pb-[max(18px,env(safe-area-inset-bottom))] pt-[max(14px,env(safe-area-inset-top))]",
          // ≥ 768: painel no topo
          "md:inset-auto md:left-1/2 md:top-[12svh] md:h-auto md:max-h-[76svh] md:w-[min(640px,calc(100%-40px))]",
          "md:-translate-x-1/2 md:rounded-md md:border md:px-6 md:pb-6 md:pt-5",
        ].join(" ")}
      >
        <DialogTitle className="sr-only">Busca</DialogTitle>
        <div className="[&_label]:pr-12">
          <BuscaCampo autoFocus aoEscolher={() => aoMudar(false)} />
        </div>
      </DialogContent>
    </Dialog>
  )
}

