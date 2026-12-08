"use client"

/*
 * Resposta do chat escrita palavra por palavra (dez/26, pedido da autora).
 * O streaming chega em blocos de várias palavras; aqui o texto recebido
 * entra numa fila e aparece uma palavra de cada vez, num passo regular.
 * Se a fila crescer (resposta longa chegando rápido), o passo acelera para
 * não ficar para trás.
 *
 * `gradual` vale o que era na montagem: a resposta que está chegando agora
 * aparece aos poucos; a que vem do histórico aparece inteira. Com
 * prefers-reduced-motion, sempre inteira.
 *
 * Usado na página /conversar (pagina-conversa.tsx) e no painel das
 * leituras (components/chat/chat-leitura.tsx). Os parágrafos saem como
 * antes: separados por linha em branco, sem as marcas de negrito.
 */

import * as React from "react"

/** Tempo entre uma palavra e a seguinte (ms). */
const PASSO_MS = 45
/** Palavras na fila a partir das quais o passo acelera. */
const FILA_FOLGADA = 30

/** Quebra em pedaços "palavra + espaço seguinte", preservando as quebras de linha. */
function pedacos(texto: string): string[] {
  return texto.match(/\S+\s*|\s+/g) ?? []
}

function semMovimento(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

export function useTextoGradual(texto: string, gradual: boolean): string {
  const animar = React.useRef(gradual && !semMovimento()).current
  const partes = React.useMemo(() => pedacos(texto), [texto])
  const [mostradas, setMostradas] = React.useState(animar ? 0 : partes.length)
  const anterior = React.useRef(texto)

  // O texto trocou por outro (não é continuação): mostra inteiro.
  if (anterior.current !== texto) {
    if (!texto.startsWith(anterior.current) && mostradas !== partes.length) setMostradas(partes.length)
    anterior.current = texto
  }

  const falta = partes.length - mostradas
  React.useEffect(() => {
    if (!animar || falta <= 0) return
    const passo = falta > FILA_FOLGADA ? Math.ceil(falta / FILA_FOLGADA) : 1
    const t = window.setTimeout(() => setMostradas((n) => Math.min(n + passo, partes.length)), PASSO_MS)
    return () => window.clearTimeout(t)
  }, [animar, falta, partes.length])

  return animar ? partes.slice(0, mostradas).join("") : texto
}

export function TextoGradual({ texto, gradual }: { texto: string; gradual: boolean }) {
  const visivel = useTextoGradual(texto, gradual)
  return (
    <>
      {visivel
        .split(/\n{2,}/)
        .filter((p) => p.trim())
        .map((p, j) => (
          <p key={j} className="whitespace-pre-wrap">
            {p.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*\*/g, "")}
          </p>
        ))}
    </>
  )
}
