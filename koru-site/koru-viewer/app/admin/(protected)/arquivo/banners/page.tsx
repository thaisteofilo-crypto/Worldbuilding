import type { Metadata } from "next"
import Link from "next/link"

import { Banners, type BannerItem } from "@/components/admin/banners"
import { itensDe } from "../../../_lib/imagens"

export const metadata: Metadata = { title: "Banners" }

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
  { titulo: "Página inicial", chaves: ["slot-inicio", "home-livro", "home-contos", "home-mundo"] },
  { titulo: "Abertura de cada obra", chaves: ["slot-livro", "slot-contos", "slot-mundo"] },
  { titulo: "Outras telas", chaves: ["slot-entrar", "slot-vazio", "slot-nao-encontrado", "slot-manutencao"] },
]

export default async function BannersPage() {
  const todos = await itensDe("home")
  return (
    <div className="flex flex-col gap-10">
      <Link href="/admin/arquivo/imagens" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Imagens
      </Link>
      <div>
        <h1 className="font-serif text-title font-medium md:text-title-lg">Banners</h1>
        <p className="mt-2 text-ui">
          Troque ou remova a imagem de cada área. A antiga fica guardada e volta com Desfazer. Sem imagem, o site usa a capa gerada.
        </p>
      </div>
      {GRUPOS.map((g) => {
        const itens: BannerItem[] = g.chaves.flatMap((c) => {
          const i = todos.find((t) => t.chave === c)
          return i ? [{ chave: i.chave, titulo: i.titulo, onde: ONDE[c] ?? "", url: i.url, alt: i.alt }] : []
        })
        return (
          <section key={g.titulo} aria-label={g.titulo} className="flex flex-col gap-4">
            <h2 className="font-serif text-obra font-bold">{g.titulo}</h2>
            <Banners itens={itens} />
          </section>
        )
      })}
    </div>
  )
}
