"use client"

import { useActionState } from "react"

import { entrarNoSite } from "./actions"

export function AcessoForm({ next }: { next: string }) {
  const [erro, enviar, enviando] = useActionState(entrarNoSite, null)
  return (
    <form action={enviar} className="mt-8 flex w-full flex-col gap-3">
      <input type="hidden" name="next" value={next} />
      <label htmlFor="senha" className="text-ui font-medium">
        Senha
      </label>
      <input
        id="senha"
        name="senha"
        type="password"
        autoComplete="current-password"
        required
        autoFocus
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? "senha-erro" : undefined}
        className="h-12 rounded-md border border-ink bg-paper px-4 text-ui outline-none focus-visible:ring-2 focus-visible:ring-ink"
      />
      {erro && (
        <p id="senha-erro" role="alert" className="text-ui">
          {erro}
        </p>
      )}
      <button
        type="submit"
        disabled={enviando}
        className="mt-2 inline-flex h-12 items-center justify-center rounded-full bg-ink px-6 text-ui font-medium text-paper disabled:cursor-progress"
      >
        {enviando ? "Entrando…" : "Entrar"}
      </button>
    </form>
  )
}
