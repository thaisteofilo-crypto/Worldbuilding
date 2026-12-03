import type { Metadata } from "next"

import type { Obra } from "@/lib/contracts"
import { Abas } from "@/components/admin/abas"
import { EditorAoVivo, type SlotAoVivo } from "@/components/admin/editor-ao-vivo"
import { Hero } from "@/components/home"
import { SecoesDaHome } from "@/components/home/secoes"
import { Ilustracao } from "@/components/koru/ilustracao"
import { EstadoTela } from "@/components/nav/estado-tela"
import { getCatalogo } from "@/lib/data/catalog"
import { getImagem } from "@/lib/data/images"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { getSiteContent } from "@/lib/site-content"
import { itensDe } from "../../../_lib/imagens"

export const metadata: Metadata = { title: "No site · Imagens · Site" }

/*
 * Site → Imagens → "Ver no site" (pedido da autora, 2026-11-04; R6): o site
 * como a leitora vê, montado com os componentes reais, com a pílula
 * "Trocar imagem" sobre cada espaço de imagem (editor-ao-vivo). É a mesma
 * troca da aba Imagens, só que vista no lugar; a prévia é inerte (nada
 * navega nem entra na ordem de Tab). Uma aba por página do site, presa sob
 * o menu para trocar de página sem rolar de volta.
 * R6 (PAR-03, PAR-04, HEU-14; pedidos de E1 e E3): só as páginas que têm
 * imagem hoje. A página inicial é montada igual à pública (abertura com o
 * caminho de 3 passos + Personagens); Livro, Contos e Mundo saíram (a
 * leitura não tem mais imagem acima do título). Os botões da prévia são
 * neutralizados (editor-ao-vivo): a única primária da tela é a troca.
 */

const PAGINAS = [
  { id: "home", titulo: "Página inicial" },
  { id: "outras", titulo: "Outras telas" },
] as const
type Pagina = (typeof PAGINAS)[number]["id"]

const BASE = "/admin/arquivo/ao-vivo"
const hrefDe = (p: Pagina) => (p === "home" ? BASE : `${BASE}?pagina=${p}`)

const ilustracao = (nome: string) => `[data-slot="ilustracao"][data-nome="${nome}"]`

const SLOTS: Record<Pagina, SlotAoVivo[]> = {
  home: [
    { chave: "slot-inicio", titulo: "Abertura da página inicial", alvo: ilustracao("inicio") },
  ],
  outras: [
    { chave: "slot-entrar", titulo: "Tela de entrar", alvo: ilustracao("entrar") },
    { chave: "slot-vazio", titulo: "Aviso de lista vazia", alvo: ilustracao("vazio") },
    { chave: "slot-nao-encontrado", titulo: "Página não encontrada", alvo: ilustracao("nao-encontrado") },
    { chave: "slot-manutencao", titulo: "Manutenção", alvo: ilustracao("manutencao") },
  ],
}

async function PaginaHome() {
  const [catalogo, conteudo] = await Promise.all([getCatalogo(), getSiteContent()])
  const noAr = new Set(catalogo.filter((o) => o.estado === "no_ar").map((o) => o.slug))
  const publicada = (o: Obra) => o.tipo === "mundo" || noAr.has(o.slug)
  const livro = catalogo.filter((o) => o.slug.startsWith("livro/"))
  // Igual à home pública (app/(viewer)/(home)/page.tsx): abertura + Personagens.
  return (
    <div className="pb-16">
      <Hero primeira={CATALOGO.livro[0]} contos={CATALOGO.contos.filter(publicada)} mundo={publicada(MUNDO) ? MUNDO : null} livro={livro} editor />
      <SecoesDaHome secoes={["personagens"]} biblia={[]} contos={[]} livro={[]} conteudo={conteudo} editor />
    </div>
  )
}

async function OutrasTelas() {
  const [entrar, vazio, naoEncontrado, manutencao] = await Promise.all(
    ["slot-entrar", "slot-vazio", "slot-nao-encontrado", "slot-manutencao"].map((c) => getImagem(c, "home"))
  )
  const tela = "overflow-hidden rounded-md border border-mist-200"
  return (
    <div className="grid gap-4 p-4 md:grid-cols-2">
      <div className={`${tela} px-[var(--gutter)] pb-10 pt-8`}>
        <Ilustracao nome="entrar" alt="" proporcao={2} imagem={entrar} className="max-w-[320px]" />
        <p className="mt-6 font-display text-title font-light">Entrar</p>
      </div>
      <EstadoTela ilustracao="vazio" imagem={vazio} frase="O mundo ainda está sendo escrito. Comece pelo Livro." className={tela} />
      <EstadoTela ilustracao="nao-encontrado" imagem={naoEncontrado} frase="Este caminho não existe no Korú." className={tela} />
      <EstadoTela ilustracao="manutencao" imagem={manutencao} frase="O Korú está em manutenção por alguns minutos." className={tela} />
    </div>
  )
}

interface Props {
  searchParams: Promise<{ pagina?: string }>
}

export default async function AoVivoPage({ searchParams }: Props) {
  const [{ pagina: p }, imagens] = await Promise.all([searchParams, itensDe("home").catch(() => [])])
  const pagina: Pagina = PAGINAS.find((x) => x.id === p)?.id ?? "home"
  const altDe = new Map(imagens.map((i) => [i.chave, i.alt ?? ""]))
  const slots = SLOTS[pagina].map((s) => ({ ...s, alt: altDe.get(s.chave) ?? "" }))

  const previa = pagina === "home" ? <PaginaHome /> : <OutrasTelas />

  return (
    <section aria-labelledby="ao-vivo-titulo" className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 id="ao-vivo-titulo" className="font-serif text-obra font-bold">
          As imagens no site
        </h2>
        <p className="max-w-[56ch] text-ui">O site como a leitora vê. Toque em Trocar imagem sobre o espaço que quer mudar; dá para desfazer.</p>
      </div>
      {/* Barra fina presa sob o menu do admin. O fundo sangra até as bordas por sombra + clip-path, sem alargar a página. */}
      <div className="sticky top-[var(--header-h)] z-30 bg-paper pt-2 shadow-[0_0_0_100vmax_var(--color-paper)] [clip-path:inset(0_-100vmax)]">
        <Abas
          rotulo="Páginas do site"
          encaixar
          itens={PAGINAS.map((x) => ({ href: hrefDe(x.id), titulo: x.titulo }))}
          atual={hrefDe(pagina)}
        />
      </div>
      <EditorAoVivo key={pagina} slots={slots} largo>
        {previa}
      </EditorAoVivo>
    </section>
  )
}
