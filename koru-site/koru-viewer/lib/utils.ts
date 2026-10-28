import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/*
 * tailwind-merge com a escala do @theme de app/globals.css (P8).
 * Sem isto, `text-ui` (tamanho) e `text-paper` (cor) caem no mesmo grupo e
 * o merge descarta o tamanho. Raios e sombras de token entram pelo mesmo
 * motivo. Ao criar um token novo de --text-*, --radius-* ou --shadow-*,
 * registrar o nome aqui.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "caps",
        "caps-lg",
        "caption",
        "nav",
        "nav-sheet",
        "obra",
        "read",
        "read-lg",
        "section",
        "section-lg",
        "title",
        "title-lg",
        "ui",
      ],
      radius: ["sm", "md", "lg"],
      shadow: ["float", "pill", "pill-hover", "sheet"],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
