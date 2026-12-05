import type { Metadata } from "next"

import Link from "next/link"
import { redirect } from "next/navigation"
import { ArrowLeftIcon } from "@phosphor-icons/react/dist/ssr/ArrowLeft"

import { createClient } from "@/lib/supabase/server"
import { senhaUnica } from "@/lib/acesso"
import { getImagem } from "@/lib/data/images"
import { GrafismoDoppler } from "@/components/koru/grafismo-doppler"
import { Imagem } from "@/components/ui/imagem"
import { cn } from "@/lib/utils"
import { EntrarForm } from "./entrar-form"
import { ContaPainel } from "./conta-painel"

/*
 * /entrar (P4, A11Y-09, ANL-02). Entrar é opcional: serve para guardar onde
 * a leitora parou em qualquer aparelho. E-mail e senha ou Google; criar
 * conta é um link secundário (sem abas). Com sessão, a mesma rota é o
 * perfil: quem entrou, sair e o controle de medição.
 * Aviso de medição em 2 frases, com o opt-out (contrato P6: definirOptOut).
 *
 * Layout (referência da autora, 2026-12-04): sem cabeçalho nem rodapé do
 * site. A imagem do slot "entrar" (ou, sem imagem, o grafismo Doppler do
 * slot) cobre a tela desfocada; por cima, um cartão paper dividido: a mesma
 * imagem nítida à esquerda e, à direita, voltar, título e formulário.
 * Medição automática, sem aviso nesta tela (pedido da autora, 2026-12-04). No celular a imagem vira uma faixa acima do texto.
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
  if (
    !next ||
    !next.startsWith("/") ||
    next.startsWith("//") ||
    next.startsWith("/\\")
  )
    return "/"
  return next
}

/** Grafismo sem imagem enviada: o par azul-frio e rosa, em colunas (escolha da autora, 2026-12-04). */
const GRAFISMO = "personagens/temiku"

const ERROS: Record<string, string> = {
  oauth: "Não foi possível entrar com o Google. Tente com e-mail e senha.",
  callback: "A entrada não terminou. Tente de novo.",
}

export default async function EntrarPage({
  searchParams,
}: {
  searchParams: Busca
}) {
  const params = await searchParams
  const destino = destinoSeguro(primeiro(params.next))
  const criar = primeiro(params.criar) === "1"
  const erroInicial = ERROS[primeiro(params.error) ?? ""] ?? null
  // Senha única (sem Supabase): a senha do site já vale para o admin, não há conta para entrar.
  if (senhaUnica()) redirect(destino === "/" ? "/admin" : destino)

  const imagem = await getImagem("slot-entrar", "home")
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
        className="sr-only focus:not-sr-only focus:fixed focus:top-[max(10px,env(safe-area-inset-top))] focus:left-[max(18px,env(safe-area-inset-left))] focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-4 focus:text-ui focus:font-medium focus:text-paper"
      >
        Pular para o conteúdo
      </a>
      {/* Fundo: o grafismo, sempre (decorativo). A ilustração da autora
          entra só no cartão. Desfoque leve e colunas mais finas: o gerador
          faz 4 a 7 colunas por desenho, então o fundo repete o desenho lado a
          lado (espelhado a cada cópia) em vez de mexer no gerador, que serve
          o site inteiro (pedido da autora, 2026-12-04). */}
      <div
        aria-hidden
        className="fixed inset-0 -z-10 overflow-hidden bg-mist-100"
      >
        <div className="absolute -inset-3 flex blur-xs">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className={cn(
                "relative h-full flex-1",
                i % 2 === 1 && "-scale-x-100",
                i > 1 && "max-lg:hidden",
              )}
            >
              <GrafismoDoppler
                chave={GRAFISMO}
                ajuste="cobrir"
                proporcao={0.5}
              />
            </div>
          ))}
        </div>
      </div>

      <main
        id="conteudo"
        tabIndex={-1}
        className="grid min-h-dvh place-items-center px-[max(18px,env(safe-area-inset-left))] py-6 lg:py-8"
      >
        <div className="grid h-[min(800px,calc(100dvh-3rem))] w-full max-w-[420px] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-lg bg-paper p-2 shadow-sheet lg:h-[680px] lg:max-w-[1080px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:grid-rows-1">
          {/* Imagem nítida: faixa no celular, metade do cartão no desktop. */}
          <div className="relative aspect-[2] overflow-hidden rounded-md bg-mist-100 lg:aspect-auto">
            {imagem ? (
              <Imagem
                src={imagem.url}
                alt={imagem.alt}
                fill
                sizes="(min-width: 1024px) 540px, calc(100vw - 52px)"
                className="object-cover"
                priority
              />
            ) : (
              <GrafismoDoppler
                chave={GRAFISMO}
                ajuste="cobrir"
                proporcao={{ base: 2, lg: 0.8 }}
                prioridade
              />
            )}
          </div>

          <div className="flex min-h-0 flex-col overflow-y-auto px-4 pt-4 pb-6 lg:px-10 lg:pt-5 lg:pb-8">
            <Link
              href={destino}
              className="-ml-1 inline-flex min-h-11 centro-otico items-center gap-1.5 self-start px-1 text-ui font-medium"
            >
              <ArrowLeftIcon size={16} aria-hidden />
              <span>Voltar</span>
            </Link>

            {/* Altura fixa (pedido da autora): o bloco centra no espaço livre e,
                com campo a mais ou erro, rola dentro do cartão em vez de esticá-lo. */}
            <div className="my-auto flex flex-col py-1">
              <h1>
                <span className="block font-sans text-obra">
                  {email
                    ? "Sua conta no Korú"
                    : criar
                      ? "Criar conta no Korú"
                      : "Entrar no Korú"}
                </span>
                <span className="mt-2 block font-display text-leitura-secao font-light text-balance">
                  A memória guarda onde você parou
                </span>
              </h1>

              {email ? (
                <ContaPainel email={email} />
              ) : (
                <EntrarForm
                  criar={criar}
                  destino={destino}
                  erroInicial={erroInicial}
                />
              )}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
