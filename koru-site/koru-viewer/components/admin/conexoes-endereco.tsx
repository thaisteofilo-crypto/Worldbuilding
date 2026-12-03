"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { erroEndereco, type CanalComEndereco } from "@/lib/social/canais-regras"

/*
 * Endereço de um canal (Instagram ou Substack) em Conexões (ADM-14, FLX-02).
 * Valida no blur com a mesma regra do servidor; "Salvar endereço" fica
 * ocupado na hora (HEU-12). Vazio + salvar apaga (o convite some).
 */

export interface EnderecoCanalProps {
  canal: CanalComEndereco
  valor: string | null
  /** "ambiente": o valor veio da configuração do servidor, não do admin. */
  origem: "admin" | "ambiente" | null
  salvar: (canal: CanalComEndereco, valor: string) => Promise<{ ok: true; valor: string | null } | { ok: false; erro: string }>
}

const EXEMPLO: Record<CanalComEndereco, string> = {
  instagram: "https://www.instagram.com/seu.perfil",
  substack: "https://seunome.substack.com",
}

const ROTULO: Record<CanalComEndereco, string> = {
  instagram: "Endereço do seu perfil no Instagram",
  substack: "Endereço da sua publicação no Substack",
}

export function EnderecoCanal({ canal, valor, origem, salvar }: EnderecoCanalProps) {
  const id = React.useId()
  const [texto, setTexto] = React.useState(valor ?? "")
  const [erro, setErro] = React.useState<string | null>(null)

  async function enviar(e?: { preventDefault(): void }) {
    e?.preventDefault()
    const local = erroEndereco(canal, texto)
    if (local) {
      setErro(local)
      return
    }
    const r = await salvar(canal, texto)
    if (!r.ok) {
      setErro(r.erro)
      return
    }
    setErro(null)
    setTexto(r.valor ?? "")
    toast.sucesso(r.valor ? "Endereço salvo." : "Endereço apagado.")
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-1.5" data-slot="endereco-canal">
      <Label htmlFor={id}>{ROTULO[canal]}</Label>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <Input
          id={id}
          type="url"
          inputMode="url"
          autoComplete="url"
          placeholder={EXEMPLO[canal]}
          value={texto}
          erro={erro}
          validar={(v) => erroEndereco(canal, v)}
          onChange={(e) => {
            setTexto(e.target.value)
            if (erro) setErro(null)
          }}
          className="sm:flex-1"
        />
        <Button type="submit" variant="secundaria" onClick={(e) => enviar(e)}>
          Salvar endereço
        </Button>
      </div>
      {origem === "ambiente" && (
        <p className="text-caption text-ink-muted">Hoje vem da configuração do servidor. O que você salvar aqui passa a valer.</p>
      )}
    </form>
  )
}
