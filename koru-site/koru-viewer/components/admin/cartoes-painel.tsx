import Link from "next/link"
import {
  ChatsIcon,
  GearIcon,
  ImageSquareIcon,
  ImagesIcon,
  PenNibIcon,
  TextAaIcon,
} from "@phosphor-icons/react/dist/ssr"

/*
 * Grade de seções do painel (o desenho do admin original): um cartão por
 * área, com ícone, nome, uma linha dizendo o que dá para fazer e, quando
 * faz sentido, um número. O cartão inteiro é o link (alvo ≥ 44px).
 * ADM-01: nenhum cartão repete a navegação (Leitoras está lá) nem outro
 * cartão (o áudio se envia dentro de cada texto, então mora em Textos).
 */

export interface DadosPainel {
  textos: number
  rascunhos: number
  perguntasPendentes: number
}

export function CartoesPainel({ dados }: { dados: DadosPainel }) {
  const cartoes = [
    {
      href: "#textos",
      Icone: PenNibIcon,
      titulo: "Textos",
      legenda: "Escrever, publicar, tirar do ar e enviar o áudio",
      numero: dados.textos,
      nota: dados.rascunhos > 0 ? `${dados.rascunhos} em rascunho` : "nenhum rascunho",
    },
    {
      href: "/admin/arquivo/banners",
      Icone: ImageSquareIcon,
      titulo: "Banners",
      legenda: "Trocar a imagem de cada área do site",
    },
    {
      href: "/admin/arquivo/imagens",
      Icone: ImagesIcon,
      titulo: "Imagens",
      legenda: "Capas dos textos e retratos dos personagens",
    },
    {
      href: "/admin/arquivo/conversas",
      Icone: ChatsIcon,
      titulo: "Conversas",
      legenda: "Aprovar perguntas ao mundo e ver cadastros",
      numero: dados.perguntasPendentes || undefined,
      nota: dados.perguntasPendentes ? "esperando você" : undefined,
    },
    {
      href: "/admin/arquivo/home",
      Icone: TextAaIcon,
      titulo: "Textos da home",
      legenda: "Frase de abertura e chamadas",
    },
    {
      href: "/admin/arquivo/configuracoes",
      Icone: GearIcon,
      titulo: "Configurações",
      legenda: "Conexão da IA das perguntas",
    },
  ]

  return (
    <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-3" aria-label="Seções do admin">
      {cartoes.map(({ href, Icone, titulo, legenda, numero, nota }) => (
        <li key={titulo}>
          <Link
            href={href}
            className="group flex h-full min-h-[104px] flex-col gap-2 rounded-sm border border-ink bg-paper p-4 transition-[background-color] duration-150 hover:bg-mist-50"
          >
            <span className="flex items-center justify-between gap-2">
              <Icone size={24} aria-hidden="true" />
              {numero !== undefined && (
                <span className="text-caption">
                  <span className="font-serif text-obra font-bold">{numero}</span>
                  {nota ? ` ${nota}` : ""}
                </span>
              )}
            </span>
            <span className="font-serif text-obra font-bold">{titulo}</span>
            <span className="text-caption">{legenda}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
