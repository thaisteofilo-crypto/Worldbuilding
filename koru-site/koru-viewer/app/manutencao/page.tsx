import type { Metadata } from "next"
import Link from "next/link"

import { CATALOGO } from "@/lib/navigation"
import { getImagem } from "@/lib/data/images"
import { coresDoPersonagem } from "@/lib/characters"
import { CharacterDot } from "@/components/koru/character-dot"
import { EstadoTela } from "@/components/nav/estado-tela"
import { SiteFooter } from "@/components/nav/site-footer"

/*
 * Manutenção (P4, HEU-02). Servida às leitoras quando o site é posto em
 * manutenção ou o banco está fora do ar (o redirecionamento é da P6, em
 * proxy.ts). Página estática: só lê a imagem do slot no build (IDV-06),
 * sem depender do banco depois. Lista os textos que
 * continuam abertos (o livro pelo começo e os contos, na ordem de leitura).
 * Cabeçalho mínimo: as portas podem depender do banco.
 */

export const dynamic = "force-static"

export const metadata: Metadata = {
  title: "Em manutenção",
  robots: { index: false },
}

export default async function Manutencao() {
  const imagem = await getImagem("slot-manutencao", "home")
  const livro = CATALOGO.livro[0]
  const linhas = [
    { href: livro.href, titulo: "O Livro", detalhe: "Do começo", cor: livro.cores[0], rotulo: "Livro" },
    ...CATALOGO.contos.map((c) => ({
      href: c.href,
      titulo: c.titulo.split(" · ")[0],
      detalhe: c.titulo.split(" · ")[1] ?? "Conto",
      cor: (c.personagem && coresDoPersonagem(c.personagem)?.dot) || c.cores[1],
      rotulo: c.titulo.split(" · ")[0],
    })),
  ]

  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[max(18px,env(safe-area-inset-left))] focus:top-[max(10px,env(safe-area-inset-top))] focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-4 focus:text-ui focus:font-medium focus:text-paper"
      >
        Pular para o conteúdo
      </a>
      <div className="site-container flex h-[var(--header-h)] items-center justify-center border-b border-ink md:justify-start">
        <span className="font-display text-[1.5rem] leading-none tracking-tight">KORÚ</span>
      </div>
      <main id="conteudo" tabIndex={-1}>
        <EstadoTela ilustracao="manutencao" imagem={imagem} frase="O Korú está em manutenção por alguns minutos.">
          <section aria-labelledby="ainda-abertos" className="mt-14 w-full max-w-[640px] text-left md:mt-20">
            <h2 id="ainda-abertos" className="border-b-2 border-ink pb-1.5 text-ui font-bold">
              Estes textos continuam abertos
            </h2>
            <ul>
              {linhas.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="group flex min-h-11 items-center gap-3 border-b border-ink py-3.5 transition-colors duration-150 hover:bg-mist-50"
                  >
                    <CharacterDot label={l.rotulo} cor={l.cor} decorativa />
                    <span className="wght-hover font-serif text-obra">{l.titulo}</span>
                    <span className="ml-auto text-ui">{l.detalhe}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </EstadoTela>
      </main>
      <SiteFooter />
    </>
  )
}
