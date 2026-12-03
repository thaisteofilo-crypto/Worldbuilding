import Link from "next/link"
import { EyeIcon } from "@phosphor-icons/react/dist/ssr"

import { Banners, DescricoesDosBanners, type BannerItem } from "@/components/admin/banners"

/*
 * Site → Imagens (R6: A4, PAR-03, HIE-02, ADM-11). A imagem de cada área do
 * site, agrupada por onde aparece, na ordem em que a leitora encontra:
 * página inicial, abertura das obras, outras telas. 1 botão por imagem
 * ("Trocar imagem"); a do topo da home é a ação principal (pílula preta,
 * a imagem que mais muda). As descrições ficam juntas, recolhidas, no fim.
 * Depois, as capas dos textos e os retratos das personagens, recolhidos
 * (1 toque abre), e por último as descrições e a prévia "ver no site".
 * É o ÚNICO lugar que troca imagens, numa tela só.
 */

const ONDE: Record<string, string> = {
  "slot-inicio": "A imagem grande no topo da página inicial.",
  "home-livro": "O cartão do Livro, na página inicial.",
  "home-contos": "O cartão dos Contos, na página inicial.",
  "home-mundo": "O cartão do Mundo, na página inicial.",
  "slot-livro": "A abertura da página do Livro.",
  "slot-contos": "A abertura da página dos Contos.",
  "slot-mundo": "A abertura da página do Mundo.",
  "slot-entrar": "A tela de entrar.",
  "slot-vazio": "O aviso de quando não há nada para mostrar.",
  "slot-nao-encontrado": "A página que aparece quando o endereço não existe.",
  "slot-manutencao": "A tela de quando o site está em manutenção.",
}

/*
 * R6 (PAR-04, pedidos de E1 e E3): só as imagens que o site mostra hoje.
 * A home pública tem a abertura (slot-inicio) e as personagens; as páginas
 * de leitura não têm mais imagem acima do título (TIP-05). Os cartões e
 * aberturas de Livro, Contos e Mundo saíram daqui (a chave continua no
 * banco; volta a aparecer se a seção voltar à home).
 */
export const GRUPOS_BANNERS = [
  { id: "inicial", titulo: "Página inicial", chaves: ["slot-inicio"] },
  { id: "outras", titulo: "Outras telas", chaves: ["slot-entrar", "slot-vazio", "slot-nao-encontrado", "slot-manutencao"] },
]

export function SecaoBanners({
  todos,
  capasERetratos,
}: {
  todos: { chave: string; titulo: string; url: string | null; alt?: string }[]
  /** Capas dos textos e retratos das personagens, recolhidos (montados pela página). */
  capasERetratos?: React.ReactNode
}) {
  const grupos = GRUPOS_BANNERS.map((g) => ({
    ...g,
    itens: g.chaves.flatMap((c): BannerItem[] => {
      const i = todos.find((t) => t.chave === c)
      return i ? [{ chave: i.chave, titulo: i.titulo, onde: ONDE[c] ?? "", url: i.url, alt: i.alt }] : []
    }),
  }))

  return (
    <div id="banners" className="flex scroll-mt-20 flex-col gap-8 md:gap-12">
      {grupos.map((g) => (
        <section key={g.id} aria-labelledby={`banners-${g.id}`} className="flex flex-col gap-4">
          <h2 id={`banners-${g.id}`} className="font-serif text-obra font-bold">
            {g.titulo}
          </h2>
          <Banners itens={g.itens} destaque="slot-inicio" />
        </section>
      ))}

      {capasERetratos && (
        <section aria-labelledby="banners-mais" className="flex flex-col gap-4">
          <h2 id="banners-mais" className="font-serif text-obra font-bold">
            Capas e retratos
          </h2>
          {capasERetratos}
        </section>
      )}

      <section aria-labelledby="banners-extras" className="flex flex-col gap-4">
        <h2 id="banners-extras" className="font-serif text-obra font-bold">
          Descrições e prévia
        </h2>
        <p className="max-w-[56ch] text-ui">A descrição de cada imagem é lida para quem não enxerga. A prévia mostra o site como a leitora vê, com as imagens no lugar.</p>
        <DescricoesDosBanners grupos={grupos} />
        <div>
          <Link href="/admin/arquivo/ao-vivo" className="inline-flex min-h-11 items-center gap-2 text-ui underline underline-offset-4">
            <EyeIcon size={18} aria-hidden="true" />
            Ver as imagens no site, como a leitora vê
          </Link>
        </div>
      </section>
    </div>
  )
}
