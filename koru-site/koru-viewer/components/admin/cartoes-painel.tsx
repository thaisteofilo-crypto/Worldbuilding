import Link from "next/link"
import { ChatsIcon, GearIcon, ImageSquareIcon, ImagesIcon } from "@phosphor-icons/react/dist/ssr"

/*
 * Grade de cartões de Arquivo (ADM-01): tudo o que é raro mora aqui, uma
 * porta por área, sem repetir a navegação nem a entrada (Textos fica na
 * entrada). Banners é um cartão próprio e não aparece de novo em Imagens.
 * O cartão inteiro é o link (alvo ≥ 44px).
 */

export function CartoesArquivo({ perguntasPendentes }: { perguntasPendentes: number }) {
  const cartoes = [
    {
      href: "/admin/arquivo/imagens",
      Icone: ImagesIcon,
      titulo: "Imagens",
      legenda: "Capas dos textos, retratos dos personagens e galeria",
    },
    {
      href: "/admin/arquivo/banners",
      Icone: ImageSquareIcon,
      titulo: "Banners",
      legenda: "A imagem de cada área do site, da página inicial às telas de aviso",
    },
    {
      href: "/admin/arquivo/conversas",
      Icone: ChatsIcon,
      titulo: "Perguntas e cadastros",
      legenda: "Aprovar perguntas ao mundo e ver quem criou conta",
      nota: perguntasPendentes ? "Há perguntas esperando você" : undefined,
    },
    {
      href: "/admin/arquivo/configuracoes",
      Icone: GearIcon,
      titulo: "Configurações",
      legenda: "Título do site, frase de abertura, chamadas e perguntas ao mundo",
    },
  ]

  return (
    <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2" aria-label="Seções do Arquivo">
      {cartoes.map(({ href, Icone, titulo, legenda, nota }) => (
        <li key={titulo}>
          <Link
            href={href}
            className="group flex h-full min-h-[104px] flex-col gap-2 rounded-sm border border-ink bg-paper p-4 transition-[background-color] duration-150 hover:bg-mist-50"
          >
            <Icone size={24} aria-hidden="true" />
            <span className="font-serif text-obra font-bold">{titulo}</span>
            <span className="text-caption">{legenda}</span>
            {nota && <span className="text-caption font-bold">{nota}</span>}
          </Link>
        </li>
      ))}
    </ul>
  )
}
