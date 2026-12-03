"use client"

import * as React from "react"

/*
 * Contexto da barra lateral (components/ui/sidebar.tsx). Estrutura do
 * @overlens/legacy-components/lib/sidebar-context, sem mudança de lógica.
 * Acréscimo: `useIsMobile` (largura < 768px), que o legacy tinha no utils e
 * o Korú não tem; também serve à barra de notificações.
 */

export type SidebarContextProps = {
  state: "expanded" | "collapsed"
  open: boolean
  setOpen: (open: boolean) => void
  openMobile: boolean
  setOpenMobile: (open: boolean) => void
  isMobile: boolean
  toggleSidebar: () => void
}

export const SidebarContext = React.createContext<SidebarContextProps | null>(null)

/** Estado e controles da barra lateral; só dentro de SidebarProvider. */
export function useSidebar() {
  const context = React.useContext(SidebarContext)
  if (!context) {
    throw new Error("useSidebar deve ser usado dentro de um SidebarProvider.")
  }
  return context
}

const MOBILE_BREAKPOINT = 768

/** Verdadeiro abaixo de 768px (md). No servidor e na 1ª pintura é falso. */
export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(false)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    mql.addEventListener("change", onChange)
    onChange()
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return isMobile
}
