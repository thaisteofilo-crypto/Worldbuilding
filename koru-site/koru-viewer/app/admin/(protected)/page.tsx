import type { Metadata } from "next"
import Link from "next/link"
import { PlusIcon } from "@phosphor-icons/react/dist/ssr"

import { AtualizarSozinho } from "@/components/admin/atualizar-sozinho"
import { LinhaSaude } from "@/components/admin/linha-saude"
import { ListaTextos } from "@/components/admin/lista-textos"
import { SeuSiteEm3Passos } from "@/components/admin/primeiros-passos"
import { Button } from "@/components/ui/button"
import { passosDoSite } from "../_lib/passos"
import { saudeDoSite } from "../_lib/saude"
import { listarTextos } from "../_lib/textos"

export const metadata: Metadata = { title: "Escrever" }

interface Props {
  searchParams: Promise<{ saude?: string }>
}

/*
 * Entrada do admin = "Escrever" (ADM-01): 1 ação primária ("Novo texto",
 * a única pílula preta da tela, ADMIN-UX),
 * a linha de saúde logo abaixo (ADM-04), o "Seu site em 3 passos" enquanto
 * falta algum (ADM-06) e a lista de textos. Imagens, banners, perguntas e
 * configurações moram só em Arquivo (sem atalho repetido aqui).
 */
export default async function EscreverPage({ searchParams }: Props) {
  const { saude: simular } = await searchParams
  const [textos, saude] = await Promise.all([listarTextos(), saudeDoSite(simular)])
  const passos = await passosDoSite(textos, saude)

  const hora = Number(new Intl.DateTimeFormat("pt-BR", { hour: "numeric", hour12: false, timeZone: "America/Sao_Paulo" }).format(new Date()))
  const saudacao = hora < 12 ? "Bom dia" : hora < 18 ? "Boa tarde" : "Boa noite"

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-title font-medium md:text-title-lg">{saudacao}, Thais.</h1>
            <p className="mt-2 text-ui">Escreva, publique e acompanhe seus textos. Para começar um, toque em Novo texto.</p>
          </div>
          <Button asChild>
            <Link href="/admin/texto/novo">
              <PlusIcon aria-hidden="true" />
              Novo texto
            </Link>
          </Button>
        </div>
        <LinhaSaude saude={saude} />
      </div>
      <SeuSiteEm3Passos passos={passos} />
      <section id="textos" aria-label="Textos" className="scroll-mt-20">
        <ListaTextos textos={textos} />
      </section>
      <AtualizarSozinho segundos={60} />
    </div>
  )
}
