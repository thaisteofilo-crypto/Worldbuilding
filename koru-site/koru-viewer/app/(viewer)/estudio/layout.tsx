import type { Metadata } from "next"

import { EstudioNav } from "@/components/estudio/estudio-nav"
import { listAcervo, listPastas } from "@/lib/estudio/koru"

/*
 * Korú estúdio dentro do site: painel somente leitura do desenvolvimento do
 * mundo (arquivos .md de criacao/, na raiz do repositório). Herda o cabeçalho
 * e o rodapé do leitor; aqui entra só a navegação lateral do estúdio.
 * Fora dos buscadores (noindex).
 */
export const metadata: Metadata = {
  title: { default: "Estúdio", template: "%s · Estúdio" },
  description: "Painel do desenvolvimento do mundo Korú, do ateliê ao cânone.",
  robots: { index: false, follow: false },
}

export default function EstudioLayout({ children }: { children: React.ReactNode }) {
  const pastas = listPastas().map(({ slug, numero, nome }) => ({ slug, numero, nome }))
  const acervo = listAcervo().map(({ slug, titulo }) => ({ slug, titulo }))
  return (
    <div className="site-container grid grid-cols-1 gap-6 py-6 md:py-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10">
      <aside>
        <EstudioNav pastas={pastas} acervo={acervo} />
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
