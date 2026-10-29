import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { SectionHeader } from "@/components/koru/section-header"
import { getPerguntasPublicas } from "@/components/perguntas/dados"
import { Pergunte } from "@/components/perguntas/pergunte"
import { EstadoVazio } from "@/components/ui/estado-vazio"
import { getImagem } from "@/lib/data/images"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"

/*
 * Perguntas ao mundo (P3, MUN-05). No topo, o campo "Pergunte ao mundo".
 * Abaixo, o acordeão de FAQ com as conversas que a autora aprovou.
 * Sem datas, contadores nem números de página.
 */

export const metadata: Metadata = {
  title: "Perguntas ao mundo",
  description: "O que já perguntaram ao Akwu, e o que ele respondeu.",
}

interface Props {
  searchParams: Promise<{ pagina?: string }>
}

export default async function PerguntasAoMundoPage({ searchParams }: Props) {
  const { pagina: bruto } = await searchParams
  const pagina = Math.max(1, Number.parseInt(bruto ?? "1", 10) || 1)

  return (
    <div className="site-container pb-24 pt-10 md:pt-[66px]">
      <div className="mx-auto flex max-w-[760px] flex-col gap-10">
        <header className="flex flex-col gap-3">
          <h1 className="font-serif text-title font-medium uppercase tracking-[0.011em] sm:text-caps md:text-caps-lg">Perguntas ao mundo</h1>
          <p className="font-serif text-obra">O que já perguntaram ao Akwu, e o que ele respondeu.</p>
        </header>

        <Pergunte />

        <section aria-labelledby="ja-perguntaram">
          <SectionHeader id="ja-perguntaram" titulo="Já perguntaram" />
          {/* PERF-01: título e campo saem no 1º flush; só a lista espera o banco. */}
          <Suspense key={pagina} fallback={<ListaCarregando />}>
            <ListaPerguntas pagina={pagina} />
          </Suspense>
        </section>
      </div>
    </div>
  )
}

function ListaCarregando() {
  return (
    <div aria-hidden className="flex flex-col">
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="mt-px h-[52px] w-full rounded-none" />
      ))}
    </div>
  )
}

async function ListaPerguntas({ pagina }: { pagina: number }) {
  // Banco fora do ar: o campo "Pergunte ao mundo" continua na tela e só a
  // lista mostra o erro, com 1 ação (HEU-02), em vez da página inteira cair.
  const lido = await getPerguntasPublicas(pagina).catch(() => null)
  const { itens, temMais } = lido ?? { itens: [], temMais: false }
  const imagemVazio = !lido || itens.length === 0 ? await getImagem("slot-vazio", "home") : null

  return (
    <>
          {!lido ? (
            <EstadoVazio imagem={imagemVazio}
              frase="As perguntas não abriram agora. Tente de novo em instantes."
              acao={
                <Button asChild variant="secundaria" className="w-full md:w-auto">
                  <Link href={pagina > 1 ? `/perguntas-ao-mundo?pagina=${pagina}` : "/perguntas-ao-mundo"}>Tentar de novo</Link>
                </Button>
              }
            />
          ) : itens.length === 0 ? (
            pagina === 1 ? (
              <EstadoVazio imagem={imagemVazio} frase="O Bomi Veh ainda não recebeu perguntas." />
            ) : (
              <EstadoVazio imagem={imagemVazio}
                frase="Não há mais perguntas por aqui."
                acao={
                  <Button asChild variant="secundaria" className="w-full md:w-auto">
                    <Link href="/perguntas-ao-mundo">Voltar à primeira página</Link>
                  </Button>
                }
              />
            )
          ) : (
            <Accordion>
              {itens.map((p) => (
                <AccordionItem key={p.id} value={p.id}>
                  <AccordionTrigger>{p.pergunta}</AccordionTrigger>
                  <AccordionContent className="flex flex-col gap-3">
                    {p.resposta.map((par, i) => (
                      <p key={i}>{par}</p>
                    ))}
                    {p.continua && (
                      <Link
                        href={`/perguntas-ao-mundo/${p.id}`}
                        className="inline-flex min-h-11 items-center self-start font-sans text-ui underline underline-offset-4"
                      >
                        Ler a conversa inteira
                      </Link>
                    )}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          )}

          {(temMais || pagina > 1) && (
            <nav aria-label="Mais perguntas" className="mt-8 flex justify-between gap-4">
              {pagina > 1 ? (
                <Link
                  href={pagina === 2 ? "/perguntas-ao-mundo" : `/perguntas-ao-mundo?pagina=${pagina - 1}`}
                  className="inline-flex min-h-11 items-center text-ui underline underline-offset-4"
                >
                  Mais recentes
                </Link>
              ) : (
                <span />
              )}
              {temMais && (
                <Link
                  href={`/perguntas-ao-mundo?pagina=${pagina + 1}`}
                  className="inline-flex min-h-11 items-center text-ui underline underline-offset-4"
                >
                  Mais antigas
                </Link>
              )}
            </nav>
          )}
    </>
  )
}
