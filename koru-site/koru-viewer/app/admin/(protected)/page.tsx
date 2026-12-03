import type { Metadata } from "next"
import Link from "next/link"
import { PlusIcon } from "@phosphor-icons/react/dist/ssr"

import { AtualizarSozinho } from "@/components/admin/atualizar-sozinho"
import { LinhaSaude } from "@/components/admin/linha-saude"
import { ListaTextos } from "@/components/admin/lista-textos"
import { ProximoPasso } from "@/components/admin/primeiros-passos"
import { Button } from "@/components/ui/button"
import { proximoPasso } from "../_lib/passos"
import { saudeDoSite } from "../_lib/saude"
import { listarTextos } from "../_lib/textos"

export const metadata: Metadata = { title: "Escrever" }

interface Props {
  searchParams: Promise<{ saude?: string }>
}

/*
 * Painel do admin = "Escrever" (R6: HIE-01..03, ADM-11, PAR-03, FLX-02).
 * Faixas separadas, da mais importante para a menos (ordem visual = DOM):
 *   1. onde estou: título "Escrever" e uma frase do que se faz aqui;
 *   2. próximo passo do plano, com a ação primária (quando há o que fazer);
 *   3. saúde do site, só quando há problema (tudo bem não ocupa espaço, PAR-04);
 *   4. o plano de lançamento: Bíblia → contos → livro, cada etapa
 *      recolhível com o estado no próprio rótulo.
 * Exatamente 1 botão primário: o do próximo passo; sem ele, "Novo texto".
 * Imagens, perguntas e textos do site moram em Site (sem atalho repetido).
 */
export default async function EscreverPage({ searchParams }: Props) {
  const { saude: simular } = await searchParams
  const [textos, saude] = await Promise.all([listarTextos(), saudeDoSite(simular)])
  const passo = await proximoPasso(textos)
  const temPrimaria = Boolean(passo?.acao)

  const hora = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()))
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite"

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <header className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-col gap-2">
          <h1 className="font-display text-title font-light md:text-title-lg">Escrever</h1>
          <p className="max-w-[56ch] text-ui">{saudacao}, Thais. Escreva, publique e acompanhe o plano de lançamento.</p>
        </div>
        <Button asChild variant={temPrimaria ? "secundaria" : "primaria"}>
          <Link href="/admin/texto/novo">
            <PlusIcon aria-hidden="true" />
            Novo texto
          </Link>
        </Button>
      </header>

      {(passo || !saude.ok) && (
        <div className="flex flex-col gap-4">
          <ProximoPasso passo={passo} />
          {!saude.ok && <LinhaSaude saude={saude} />}
        </div>
      )}

      <section id="textos" aria-labelledby="plano-titulo" className="flex scroll-mt-20 flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h2 id="plano-titulo" className="font-serif text-obra font-bold">
            Plano de lançamento
          </h2>
          <p className="max-w-[56ch] text-ui">Primeiro a Bíblia do Mundo, depois os contos, depois o livro. Toque num texto para escrever, publicar ou divulgar.</p>
        </div>
        <ListaTextos textos={textos} />
      </section>
      <AtualizarSozinho segundos={60} />
    </div>
  )
}
