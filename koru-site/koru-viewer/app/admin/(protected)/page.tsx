import type { Metadata } from "next"
import { cookies } from "next/headers"
import Link from "next/link"

import { AtualizarSozinho } from "@/components/admin/atualizar-sozinho"
import { CartoesPainel } from "@/components/admin/cartoes-painel"
import { LinhaSaude } from "@/components/admin/linha-saude"
import { ListaTextos } from "@/components/admin/lista-textos"
import { COOKIE_PRIMEIROS_PASSOS, PrimeirosPassos } from "@/components/admin/primeiros-passos"
import { Button } from "@/components/ui/button"
import { saudeDoSite } from "../_lib/saude"
import { listarConversas } from "../_lib/conversas"
import { listarTextos } from "../_lib/textos"

export const metadata: Metadata = { title: "Escrever" }

interface Props {
  searchParams: Promise<{ saude?: string }>
}

/*
 * Entrada do admin = "Escrever" (ADM-01): "Novo texto" em pílula sage (a
 * única pílula preta da tela fica nos primeiros passos, IDV-04),
 * a linha de saúde logo abaixo (ADM-04), os primeiros passos (ADM-06) e a
 * lista com busca e rascunhos primeiro.
 */
export default async function EscreverPage({ searchParams }: Props) {
  const { saude: simular } = await searchParams
  const [textos, saude, biscoitos] = await Promise.all([listarTextos(), saudeDoSite(simular), cookies()])
  // HEU-02 (CLS): o servidor já sabe se o painel está escondido; nada pula na hidratação.
  const passosEscondidos = biscoitos.get(COOKIE_PRIMEIROS_PASSOS)?.value === "1"

  const hora = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()))
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite"
  const perguntasPendentes = (await listarConversas().catch(() => [])).filter((c) => c.oculta).length

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-title font-medium md:text-title-lg">{saudacao}, Thais.</h1>
          <Button asChild variant="secundaria">
            <Link href="/admin/texto/novo">Novo texto</Link>
          </Button>
        </div>
        <LinhaSaude saude={saude} />
      </div>
      <CartoesPainel
        dados={{
          textos: textos.length,
          rascunhos: textos.filter((t) => t.estado === "rascunho").length,
          perguntasPendentes,
        }}
      />
      <PrimeirosPassos escondidoNoServidor={passosEscondidos} />
      <section id="textos" aria-label="Textos" className="scroll-mt-20">
        <ListaTextos textos={textos} />
      </section>
      <AtualizarSozinho segundos={60} />
    </div>
  )
}
