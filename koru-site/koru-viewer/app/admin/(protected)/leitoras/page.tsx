import { AddressBookIcon, ChatCircleIcon } from '@phosphor-icons/react/dist/ssr'
import { CabecalhoTela, CartaoPorta, EstadoVazio } from '@/components/admin/painel-ui'
import { lerPrimeirosPassos, lerSite } from '../_dados'

export const dynamic = 'force-dynamic'

export default async function QuemLePage() {
  const passos = await lerPrimeirosPassos(await lerSite())
  return (
    <div className="mx-auto max-w-3xl">
      <CabecalhoTela
        titulo="Quem lê"
        proposito="Quem entra no site, quem lê até o fim e o que perguntam ao mundo."
        acao={{ rotulo: 'Ver cadastros', href: '/admin/leads' }}
      />

      <section aria-labelledby="numeros" className="mb-8">
        <h2 id="numeros" className="mb-3 text-sm font-medium text-muted-foreground">Leitura</h2>
        {passos.banco ? (
          <p className="text-sm text-muted-foreground">
            Os números de leitura começam a aparecer depois das primeiras visitas.
          </p>
        ) : (
          <EstadoVazio
            texto="Os números de quem entrou, leu e terminou aparecem aqui quando o banco estiver conectado."
            acao={{ rotulo: 'Conectar o banco', href: '/admin/configuracoes#banco' }}
          />
        )}
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        <CartaoPorta href="/admin/leads" titulo="Cadastros" descricao="Quem criou conta, com a data da última visita.">
          <AddressBookIcon size={22} aria-hidden />
        </CartaoPorta>
        <CartaoPorta href="/admin/conversas" titulo="Conversas" descricao="Perguntas ao mundo: aprovar ou esconder.">
          <ChatCircleIcon size={22} aria-hidden />
        </CartaoPorta>
      </div>
    </div>
  )
}
