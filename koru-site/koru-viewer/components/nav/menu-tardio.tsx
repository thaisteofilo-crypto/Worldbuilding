"use client"

/*
 * Menu baixado sob demanda (PERF-03). O Sheet (Radix Dialog, ~18 KB gzip
 * somado à busca) fica fora do JS da primeira carga do leitor: até a leitora
 * mostrar intenção (apontar, focar ou tocar no botão), só o botão existe.
 * O download começa na intenção; o clique abre o menu assim que ele chega.
 * Fechado, o botão tem os mesmos atributos ARIA que o Radix daria a ele.
 */

import * as React from "react"

import type { MenuSheet as MenuSheetTipo } from "@/components/nav/menu-sheet"
import type { PortasEditoriais } from "@/components/nav/portas"

type Menu = typeof MenuSheetTipo

let promessa: Promise<Menu> | null = null
const carregar = () => (promessa ??= import("@/components/nav/menu-sheet").then((m) => m.MenuSheet))

interface MenuTardioProps {
  trigger: React.ReactElement<React.ButtonHTMLAttributes<HTMLButtonElement>>
  /** Portas no ar (FLX-01), repassadas ao menu. */
  portas?: PortasEditoriais
}

export function MenuTardio({ trigger, portas }: MenuTardioProps) {
  const [Menu, setMenu] = React.useState<Menu | null>(null)
  const [pedido, setPedido] = React.useState(false)

  const preparar = React.useCallback(() => {
    void carregar().then((m) => setMenu(() => m))
  }, [])

  if (Menu && pedido) return <Menu trigger={trigger} portas={portas} abertoInicial />

  return React.cloneElement(trigger, {
    "aria-haspopup": "dialog",
    "aria-expanded": false,
    onPointerEnter: preparar,
    onFocus: preparar,
    onTouchStart: preparar,
    onClick: () => {
      preparar()
      setPedido(true)
    },
  } as React.ButtonHTMLAttributes<HTMLButtonElement>)
}
