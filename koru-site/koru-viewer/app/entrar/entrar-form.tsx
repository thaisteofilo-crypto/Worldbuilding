"use client"

/*
 * Formulário de /entrar (P4, A11Y-09): rótulos visíveis, autocomplete
 * correto, campos de 16px, validação ao sair do campo, erro ligado por
 * aria-describedby e anunciado (role=alert), colar senha e gerenciador de
 * senhas liberados. Botão com estado de carregamento e sem duplo envio.
 */

import * as React from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface EntrarFormProps {
  criar: boolean
  destino: string
  erroInicial: string | null
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validarEmail(v: string) {
  if (!v.trim()) return "Escreva seu e-mail."
  if (!EMAIL.test(v.trim())) return "Este e-mail parece incompleto. Confira o @ e o domínio."
  return null
}

function validarSenha(criar: boolean) {
  return (v: string) => {
    if (!v) return "Escreva sua senha."
    if (criar && v.length < 8) return "Use pelo menos 8 caracteres."
    return null
  }
}

/*
 * Campos no desenho da referência de /entrar (2026-12-04): preenchidos em
 * areia, sem fio, cantos de 12px. O rótulo segue no leitor de tela (sr-only)
 * e aparece como placeholder; erro e foco seguem os estados do Input.
 */
const CAMPO = "rounded-md border-transparent bg-mist-100"

export function EntrarForm({ criar, destino, erroInicial }: EntrarFormProps) {
  const [erro, setErro] = React.useState<string | null>(erroInicial)
  const [enviando, setEnviando] = React.useState(false)
  const [errosCampo, setErrosCampo] = React.useState<{ email?: string | null; senha?: string | null }>({})
  const sufixo = destino !== "/" ? `&next=${encodeURIComponent(destino)}` : ""
  const sufixoSimples = destino !== "/" ? `?next=${encodeURIComponent(destino)}` : ""

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (enviando) return
    const form = new FormData(e.currentTarget)
    const email = String(form.get("email") ?? "").trim()
    const senha = String(form.get("senha") ?? "")
    const nome = String(form.get("nome") ?? "").trim()

    const novos = { email: validarEmail(email), senha: validarSenha(criar)(senha) }
    setErrosCampo(novos)
    if (novos.email || novos.senha) {
      setErro(null)
      // O foco vai para o 1º campo com erro; a mensagem dele é lida junto
      // (aria-describedby + aria-invalid) (A11Y-09).
      const campo = e.currentTarget.elements.namedItem(novos.email ? "email" : "senha")
      if (campo instanceof HTMLElement) campo.focus()
      return
    }

    setErro(null)
    setEnviando(true)
    try {
      const r = await fetch(criar ? "/api/auth/register" : "/api/auth/user-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(criar ? { email, password: senha, name: nome } : { email, password: senha }),
      })
      if (r.ok) {
        // Fica ocupado até a navegação terminar.
        window.location.assign(destino)
        return
      }
      setEnviando(false)
      setErro(
        r.status === 401
          ? "E-mail ou senha não conferem. Confira e tente de novo."
          : criar
            ? "Não deu para criar a conta agora. Se o e-mail já tem conta, entre por aqui."
            : "Não deu para entrar agora. Tente de novo em instantes."
      )
    } catch {
      setEnviando(false)
      setErro("Sem conexão. Confira a internet e tente de novo.")
    }
  }

  return (
    <div className="mt-8 flex flex-col">
      <form noValidate onSubmit={enviar} className="flex flex-col gap-3">
        {criar && (
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="nome" className="sr-only">Como podemos te chamar</Label>
            <Input id="nome" name="nome" type="text" autoComplete="name" placeholder="Como podemos te chamar" className={CAMPO} />
          </div>
        )}
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="sr-only">E-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="E-mail"
            className={CAMPO}
            required
            erro={errosCampo.email}
            validar={validarEmail}
            onChange={() => errosCampo.email && setErrosCampo((s) => ({ ...s, email: null }))}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="senha" className="sr-only">Senha</Label>
          <Input
            id="senha"
            name="senha"
            type="password"
            autoComplete={criar ? "new-password" : "current-password"}
            placeholder="Senha"
            className={CAMPO}
            required
            minLength={criar ? 8 : undefined}
            erro={errosCampo.senha}
            validar={validarSenha(criar)}
            onChange={() => errosCampo.senha && setErrosCampo((s) => ({ ...s, senha: null }))}
          />
        </div>

        {erro && (
          <p id="entrar-erro" role="alert" className="rounded-md border border-ink bg-mist-50 p-3 text-ui font-medium">
            {erro}
          </p>
        )}

        <Button type="submit" className="mt-2 w-full" carregando={enviando}>
          {criar ? "Criar conta" : "Entrar"}
        </Button>
      </form>

      <Button asChild variant="secundaria" className="mt-3 w-full">
        <a href={`/api/auth/google${sufixoSimples}`}>Continuar com Google</a>
      </Button>

      <p className="mt-5 flex flex-wrap items-center gap-x-1.5 text-ui">
        {criar ? (
          <>
            Já tem conta?
            <Link href={`/entrar${sufixoSimples}`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
              Entrar
            </Link>
          </>
        ) : (
          <>
            Ainda não tem conta?
            <Link href={`/entrar?criar=1${sufixo}`} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">
              Criar conta
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
