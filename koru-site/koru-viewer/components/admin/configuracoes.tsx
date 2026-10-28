"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"

/*
 * Configurações: só a chave da IA das perguntas ao mundo. Testar é 1 toque.
 * Cada controle tem ajuda na própria tela e salvar a chave tem Desfazer (ADM-06).
 * Trocar a chave pela tela só existe no computador de edição; no site no ar
 * ela fica nas variáveis da hospedagem.
 */

const validarChave = (v: string) =>
  !v.trim() ? "Cole a senha." : v.trim().startsWith("sk-ant-") ? null : "A senha começa com sk-ant-. Confira e cole de novo."

export function Configuracoes({ ligada, podeTrocar }: { ligada: boolean; podeTrocar: boolean }) {
  const [chave, setChave] = React.useState("")
  const [erro, setErro] = React.useState<string | null>(null)
  // HEU-01: ocupado (aria-busy) já no toque e 1 só envio com 2 cliques.
  const [salvando, setSalvando] = React.useState(false)

  async function testar() {
    const res = await fetch("/api/settings/test", { method: "POST" })
    const dados = await res.json().catch(() => ({}))
    if (res.ok && dados.ok) toast.sucesso("A IA respondeu. Está tudo certo.")
    else toast.erro(dados.error ?? "A IA não respondeu. Confira a senha e teste de novo.")
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    const problema = validarChave(chave)
    setErro(problema)
    if (problema || salvando) return
    setSalvando(true)
    let res: Response | null = null
    let dados: { error?: string } = {}
    try {
      res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: chave.trim() }),
      })
      dados = await res.json().catch(() => ({}))
    } catch {
      res = null
    } finally {
      setSalvando(false)
    }
    if (!res?.ok) {
      toast.erro(dados.error ?? "Não deu para salvar. Confira a conexão e tente de novo.")
      return
    }
    setChave("")
    toast.sucesso("Senha salva. Reinicie o site para usar a nova.", { desfazer: desfazerChave })
  }

  async function desfazerChave() {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ desfazer: true }),
    })
    const dados = await res.json().catch(() => ({}))
    if (res.ok) toast.aviso("A senha anterior voltou.")
    else toast.erro(dados.error ?? "Não deu para desfazer. Tente de novo.")
  }

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-3 border-b border-ink pb-6 sm:flex-row sm:items-center">
        <p className="flex flex-1 items-center gap-2 text-ui">
          <span
            aria-hidden="true"
            className={ligada ? "size-3 rounded-full border border-ink bg-pinho" : "size-3 rounded-full border border-ink bg-coral"}
          />
          <span>
            IA das perguntas ao mundo: <span className="font-bold">{ligada ? "ligada" : "desligada"}</span>
          </span>
        </p>
        <Button variant="secundaria" onClick={testar} aria-describedby="ajuda-testar">
          Testar agora
        </Button>
      </div>
      <p id="ajuda-testar" className="-mt-6 text-caption">
        A IA responde às perguntas que as leitoras fazem sobre o mundo. Testar não gasta nada visível para elas.
      </p>

      {podeTrocar && (
        <form onSubmit={salvar} className="flex flex-col gap-3" noValidate>
          <Label htmlFor="chave-ia">Nova senha da IA</Label>
          <p id="ajuda-chave" className="text-caption">
            Cole a senha da IA, que começa com sk-ant-. Ao salvar, o aviso traz Desfazer, que devolve a senha anterior.
          </p>
          <Input
            id="chave-ia"
            type="password"
            autoComplete="off"
            aria-describedby="ajuda-chave"
            value={chave}
            onChange={(e) => setChave(e.target.value)}
            validar={validarChave}
            erro={erro}
          />
          <Button type="submit" variant="secundaria" className="self-start" carregando={salvando}>
            Salvar senha
          </Button>
        </form>
      )}
    </div>
  )
}
