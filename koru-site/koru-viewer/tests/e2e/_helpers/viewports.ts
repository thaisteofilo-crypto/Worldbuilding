import type { Page } from "@playwright/test"

/* Viewports e larguras de medição usados pela matriz de critérios. */

export const VIEWPORTS = {
  mobile: { width: 390, height: 844 },
  desktop: { width: 1440, height: 900 },
  /** Menor tela considerada (dobra da home, MOB-02). */
  pequeno: { width: 320, height: 568 },
} as const

export type NomeViewport = keyof typeof VIEWPORTS

/** As 7 larguras da varredura de overflow (MOB-01). */
export const LARGURAS_OVERFLOW = [320, 360, 390, 768, 1024, 1440, 1920] as const

/** Larguras da medição tipográfica (IDV-02). */
export const LARGURAS_TIPOGRAFIA = [320, 390, 768, 1024, 1440] as const

/** Insets de safe-area do iPhone 15 (retrato) para simular notch e barra. */
export const SAFE_AREA_IPHONE_15 = { top: 59, bottom: 34, left: 0, right: 0 } as const

/** true quando o projeto atual é de celular (390). */
export function ehMobile(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 768
}

/** Rotas do leitor usadas pelas varreduras transversais. */
export const ROTAS_LEITOR = [
  "/",
  "/livro/01",
  "/livro/epilogo",
  "/contos/amara",
  "/biblia/parte-01",
  "/personagens/temiku",
  "/galeria",
  "/perguntas-ao-mundo",
  "/entrar",
] as const
