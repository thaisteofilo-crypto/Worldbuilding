"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { ArrowClockwiseIcon, DownloadSimpleIcon, LinkSimpleIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/*
 * A ação principal de Site → Contas (R6: PAR-03, HEU-11): exatamente 1
 * primária, que muda com o estado da tela.
 *   - com contas: "Baixar a lista" (planilha .csv com nome, e-mail e data);
 *   - sem contas: "Copiar o link para criar conta" (o convite para mandar);
 *   - erro ao carregar: "Tentar de novo" (recarrega só os dados).
 * Nada sai do admin sozinho: baixar e copiar são gestos da autora.
 */

export interface ContaLinha {
  nome: string | null
  email: string
  desde: string
}

const celula = (v: string) => `"${v.replace(/"/g, '""')}"`

export function csvDeContas(contas: ContaLinha[]): string {
  const linhas = contas.map((c) => [c.nome ?? "", c.email, c.desde.slice(0, 10)].map(celula).join(","))
  return ["Nome,E-mail,Desde", ...linhas].join("\r\n")
}

export function ContasAcao({ contas }: { contas: ContaLinha[] | null }) {
  const router = useRouter()

  if (contas === null) {
    return (
      <Button onClick={() => router.refresh()}>
        <ArrowClockwiseIcon aria-hidden="true" />
        Tentar de novo
      </Button>
    )
  }

  if (contas.length === 0) {
    return (
      <Button
        onClick={async () => {
          const link = `${window.location.origin}/entrar`
          try {
            await navigator.clipboard.writeText(link)
            toast.sucesso("Link copiado. Mande para quem quiser criar conta.")
          } catch {
            toast.erro(`Não deu para copiar. O link é ${link}`)
          }
        }}
      >
        <LinkSimpleIcon aria-hidden="true" />
        Copiar o link para criar conta
      </Button>
    )
  }

  return (
    <Button
      onClick={() => {
        // BOM no início: o Excel abre os acentos certos.
        const blob = new Blob(["﻿" + csvDeContas(contas)], { type: "text/csv;charset=utf-8" })
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `contas-koru-${new Date().toISOString().slice(0, 10)}.csv`
        a.click()
        setTimeout(() => URL.revokeObjectURL(url), 1000)
        toast.sucesso(`Lista baixada: ${contas.length} ${contas.length === 1 ? "conta" : "contas"}.`)
      }}
    >
      <DownloadSimpleIcon aria-hidden="true" />
      Baixar a lista
    </Button>
  )
}
