import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/*
 * Nomes de escala do contrato de tokens (tokens/base.css). O tailwind-merge
 * só sabe resolver conflito entre classes que conhece: sem isto, `text-ui`
 * seria lido como cor e apagaria `text-foreground`. Fonte única: ao criar um
 * token novo de texto, sombra, raio, camada, curva, duração ou espaço (também
 * os de componente com classe própria), acrescente o nome aqui. Os temas só
 * mudam valores, nunca nomes, então esta lista não depende do tema.
 */
export const THEME_SCALE = {
  text: ["caption", "body-sm", "ui", "body", "lead", "heading-sm", "heading", "display", "hero"],
  shadow: ["raised", "floating", "overlay", "inset-selected", "inset-error"],
  radius: ["control", "panel", "sheet", "pill"],
  z: ["base", "dropdown", "sticky", "overlay", "modal", "popover", "toast", "tooltip"],
  ease: ["standard", "emphasized", "drawer", "soft", "pulse"],
  duration: ["fast", "base", "slow"],
  spacing: ["gutter", "topbar"],
  container: ["content", "measure", "measure-narrow"],
  leading: ["body"],
  tracking: ["body"],
} as const

export type ThemeScale = typeof THEME_SCALE

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [...THEME_SCALE.text],
      shadow: [...THEME_SCALE.shadow],
      radius: [...THEME_SCALE.radius],
      ease: [...THEME_SCALE.ease],
      spacing: [...THEME_SCALE.spacing],
      container: [...THEME_SCALE.container],
      leading: [...THEME_SCALE.leading],
      tracking: [...THEME_SCALE.tracking],
    },
    classGroups: {
      z: [{ z: [...THEME_SCALE.z] }],
      duration: [{ duration: [...THEME_SCALE.duration] }],
    },
  },
})

/** Junta classes (clsx) e resolve conflitos do Tailwind, a última vence. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
