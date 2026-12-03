"use client"

/*
 * Tamanho da letra (R6: CTL-02, T5). 5 passos (90% a 135%), guardados no
 * aparelho (localStorage "koru:texto", com try/catch: sem armazenamento, o
 * ajuste vale só para a página aberta).
 *
 * O que escala: o CORPO do texto. A variável --escala vai no contêiner da
 * página ([data-slot=leitura-shell]) e no corpo ([data-slot=leitura-corpo]);
 * dentro do corpo, parágrafos, títulos de seção (h2, h3), tabelas e
 * remissões usam `calc(var(--text-leitura-*) * var(--escala))` (dono da
 * tipografia: leitura.module.css). Título da página (h1), linha de apoio e
 * rótulo NÃO escalam: ficam no tamanho da escala de leitura.
 *
 * Sem salto ao abrir (CTL-02, BP-03): `useEscalaAntesDaPintura()` põe no
 * HTML do servidor um script que lê a preferência e escreve a regra de
 * --escala antes de o corpo ser pintado; depois da hidratação, o estilo em
 * linha (aplicar) assume.
 *
 * O tamanho atual fica à vista ("100%") e é anunciado (aria-live) a cada
 * passo. Persiste entre páginas (a próxima página lê a mesma chave ao
 * montar a caixa de controles) e entre recarregamentos.
 */

import * as React from "react"
import { useServerInsertedHTML } from "next/navigation"
import { MinusIcon, PlusIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export const ESCALAS = [0.9, 1, 1.1, 1.2, 1.35] as const
const PADRAO = 1
const CHAVE = "koru:texto"

let indice: number = PADRAO
const ouvintes = new Set<() => void>()

function aplicar() {
  const valor = String(ESCALAS[indice])
  // Daqui em diante o estilo em linha manda; a regra do SSR sai.
  document.getElementById("koru-escala")?.remove()
  document
    .querySelectorAll<HTMLElement>('[data-slot="leitura-shell"], [data-slot="leitura-corpo"]')
    .forEach((el) => el.style.setProperty("--escala", valor))
}

function definir(i: number) {
  indice = Math.max(0, Math.min(ESCALAS.length - 1, i))
  try {
    window.localStorage.setItem(CHAVE, String(indice))
  } catch {
    // sem armazenamento: vale só para esta página
  }
  aplicar()
  ouvintes.forEach((f) => f())
}

/** Lê a preferência salva e aplica à página recém-montada (caixa de controles e retomada). */
export function aplicarEscalaSalva() {
  try {
    const bruto = window.localStorage.getItem(CHAVE)
    const salvo = bruto === null ? NaN : Number(bruto)
    if (Number.isInteger(salvo) && salvo >= 0 && salvo < ESCALAS.length) indice = salvo
  } catch {
    // sem armazenamento
  }
  aplicar()
  ouvintes.forEach((f) => f())
}

/*
 * Script do SSR: roda quando o navegador lê o HTML, antes de o corpo do
 * texto ser pintado. Só escreve uma regra de CSS (nada no DOM do React: sem
 * diferença na hidratação). A especificidade (html + atributo) vence o
 * `--escala: 1` do .corpo; o estilo em linha do cliente vence a regra.
 */
const SCRIPT_ESCALA = `(function(){try{var e=${JSON.stringify(ESCALAS)},r=localStorage.getItem(${JSON.stringify(CHAVE)}),i=r===null?NaN:Number(r);if(!(i>=0&&i<e.length&&i%1===0)||i===${PADRAO}||document.getElementById("koru-escala"))return;var s=document.createElement("style");s.id="koru-escala";s.textContent='html [data-slot="leitura-shell"],html [data-slot="leitura-corpo"]{--escala:'+e[i]+"}";document.head.appendChild(s)}catch(_){}})()`

/** CTL-02: a preferência salva vale já na primeira pintura (HTML do servidor). */
export function useEscalaAntesDaPintura() {
  const feito = React.useRef(false)
  useServerInsertedHTML(() => {
    if (feito.current) return null
    feito.current = true
    return <script id="koru-escala-script" dangerouslySetInnerHTML={{ __html: SCRIPT_ESCALA }} />
  })
}

export function useIndiceEscala() {
  return React.useSyncExternalStore(
    (f) => {
      ouvintes.add(f)
      return () => {
        ouvintes.delete(f)
      }
    },
    () => indice,
    () => PADRAO
  )
}

export const porcentagem = (i: number) => `${Math.round(ESCALAS[i] * 100)}%`

export function AjusteTexto({ className }: { className?: string }) {
  const i = useIndiceEscala()
  const atual = porcentagem(i)
  return (
    <div role="group" aria-label="Tamanho da letra" className={cn("flex items-center gap-2", className)}>
      <Button
        variant="segmentado"
        size="icone"
        aria-label="Diminuir a letra"
        title="Diminuir a letra"
        onClick={() => definir(i - 1)}
        disabled={i === 0}
      >
        <MinusIcon aria-hidden="true" className="size-5" />
      </Button>
      {/* CTL-02: tamanho atual visível e anunciado a cada passo. */}
      <p
        data-slot="tamanho-atual"
        aria-live="polite"
        aria-atomic="true"
        className="min-w-16 flex-1 text-center font-sans text-ui font-medium tabular-nums"
      >
        <span className="sr-only">Letra em </span>
        {atual}
      </p>
      <Button
        variant="segmentado"
        size="icone"
        aria-label="Aumentar a letra"
        title="Aumentar a letra"
        onClick={() => definir(i + 1)}
        disabled={i === ESCALAS.length - 1}
      >
        <PlusIcon aria-hidden="true" className="size-5" />
      </Button>
    </div>
  )
}
