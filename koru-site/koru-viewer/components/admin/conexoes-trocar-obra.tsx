"use client"

import { DropdownMenu } from "radix-ui"
import { CaretDownIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { ItemMenu, MenuOpcoes } from "@/components/admin/menu-opcoes"
import { GRUPOS_DIVULGAR, type ObraDivulgavel } from "@/components/admin/conexoes"

/*
 * "Trocar de obra" em Divulgar (R6, ADM-11, HIE-02/03, A3). Substitui a
 * antiga lista "Escolher outra obra" (34 links a 1440, 44px de altura e um
 * 2º nível de subtítulo): 1 gatilho ao lado do nome da obra escolhida abre
 * as obras agrupadas na ordem do site (Bíblia do Mundo → Contos → Livro,
 * FLX-01), cada item com 48px. A obra atual vem marcada.
 */
export function TrocarObra({ obras, atual }: { obras: readonly ObraDivulgavel[]; atual: string | null }) {
  const grupos = GRUPOS_DIVULGAR.map((g) => ({ ...g, obras: obras.filter((o) => o.slug.startsWith(g.prefixo)) })).filter(
    (g) => g.obras.length > 0
  )
  return (
    <MenuOpcoes
      rotulo="Trocar de obra"
      alinhar="start"
      gatilho={
        <Button variant="secundaria" size="compacto" data-slot="trocar-obra">
          Trocar de obra
          <CaretDownIcon aria-hidden="true" />
        </Button>
      }
    >
      {grupos.map((g) => (
        <DropdownMenu.Group key={g.prefixo}>
          <DropdownMenu.Label className="px-3.5 pb-1 pt-2 text-ui text-ink-muted">{g.nome}</DropdownMenu.Label>
          {g.obras.map((o) => (
            <ItemMenu
              key={o.slug}
              href={`/admin/conexoes?obra=${o.slug}#divulgar`}
              className={o.slug === atual ? "min-h-12 font-bold" : "min-h-12"}
            >
              {o.titulo}
              {o.slug === atual && <span className="sr-only"> (escolhida)</span>}
            </ItemMenu>
          ))}
        </DropdownMenu.Group>
      ))}
    </MenuOpcoes>
  )
}
