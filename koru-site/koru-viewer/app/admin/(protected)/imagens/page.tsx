import { HouseIcon, CardsIcon, UserCircleIcon, ImagesSquareIcon } from '@phosphor-icons/react/dist/ssr'
import { CabecalhoTela, CartaoPorta } from '@/components/admin/painel-ui'

export default function ImagensPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <CabecalhoTela
        titulo="Imagens"
        proposito="Todas as imagens do site num só lugar. Escolha o tipo e toque na imagem que quer trocar."
        acao={{ rotulo: 'Trocar imagem da página inicial', href: '/admin/banners' }}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        <CartaoPorta href="/admin/banners" titulo="Página inicial" descricao="As imagens grandes do topo de cada seção.">
          <HouseIcon size={22} aria-hidden />
        </CartaoPorta>
        <CartaoPorta href="/admin/card-images" titulo="Capas" descricao="A imagem de cada capítulo, conto e parte da bíblia.">
          <CardsIcon size={22} aria-hidden />
        </CartaoPorta>
        <CartaoPorta href="/admin/characters" titulo="Personagens" descricao="Retratos e fichas de cada personagem.">
          <UserCircleIcon size={22} aria-hidden />
        </CartaoPorta>
        <CartaoPorta href="/admin/gallery" titulo="Galeria" descricao="Estudos e ilustrações do mundo.">
          <ImagesSquareIcon size={22} aria-hidden />
        </CartaoPorta>
      </div>
      <p className="mt-6 text-sm text-muted-foreground">
        Para pôr uma imagem dentro de um texto, abra o texto em Textos e arraste a imagem para a página.
      </p>
    </div>
  )
}
