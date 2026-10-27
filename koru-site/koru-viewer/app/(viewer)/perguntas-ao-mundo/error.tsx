"use client"

import { ErroMundo, type ErroMundoProps } from "@/components/lore/erro-mundo"

export default function Erro(props: Omit<ErroMundoProps, "frase">) {
  return <ErroMundo {...props} frase="As perguntas não carregaram agora." />
}
