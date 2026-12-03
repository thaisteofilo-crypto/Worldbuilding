"use client"

import * as React from "react"

import { SidebarContext } from "./sidebar-context"

/*
 * Fecha a navegação do celular só depois de uma seleção não cancelada, na
 * mesma aba (clique com Ctrl/Cmd/Shift, botão do meio, download, alvo
 * externo ou item desabilitado não fecham). Estrutura do
 * @overlens/legacy-components/lib/use-sidebar-selection, sem mudança de lógica.
 */
export function useSidebarSelection(
  closeOnSelect: boolean,
  onClick?: React.MouseEventHandler<HTMLButtonElement>
): React.MouseEventHandler<HTMLButtonElement> {
  const sidebar = React.useContext(SidebarContext)

  return (event) => {
    onClick?.(event)
    if (
      !closeOnSelect ||
      !sidebar?.isMobile ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.currentTarget.getAttribute("aria-disabled") === "true"
    )
      return

    const link = event.currentTarget.closest("a")
    if (link && (link.hasAttribute("download") || (link.target && link.target !== "_self"))) return

    sidebar.setOpenMobile(false)
  }
}
