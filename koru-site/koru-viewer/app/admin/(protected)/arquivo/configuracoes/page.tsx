import type { Metadata } from "next"

import { Configuracoes, type CampoConfig, type SecaoConfig } from "@/components/admin/configuracoes"
import { VerPaginaInicial } from "@/components/admin/ver-pagina-inicial"
import { CHAVE_TITULO, lerConfigSite } from "@/lib/config-site"
import { iaLigada } from "@/lib/ia/chave"
import { get, getSiteContent } from "@/lib/site-content"

export const metadata: Metadata = { title: "Textos · Site" }

/*
 * Site → Textos do site (R6: HIE-03, PAR-05). Tudo o que não é imagem e a
 * leitora lê fora dos textos: título do site, frase de abertura, chamadas
 * da página inicial e o rodapé; e os ajustes de Perguntas ao mundo e da IA.
 * Antes ficava escondido em "Mais opções" sob o editor de imagens; agora é
 * uma aba própria, em sanfona (1 toque por seção), e cada campo salva
 * sozinho; a ação principal é conferir no site ("Ver a página inicial").
 * O editor de imagens ao vivo foi para Site → Imagens.
 */

/* Só o que a home pública mostra hoje (abertura + Personagens) e o rodapé (PAR-04). */
const CHAMADAS: Omit<CampoConfig, "valor">[] = [
  { chave: "section.personagens.description", rotulo: "Frase da seção Personagens", ajuda: "Uma ou duas frases que apresentam as personagens, acima das fichas." },
  { chave: "footer.copyright", rotulo: "Rodapé", ajuda: "A linha de direitos no fim de todas as páginas.", linhas: 1 },
]

const SECOES: SecaoConfig[] = ["site", "abertura", "chamadas", "perguntas"]

interface Props {
  searchParams: Promise<{ abrir?: string }>
}

export default async function TextosDoSitePage({ searchParams }: Props) {
  const [{ abrir }, conteudo, config] = await Promise.all([searchParams, getSiteContent(), lerConfigSite()])
  const secao = SECOES.find((s) => s === abrir)
  return (
    <section aria-labelledby="textos-site-titulo" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="textos-site-titulo" className="font-serif text-obra font-bold">
          Textos do site
        </h2>
        <p className="max-w-[56ch] text-ui">As frases que a leitora vê fora dos textos e os ajustes das perguntas ao mundo. Cada campo salva sozinho quando você sai dele.</p>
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
        chamadas={CHAMADAS.map((c) => ({ ...c, valor: get(conteudo, c.chave) }))}
        perguntasLigadas={config.perguntasLigadas}
        iaLigada={iaLigada()}
        podeTrocarSenha={process.env.NODE_ENV !== "production"}
      />
      {/* A ação principal desta aba: conferir as frases no lugar, como a leitora vê. */}
      <div>
        <VerPaginaInicial />
      </div>
    </section>
  )
}
