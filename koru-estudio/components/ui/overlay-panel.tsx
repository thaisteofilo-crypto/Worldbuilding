import * as React from "react"
import { XIcon } from "@phosphor-icons/react"

/*
 * Peças compartilhadas entre Dialog e AlertDialog (arquivo interno, sem
 * export público no registry além de dependência dos dois): o véu, o painel
 * central, título, descrição, rodapé e o botão de fechar. Cada componente
 * mantém a própria API e só importa daqui as classes.
 *
 * Véu e painel usam z-modal: dois diálogos empilhados se resolvem pela ordem
 * do DOM (o segundo véu cobre o primeiro painel), como no Radix.
 */

/** Véu atrás do painel. O movimento vem de data-motion="overlay". */
export const OVERLAY_VEIL = "fixed inset-0 z-modal bg-overlay backdrop-blur-(--overlay-blur)"

/** Painel central com fio e sombra de overlay. O movimento vem de data-motion="dialog". */
export const OVERLAY_PANEL =
  "fixed left-1/2 top-1/2 z-modal grid w-(--dialog-width) -translate-x-1/2 -translate-y-1/2 gap-4 " +
  "max-h-(--dialog-max-height) overflow-y-auto rounded-panel border border-border bg-background p-6 text-foreground shadow-overlay"

export const OVERLAY_TITLE = "font-display weight-display text-lead tracking-(--dialog-title-tracking)"
export const OVERLAY_DESCRIPTION = "text-ui"
export const OVERLAY_FOOTER = "flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end"

/** Botão de fechar em círculo de 44px com retorno ao toque. */
export const OVERLAY_CLOSE =
  "press focus-ring inline-flex size-11 shrink-0 items-center justify-center rounded-pill text-foreground hover:bg-surface"

/** Ícone X mais o rótulo acessível, para dentro de um botão de fechar. */
export function OverlayCloseContent({ label }: { label: string }) {
  return (
    <>
      <XIcon aria-hidden="true" className="size-5" />
      <span className="sr-only">{label}</span>
    </>
  )
}
