import type { Metadata } from "next"
import Link from "next/link"
import { Suspense } from "react"

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { getPerguntasPublicas } from "@/components/perguntas/dados"
import { Pergunte } from "@/components/perguntas/pergunte"
import { EstadoVazio } from "@/components/ui/estado-vazio"
import { getImagem } from "@/lib/data/images"
import { BotaoLink } from "@/components/ui/botao-link"
import { Skeleton } from "@/components/ui/skeleton"

/*
 * Perguntas ao mundo (P3, MUN-05; R6: HIE-01..03, HEU-11).
 * Ordem = importância: título e frase (onde estou), o campo "Pergunte ao
 * mundo" (a ação da tela, 1 pílula preta), e o acordeão com as conversas
 * que a autora aprovou. Tipografia de leitura, 3 níveis na 1ª dobra
 * (HIE-01): título (text-leitura-titulo); o grupo "O que já perguntaram"
 * (h2 em text-leitura-sub, acima das perguntas em text-leitura-lede, que
 * não pesam mais que o rótulo do grupo) com a frase de abertura; e a faixa
 * de interface (rótulo do campo, botão, links, text-ui). Respostas em
 * text-leitura. Estados: carregando (esqueleto nas proporções), vazio (com a
 * próxima ação) e erro (com "Tentar de novo").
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
    <div className="site-container pb-24 pt-10 md:pt-16">
      <div className="mx-auto flex max-w-[42rem] flex-col gap-12 md:gap-16">
        <header className="flex flex-col gap-3">
          <h1 className="font-display text-leitura-titulo font-light">Perguntas ao mundo</h1>
          <p className="font-serif text-leitura-lede">Pergunte qualquer coisa sobre Korú. O mundo responde com o que está na Bíblia.</p>
        </header>

        <Pergunte />

        <section aria-labelledby="ja-perguntaram">
          <h2 id="ja-perguntaram" className="mb-2.5 border-b border-ink pb-3 font-display text-leitura-sub font-light">
            O que já perguntaram
          </h2>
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
        <Skeleton key={i} className="mt-px h-[52px] w-full rounded-sm" />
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
                <BotaoLink
                  href={pagina > 1 ? `/perguntas-ao-mundo?pagina=${pagina}` : "/perguntas-ao-mundo"}
                  variant="secundaria"
                  className="w-full md:w-auto"
                >
                  Tentar de novo
                </BotaoLink>
              }
            />
          ) : itens.length === 0 ? (
            pagina === 1 ? (
              <EstadoVazio
                imagem={imagemVazio}
                frase="Ninguém perguntou nada ainda. A primeira pergunta pode ser a sua."
                acao={
                  <BotaoLink href="#pergunte" variant="secundaria" className="w-full md:w-auto">
                    Fazer a primeira pergunta
                  </BotaoLink>
                }
              />
            ) : (
              <EstadoVazio imagem={imagemVazio}
                frase="Não há mais perguntas por aqui."
                acao={
                  <BotaoLink href="/perguntas-ao-mundo" variant="secundaria" className="w-full md:w-auto">
                    Voltar às perguntas mais recentes
                  </BotaoLink>
                }
              />
            )
          ) : (
            <Accordion>
              {itens.map((p) => (
                <AccordionItem key={p.id} value={p.id}>
                  <AccordionTrigger>{p.pergunta}</AccordionTrigger>
                  <AccordionContent className="flex max-w-none flex-col gap-[0.75lh] font-serif text-leitura">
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
