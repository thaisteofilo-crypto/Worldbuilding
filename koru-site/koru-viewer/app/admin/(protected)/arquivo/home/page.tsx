import type { Metadata } from "next"
import Link from "next/link"

import { TextosHome, type CampoHome } from "@/components/admin/textos-home"
import { get, getSiteContent } from "@/lib/site-content"

export const metadata: Metadata = { title: "Textos da home" }

const CAMPOS: Omit<CampoHome, "valor">[] = [
  { chave: "hero.tagline", rotulo: "Frase de abertura", ajuda: "Aparece embaixo do nome Korú, no topo da home." },
  { chave: "section.livro.description", rotulo: "Chamada do Livro", ajuda: "Uma ou duas frases sobre a história de Temiku." },
  { chave: "section.contos.description", rotulo: "Chamada dos Contos", ajuda: "Uma ou duas frases sobre os contos." },
  { chave: "section.biblia.description", rotulo: "Chamada do Mundo", ajuda: "Uma ou duas frases sobre a bíblia e os personagens." },
  { chave: "footer.copyright", rotulo: "Rodapé", ajuda: "A linha de direitos no fim de todas as páginas." },
]

/* A home do site é editada numa tela só (ADM-01). */
export default async function TextosHomePage() {
  const conteudo = await getSiteContent()
  const campos = CAMPOS.map((c) => ({ ...c, valor: get(conteudo, c.chave) }))

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/arquivo" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Arquivo
      </Link>
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">Textos da home</h1>
        <p className="mt-2 text-ui">Cada texto salva sozinho quando você sai do campo.</p>
      </div>
      <TextosHome campos={campos} />
    </div>
  )
}
