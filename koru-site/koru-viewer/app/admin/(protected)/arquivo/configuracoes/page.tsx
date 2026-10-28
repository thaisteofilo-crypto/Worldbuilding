import type { Metadata } from "next"
import Link from "next/link"

import { Configuracoes, type CampoConfig, type SecaoConfig } from "@/components/admin/configuracoes"
import { CHAVE_TITULO, lerConfigSite } from "@/lib/config-site"
import { iaLigada } from "@/lib/ia/chave"
import { get, getSiteContent } from "@/lib/site-content"
import { itensDe } from "../../../_lib/imagens"

export const metadata: Metadata = { title: "Configurações" }

const CHAMADAS: Omit<CampoConfig, "valor">[] = [
  { chave: "section.livro.description", rotulo: "Chamada do Livro", ajuda: "Uma ou duas frases sobre a história de Temiku." },
  { chave: "section.contos.description", rotulo: "Chamada dos Contos", ajuda: "Uma ou duas frases sobre os contos." },
  { chave: "section.biblia.description", rotulo: "Chamada do Mundo", ajuda: "Uma ou duas frases sobre a bíblia e os personagens." },
  { chave: "footer.copyright", rotulo: "Rodapé", ajuda: "A linha de direitos no fim de todas as páginas.", linhas: 1 },
]

const SECOES: SecaoConfig[] = ["site", "abertura", "chamadas", "perguntas"]

interface Props {
  searchParams: Promise<{ abrir?: string }>
}

/*
 * Configurações (ADM-06): uma página só, em sanfona. Também é a única tela
 * que grava os textos da home (ADM-01); /admin/arquivo/home redireciona aqui.
 */
export default async function ConfiguracoesPage({ searchParams }: Props) {
  const [{ abrir }, conteudo, config, imagensHome] = await Promise.all([
    searchParams,
    getSiteContent(),
    lerConfigSite(),
    itensDe("home"),
  ])
  const inicio = imagensHome.find((i) => i.chave === "slot-inicio")
  const secao = SECOES.find((s) => s === abrir)

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/arquivo" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Arquivo
      </Link>
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">Configurações</h1>
        <p className="mt-2 text-ui">Abra uma seção e mude o que quiser. Tudo salva sozinho e o aviso traz Desfazer.</p>
      </div>
      <Configuracoes
        abrir={secao}
        titulo={{
          chave: CHAVE_TITULO,
          rotulo: "Título do site",
          ajuda: "Até 60 letras. Aparece na aba do navegador e nos links compartilhados.",
          valor: config.titulo,
          linhas: 1,
          max: 60,
        }}
        abertura={{
          chave: "hero.tagline",
          rotulo: "Frase de abertura",
          ajuda: "Aparece embaixo do nome Korú, no topo da página inicial.",
          valor: get(conteudo, "hero.tagline"),
        }}
        imagemInicio={
          inicio && {
            chave: inicio.chave,
            titulo: "Imagem do topo",
            onde: "A imagem grande no topo da página inicial. A antiga fica guardada e volta com Desfazer.",
            url: inicio.url,
            alt: inicio.alt,
          }
        }
        chamadas={CHAMADAS.map((c) => ({ ...c, valor: get(conteudo, c.chave) }))}
        perguntasLigadas={config.perguntasLigadas}
        iaLigada={iaLigada()}
        podeTrocarSenha={process.env.NODE_ENV !== "production"}
      />
    </div>
  )
}
