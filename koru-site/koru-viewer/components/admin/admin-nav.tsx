"use client"

import { usePathname } from "next/navigation"

import { ItemMenu } from "@/components/nav/item-menu"

/*
 * Menu do admin (R6: ADM-12, PAR-06), 4 portas agrupadas por tarefa, na
 * ordem do trabalho da autora:
 *   Escrever  — o painel: plano de lançamento, textos, publicar
 *   Leitoras  — quem lê e até onde (inclui as contas)
 *   Conexões  — Instagram, Substack e os outros canais; divulgar
 *   Site      — imagens, textos do site, perguntas ao mundo e contas
 * "Escrever" é o painel: de qualquer tela se volta a ele em 1 toque.
 * O item atual leva aria-current="page" e o chip do ItemMenu.
 * Cabem numa linha a 320px, então não há menu escondido no celular.
 * Mesma marca, mesmo item de menu e mesma altura do header do leitor
 * (IDV-08). A marca aqui é só a assinatura (sem link): o painel é
 * "Escrever" e ver o site como a leitora vê fica no Publicar de cada texto
 * (PAR-03: menos controles por tela; PAR-04: nada repetido).
 */
export const PORTAS_ADMIN = [
  { href: "/admin", rotulo: "Escrever", ativa: (p: string) => p === "/admin" || p.startsWith("/admin/texto") },
  { href: "/admin/leitoras", rotulo: "Leitoras", ativa: (p: string) => p.startsWith("/admin/leitoras") },
  { href: "/admin/conexoes", rotulo: "Conexões", ativa: (p: string) => p.startsWith("/admin/conexoes") },
  { href: "/admin/arquivo", rotulo: "Site", ativa: (p: string) => p.startsWith("/admin/arquivo") },
] as const

export function AdminNav() {
  const pathname = usePathname() ?? "/admin"
  return (
    <header className="sticky top-0 z-40 border-b border-ink bg-paper pt-safe pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
      <div className="mx-auto flex h-[calc(var(--header-h)-1px)] max-w-[960px] items-center gap-2 px-[var(--gutter)] sm:gap-3 sm:px-5">
        <span data-slot="marca" className="inline-flex min-h-11 items-center font-display text-marca font-light max-[359px]:text-nav">
          Korú<span className="sr-only"> · admin</span>
        </span>
        <nav aria-label="Admin" className="ml-auto">
          <ul className="flex items-center gap-1 min-[360px]:gap-3.5 sm:gap-[23px]">
            {PORTAS_ADMIN.map((porta) => (
              <li key={porta.href}>
                {/* RESP-02: todo item com alvo de 44×44 ("Site" tinha 34px de largura). */}
                <ItemMenu href={porta.href} ativo={porta.ativa(pathname)} className="min-w-11 justify-center max-sm:text-ui">
                  {porta.rotulo}
                </ItemMenu>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}
