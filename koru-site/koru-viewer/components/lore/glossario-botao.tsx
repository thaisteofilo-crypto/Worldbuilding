"use client"

/*
 * Botão do termo do glossário (P3, LEI-08). Quem resolve o termo é o
 * servidor (glossario-termo.tsx): a entrada chega pronta por props e a
 * lista inteira do glossário fica fora do JS do leitor (PERF-03).
 * Um toque abre o painel (sheet ≤ 40% no mobile, popover no desktop) sem
 * navegar; Esc ou tocar fora fecha e o foco volta ao termo.
 *
 * PERF-03: o painel (Radix Popover/Sheet + floating-ui) fica fora do JS da
 * primeira carga. Até a leitora mostrar intenção (apontar, focar, tocar),
 * o termo é só o botão, com os ARIA que o Radix daria a ele fechado; o
 * download começa na intenção e o clique abre o painel assim que ele chega.
 */

import * as React from "react"

import type { GlossaryEntry } from "@/lib/glossary"
import { CLASSE_TERMO } from "@/components/lore/glossario-classe"
import type { GlossarioPainel as GlossarioPainelTipo } from "@/components/lore/glossario-sheet"

type Painel = typeof GlossarioPainelTipo

let promessa: Promise<Painel> | null = null
const carregar = () =>
  (promessa ??= import("@/components/lore/glossario-sheet").then((m) => m.GlossarioPainel))

/* LEI-08: com o navegador ocioso depois da 1ª carga, o painel já vem (uma
 * vez por página, não uma por termo); o clique não espera o download. */
let agendado = false
function prepararNoOcio() {
  if (agendado || typeof window === "undefined") return
  agendado = true
  const ir = () => void carregar()
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(ir, { timeout: 4000 })
  else setTimeout(ir, 2000)
}

/*
 * Exceção UI-02 (comentada, a única deste arquivo): o termo é uma palavra do
 * texto corrido que abre o glossário, não um botão de interface; a pílula do
 * <Button> quebraria a linha do parágrafo. Um só <button> cru, usado nos dois
 * estados (antes e depois de o painel chegar).
 */
const Termo = React.forwardRef<HTMLButtonElement, React.ComponentProps<"button">>(function Termo(props, ref) {
  return <button ref={ref} type="button" {...props} />
})

export function GlossarioBotao({ entrada, children }: { entrada: GlossaryEntry; children: React.ReactNode }) {
  const [Painel, setPainel] = React.useState<Painel | null>(null)
  const [pedido, setPedido] = React.useState(false)
  const preparar = React.useCallback(() => {
    void carregar().then((p) => setPainel(() => p))
  }, [])
  React.useEffect(prepararNoOcio, [])

  if (Painel && pedido) {
    return (
      <Painel
        entrada={entrada}
        abertoInicial
        gatilho={
          <Termo data-glossario-termo={entrada.term} className={CLASSE_TERMO}>
            {children}
          </Termo>
        }
      />
    )
  }

  return (
    <Termo
      data-glossario-termo={entrada.term}
      className={`${CLASSE_TERMO} aria-busy:cursor-progress aria-busy:bg-mist-100`}
      aria-haspopup="dialog"
      aria-expanded={false}
      // Clique antes do painel chegar: estado imediato (leitor de tela e cursor).
      aria-busy={pedido || undefined}
      onPointerEnter={preparar}
      onFocus={preparar}
      onTouchStart={preparar}
      onClick={() => {
        preparar()
        setPedido(true)
      }}
    >
      {children}
    </Termo>
  )
}
