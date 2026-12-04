"use client"

import * as React from "react"

import { Reticencias } from "@/components/leitura/reticencias"

import styles from "./espera-chat.module.css"

/*
 * Espera do chat: orbe com as luzes do mundo e um verbo que troca a cada
 * 2,2 s. O leitor de tela ouve só a frase fixa (`rotulo`); a troca é visual
 * (aria-hidden), para não anunciar cada verbo.
 */
const VERBOS_HISTORIA = [
  "Caçando trechos",
  "Escarafunchando a história",
  "Matutando",
  "Juntando as peças",
  "Buscando nos capítulos",
  "Filosofando",
  "Descobrindo",
  "Procurando",
]

const VERBOS_TEXTO = [
  "Caçando trechos",
  "Relendo o texto",
  "Matutando",
  "Juntando as peças",
  "Escarafunchando",
  "Filosofando",
  "Procurando",
]

export function EsperaChat({ global, rotulo }: { global: boolean; rotulo: string }) {
  const verbos = global ? VERBOS_HISTORIA : VERBOS_TEXTO
  const [i, setI] = React.useState(0)

  React.useEffect(() => {
    const id = window.setInterval(() => setI((n) => (n + 1) % verbos.length), 2200)
    return () => window.clearInterval(id)
  }, [verbos.length])

  return (
    <span className={styles.espera}>
      <span aria-hidden="true" className={styles.orbe} />
      <span className="sr-only">{rotulo}</span>
      <span aria-hidden="true">
        <span key={i} className={styles.verbo}>
          {verbos[i]}
        </span>
        <Reticencias />
      </span>
    </span>
  )
}
