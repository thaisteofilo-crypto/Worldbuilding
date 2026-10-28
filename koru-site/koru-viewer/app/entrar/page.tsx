import type { Metadata } from "next"

import { createClient } from "@/lib/supabase/server"
import { IlustracaoSlot } from "@/components/koru/ilustracao-slot"
import { SiteHeader } from "@/components/nav/site-header"
import { SiteFooter } from "@/components/nav/site-footer"
import { EntrarForm } from "./entrar-form"
import { ContaPainel } from "./conta-painel"
import { AvisoMedicao } from "./aviso-medicao"

/*
 * /entrar (P4, A11Y-09, ANL-02). Entrar é opcional: serve para guardar onde
 * a leitora parou em qualquer aparelho. E-mail e senha ou Google; criar
 * conta é um link secundário (sem abas). Com sessão, a mesma rota é o
 * perfil: quem entrou, sair e o controle de medição.
 * Aviso de medição em 2 frases, com o opt-out (contrato P6: definirOptOut).
 */

export const metadata: Metadata = {
  title: "Entrar",
  robots: { index: false },
}

type Busca = Promise<Record<string, string | string[] | undefined>>

function primeiro(v: string | string[] | undefined): string | undefined {
  return Array.isArray(v) ? v[0] : v
}

/** Só caminhos internos (evita redirecionamento aberto). */
function destinoSeguro(next: string | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return "/"
  return next
}

const ERROS: Record<string, string> = {
  oauth: "Não foi possível entrar com o Google. Tente com e-mail e senha.",
  callback: "A entrada não terminou. Tente de novo.",
}

export default async function EntrarPage({ searchParams }: { searchParams: Busca }) {
  const params = await searchParams
  const destino = destinoSeguro(primeiro(params.next))
  const criar = primeiro(params.criar) === "1"
  const erroInicial = ERROS[primeiro(params.error) ?? ""] ?? null

  let email: string | null = null
  try {
    const supabase = await createClient()
    const { data } = await supabase.auth.getUser()
    email = data?.user?.email ?? null
  } catch {
    email = null
  }

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[max(18px,env(safe-area-inset-left))] focus:top-[max(10px,env(safe-area-inset-top))] focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-4 focus:text-ui focus:font-medium focus:text-paper"
      >
        Pular para o conteúdo
      </a>
      <SiteHeader modo="padrao" />
      <main id="conteudo" tabIndex={-1} className="site-container pb-20 pt-8 md:pb-32 md:pt-14">
        <div className="mx-auto flex w-full max-w-[420px] flex-col">
          <IlustracaoSlot nome="entrar" alt="" proporcao={2} prioridade className="max-w-[320px]" />
          <h1 className="mt-6 text-center font-serif text-title font-medium uppercase tracking-[0.04em] md:mt-8">
            {email ? "Sua conta" : criar ? "Criar conta" : "Entrar"}
          </h1>
          {email ? (
            <ContaPainel email={email} />
          ) : (
            <>
              <p className="mt-3 text-center text-ui">
                É opcional: serve para guardar onde você parou, em qualquer aparelho.
              </p>
              <EntrarForm criar={criar} destino={destino} erroInicial={erroInicial} />
            </>
          )}
          <AvisoMedicao />
        </div>
      </main>
      <SiteFooter />
    </>
  )
}
