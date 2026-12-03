import type { Metadata } from "next"

import { CanaisConexao, canaisConexao, ResumoCanais } from "@/components/admin/conexoes"
import { EnderecoCanal } from "@/components/admin/conexoes-endereco"
import { TrocarObra } from "@/components/admin/conexoes-trocar-obra"
import { CopiarSubstack } from "@/components/social/copiar-substack"
import { PecaInstagram } from "@/components/social/peca-instagram"
import { BotaoLink } from "@/components/ui/botao-link"
import { getCatalogo } from "@/lib/data/catalog"
import { lerLinksCanais } from "@/lib/social/canais"
import { dadosDaPeca } from "@/lib/social/render"
import { textoParaSubstack } from "@/lib/social/substack"
import { lerTexto } from "../../_lib/textos"
import { salvarEnderecoCanal } from "./acoes"

export const metadata: Metadata = { title: "Conexões" }

interface Props {
  searchParams: Promise<{ obra?: string }>
}

const ORDEM = ["biblia/", "contos/", "livro/"] as const
const secao = (slug: string) => ORDEM.findIndex((p) => slug.startsWith(p))

/*
 * Conexões (R6, ADM-14; tarefas A3 e A5). Ordem = importância = DOM:
 *   0. título e o estado dos 4 canais numa frase (A5 à vista sem rolar);
 *   1. divulgar uma obra, a tarefa frequente, com a ação primária no 1º
 *      viewport (HIE-03): "Obra escolhida" (rótulo que descreve o grupo,
 *      HIE-03) com "Trocar de obra" ao lado (obras na ordem do site,
 *      FLX-01); a peça já gerada ("Baixar imagem e copiar legenda" é a
 *      única ação primária, A3 = 3 toques); "Levar para o Substack";
 *   2. estado dos canais em detalhe: o que faz, o que precisa, passo a
 *      passo, endereços (Instagram, Substack) e o que seria automático.
 * Um só nível de subtítulo dentro de Divulgar (h3 de 16px, ADM-11).
 * Respiro (HIE-02): entre seções 32/48; dentro delas 16/24 (razão 2).
 */
export default async function ConexoesPage({ searchParams }: Props) {
  const pedido = (await searchParams).obra
  const [catalogo, links] = await Promise.all([getCatalogo(), lerLinksCanais()])
  const publicadas = catalogo
    .filter((o) => o.estado === "no_ar" && secao(o.slug) >= 0)
    .sort((a, b) => secao(a.slug) - secao(b.slug) || a.ordem - b.ordem)
  const obra = publicadas.find((o) => o.slug === pedido) ?? publicadas[0] ?? null
  const peca = obra ? dadosDaPeca(obra.slug) : null
  const texto = obra ? await lerTexto(obra.slug) : null
  const substack = texto ? textoParaSubstack(texto.corpo) : null

  const canais = canaisConexao({ instagramUrl: links.instagram, substackUrl: links.substack }).map((c) =>
    c.id === "instagram" || c.id === "substack"
      ? {
          ...c,
          campo: (
            <EnderecoCanal
              canal={c.id}
              valor={links[c.id]}
              origem={links.origem[c.id]}
              salvar={salvarEnderecoCanal}
            />
          ),
        }
      : c
  )

  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-title font-light md:text-title-lg">Conexões</h1>
        <ResumoCanais canais={canais} />
      </div>

      <section id="divulgar" aria-labelledby="divulgar-titulo" className="flex scroll-mt-20 flex-col gap-4 md:gap-6">
        <h2 id="divulgar-titulo" className="font-serif text-obra font-bold">
          Divulgar uma obra
        </h2>
        {obra && peca ? (
          <>
            <div className="flex flex-col gap-1" data-slot="obra-escolhida">
              <p id="obra-escolhida-rotulo" className="text-ui text-ink-muted">
                Obra escolhida
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                <p aria-describedby="obra-escolhida-rotulo" className="font-display text-obra font-light">
                  {/* mesmo nome do menu "Trocar de obra" (o título do catálogo) */}
                  {obra.titulo}
                </p>
                <TrocarObra obras={publicadas.map((o) => ({ slug: o.slug, titulo: o.titulo }))} atual={obra.slug} />
              </div>
            </div>
            <div className="flex flex-col gap-3" data-slot="bloco-peca">
              <h3 className="text-ui font-bold">Peça para o Instagram e outras redes</h3>
              <PecaInstagram chave={peca.chave} href={peca.href} titulo={peca.titulo} frase={peca.frase} alt={peca.alt} />
            </div>
            {substack && (
              <div id="substack-obra" className="flex scroll-mt-20 flex-col gap-3 border-t border-mist-200 pt-4" data-slot="bloco-substack">
                <h3 className="text-ui font-bold">Levar para o Substack</h3>
                <CopiarSubstack
                  chave={obra.slug}
                  href={obra.href}
                  titulo={substack.titulo ?? peca.titulo}
                  subtitulo={substack.subtitulo}
                  html={substack.html}
                  texto={substack.texto}
                />
              </div>
            )}
          </>
        ) : (
          <div className="flex flex-col items-start gap-4" data-slot="sem-obras">
            <p className="max-w-[40ch] font-serif text-obra">Ainda não há obra publicada para divulgar.</p>
            <BotaoLink href="/admin">Publicar um texto</BotaoLink>
          </div>
        )}
      </section>

      <CanaisConexao canais={canais} />
    </div>
  )
}
