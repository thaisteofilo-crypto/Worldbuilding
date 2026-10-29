import { Banners, type BannerItem } from "@/components/admin/banners"

/*
 * Banners dentro de Arquivo (IDV-06, ADM-03): a imagem de cada área do site,
 * agrupada por onde aparece. Mora na própria tela de Arquivo para que trocar
 * qualquer uma leve 3 toques a partir da entrada (Arquivo → Trocar imagem →
 * arquivo), sem atalho repetido.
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

const GRUPOS = [
  {
    titulo: "Página inicial",
    chaves: ["slot-inicio", "home-livro", "home-contos", "home-mundo"],
  },
  {
    titulo: "Abertura de cada obra",
    chaves: ["slot-livro", "slot-contos", "slot-mundo"],
  },
  {
    titulo: "Outras telas",
    chaves: [
      "slot-entrar",
      "slot-vazio",
      "slot-nao-encontrado",
      "slot-manutencao",
    ],
  },
]

export function SecaoBanners({
  todos,
}: {
  todos: { chave: string; titulo: string; url: string | null; alt?: string }[]
}) {
  return (
    <section
      id="banners"
      aria-labelledby="banners-titulo"
      className="flex scroll-mt-20 flex-col gap-8"
    >
      <div>
        <h2 id="banners-titulo" className="font-serif text-title font-medium">
          Banners
        </h2>
        <p className="mt-2 text-ui">
          A imagem de cada área do site. Toque em Trocar imagem e escolha o
          arquivo. A antiga fica guardada e volta com Desfazer. Sem imagem, o
          site usa a capa gerada.
        </p>
      </div>
      {GRUPOS.map((g) => {
        const itens: BannerItem[] = g.chaves.flatMap((c) => {
          const i = todos.find((t) => t.chave === c)
          return i
            ? [
                {
                  chave: i.chave,
                  titulo: i.titulo,
                  onde: ONDE[c] ?? "",
                  url: i.url,
                  alt: i.alt,
                },
              ]
            : []
        })
        return (
          <section
            key={g.titulo}
            aria-label={g.titulo}
            className="flex flex-col gap-4"
          >
            <h3 className="font-serif text-obra font-bold">{g.titulo}</h3>
            <Banners itens={itens} compacto />
          </section>
        )
      })}
    </section>
  )
}
