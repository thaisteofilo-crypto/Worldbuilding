import type { Preview } from "@storybook/nextjs-vite"
import * as React from "react"

import "../app/globals.css"
import "./fontes.css"
import { fontVariables } from "../lib/fonts"
import { definirMovimentoReduzido } from "./movimento-reduzido"

/*
 * Moldura de toda story, igual ao site (Emenda 5, 2026-11-03):
 * - só Inter: a variável da fonte fica no <html>, como em app/layout.tsx;
 *   font-sans, font-serif, font-display e font-mono resolvem para ela;
 * - fundo e tinta do site (bg-paper, text-ink) também no <body>, para
 *   sheets, diálogos e toasts em portal;
 * - barra "Movimento": normal ou reduzido (liga as regras reais de
 *   prefers-reduced-motion, ver movimento-reduzido.ts).
 */
function Moldura({ children, reduzido }: { children: React.ReactNode; reduzido: boolean }) {
  React.useEffect(() => {
    document.documentElement.classList.add(...fontVariables.split(" "))
    document.documentElement.lang = "pt-BR"
    document.body.classList.add("bg-paper", "font-sans", "text-ink")
  }, [])
  React.useEffect(() => {
    definirMovimentoReduzido(reduzido)
  }, [reduzido])
  return <div className="bg-paper font-sans text-ink">{children}</div>
}

const preview: Preview = {
  parameters: {
    layout: "padded",
    controls: { expanded: true },
    nextjs: { appDirectory: true },
    backgrounds: { disable: true },
    options: {
      storySort: { order: ["Introdução", "Fundamentos", ["Tipografia", "Cores", "Raios", "Movimento"], "Grafismos", "UI", "*"] },
    },
  },
  globalTypes: {
    movimento: {
      description: "prefers-reduced-motion (MOV-03)",
      toolbar: {
        title: "Movimento",
        icon: "lightning",
        items: [
          { value: "normal", title: "Movimento normal" },
          { value: "reduzido", title: "Movimento reduzido" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { movimento: "normal" },
  decorators: [
    (Story, ctx) => (
      <Moldura reduzido={ctx.globals.movimento === "reduzido"}>
        <Story />
      </Moldura>
    ),
  ],
}

export default preview
