/*
 * "Neste conto" (P3, MUN-01). Assinatura congelada: `NesteConto({ personagens })`.
 * Lista os personagens citados no texto, cada um a 1 toque da ficha.
 * Mora dentro do painel do Sumário (LeituraShell `extras`): no desktop o
 * painel é lateral e a ficha fica a 1 toque; no mobile o Sumário é um sheet,
 * então são 2 toques (Sumário → personagem). Voltar do navegador devolve a
 * leitora ao mesmo ponto do texto (rolagem do documento).
 * A lista vem de `personagensCitados(markdown)` em lib/glossary.ts.
 * Server Component (PERF-03): a página passa o próprio caminho (`origem`),
 * e a tabela de personagens não vai para o JS do leitor.
 */

import Link from "next/link"

import { CORES_PERSONAGEM, type CharacterSlug } from "@/lib/characters"
import { CharacterDot } from "@/components/koru/character-dot"

interface NesteContoProps {
  /** Personagens citados no texto, na ordem de aparição. */
  personagens: readonly CharacterSlug[]
  /** Título do bloco: "Neste conto" (padrão) ou "Neste capítulo" no livro. */
  titulo?: string
  /** Caminho da leitura (ex.: "/contos/amara"), para o "Voltar ao texto" da ficha. */
  origem?: string
}

export function NesteConto({ personagens, titulo = "Neste conto", origem }: NesteContoProps) {
  // A ficha recebe a leitura de origem e mostra "Voltar ao texto" (MUN-01).
  const de = origem ? `?de=${encodeURIComponent(origem)}` : ""
  if (personagens.length === 0) return null
  return (
    // O bloco aparece duas vezes (painel lateral e sheet do mobile): o nome
    // da seção vem de aria-label, sem id que se repetiria no documento.
    <section aria-label={titulo} data-slot="neste-conto" className="mt-6">
      <h2 className="border-b border-ink pb-2 text-leitura-rotulo">
        {titulo}
      </h2>
      <ul>
        {personagens.map((slug) => {
          const nome = CORES_PERSONAGEM[slug].rotulo
          return (
            <li key={slug} className="border-b border-mist-200">
              <Link
                href={`/personagens/${slug}${de}`}
                className="group flex min-h-11 items-center gap-2.5 py-1.5 font-sans text-ui transition-colors duration-150 hover:bg-mist-50"
              >
                <CharacterDot personagem={slug} label={nome} decorativa />
                <span className="wght-hover">{nome}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
