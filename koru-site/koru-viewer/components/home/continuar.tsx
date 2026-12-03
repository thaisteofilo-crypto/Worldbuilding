"use client"

/*
 * A única ação primária da home (HOME-01, LEI-01, LEI-02).
 * Sem progresso salvo: "Começar a ler" (Figma 21:153), para a obra padrão (capítulo 1).
 * Com progresso: "Continuar: [título]", 1 toque até o parágrafo exato.
 * - entre 3% e 95%: abre no parágrafo salvo (âncora #p-N);
 * - abaixo de 3%: abre a mesma obra no topo;
 * - a partir de 95%: a obra está lida e a retomada passa para a próxima
 *   obra do catálogo, no topo.
 * O registro vale o mais recente entre o aparelho (localStorage) e a conta
 * (getUltimoProgresso(), contrato da P6/P8): a leitora logada que chega por
 * outro aparelho também recebe o "Continuar". Nunca há mais de um.
 */

import * as React from "react"
import Link from "next/link"

import type { Obra, ProgressoLeitura } from "@/lib/contracts"
import { obraPorSlug, proximoDe } from "@/lib/navigation"
import { getUltimoProgresso } from "@/lib/data/progress"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

import { tituloCurto } from "./rotulos"
import { LIMIAR_INICIO, LIMIAR_LIDO, useProgressos, type ProgressoSalvo } from "./progresso"

interface ContinuarProps {
  /** Obra mostrada quando não há progresso salvo. */
  padrao: Obra
  /** Rótulo sem progresso salvo (padrão "Começar a ler"). */
  rotuloPadrao?: string
  className?: string
  /** IDV-04: fora do slide da vez o botão não é preto (1 pílula preta por viewport). */
  secundario?: boolean
}

interface Destino {
  rotulo: string
  href: string
  retomada: boolean
}

function destinoDe(registro: ProgressoSalvo | null, padrao: Obra, rotuloPadrao = "Começar a ler"): Destino {
  const ler: Destino = { rotulo: rotuloPadrao, href: padrao.href, retomada: false }
  if (!registro) return ler
  const obra = obraPorSlug(registro.slug)
  if (!obra) return ler
  if (registro.pct >= LIMIAR_LIDO) {
    const proxima = proximoDe(obra.slug)
    return proxima ? { rotulo: `Continuar: ${tituloCurto(proxima)}`, href: proxima.href, retomada: true } : ler
  }
  const noMeio = registro.pct >= LIMIAR_INICIO && registro.paragrafo
  return {
    rotulo: `Continuar: ${tituloCurto(obra)}`,
    href: noMeio ? `${obra.href}#${registro.paragrafo}` : obra.href,
    retomada: true,
  }
}

/** Há sessão do Supabase neste navegador? (cookie sb-<projeto>-auth-token) */
function temSessao(): boolean {
  try {
    return /(?:^|;\s*)sb-[^=]+-auth-token/.test(document.cookie)
  } catch {
    return false
  }
}

function deRemoto(p: ProgressoLeitura): ProgressoSalvo {
  return { slug: p.slug, paragrafo: p.paragrafo, pct: p.pct, em: Date.parse(p.atualizadoEm) || 0 }
}

/**
 * Destino da retomada: o registro mais recente entre o aparelho e a conta.
 * Também usado pela faixa "Continuar" da home (retomar.tsx).
 */
export function useRetomada(padrao: Obra, rotuloPadrao?: string): Destino {
  const locais = useProgressos()
  const local = locais[0] ?? null
  const [remoto, setRemoto] = React.useState<ProgressoSalvo | null>(null)

  // Conta logada: o registro do banco vence se for mais recente (outro aparelho).
  // Sem cookie de sessão não há conta: nenhuma chamada ao servidor.
  React.useEffect(() => {
    if (!temSessao()) return
    let ativo = true
    getUltimoProgresso()
      .then((p) => {
        if (ativo && p) setRemoto(deRemoto(p))
      })
      .catch(() => {})
    return () => {
      ativo = false
    }
  }, [])

  const registro = remoto && (!local || remoto.em > local.em) ? remoto : local
  return destinoDe(registro, padrao, rotuloPadrao)
}

export function Continuar({ padrao, rotuloPadrao, className, secundario = false }: ContinuarProps) {
  const destino = useRetomada(padrao, rotuloPadrao)

  return (
    <Button
      asChild
      variant={secundario ? "secundaria" : "primaria"}
      className={cn("h-auto min-h-12 max-w-full whitespace-normal py-3 text-center leading-[1.2]", className)}
    >
      <Link href={destino.href} data-acao={destino.retomada ? "continuar" : "ler"} prefetch suppressHydrationWarning>
        {destino.rotulo}
      </Link>
    </Button>
  )
}
