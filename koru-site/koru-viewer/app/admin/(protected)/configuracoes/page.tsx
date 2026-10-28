import fs from 'fs'
import path from 'path'
import { CabecalhoTela } from '@/components/admin/painel-ui'
import { ConfiguracoesForm } from '@/components/admin/configuracoes-form'
import { lerPrimeirosPassos, lerSite, OFFLINE } from '../_dados'

export const dynamic = 'force-dynamic'

function assistenteConfigurado(): boolean {
  if (process.env.ANTHROPIC_API_KEY) return true
  try {
    return fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf8').includes('ANTHROPIC_API_KEY=')
  } catch {
    return false
  }
}

export default async function ConfiguracoesPage() {
  const site = await lerSite()
  const passos = await lerPrimeirosPassos(site)
  return (
    <div className="mx-auto max-w-2xl">
      <CabecalhoTela
        titulo="Configurações"
        proposito="Tudo o que dá para ajustar no site, numa página só. As mudanças se salvam sozinhas e podem ser desfeitas."
      />
      <ConfiguracoesForm
        iniciais={{
          'site.title': site['site.title'] ?? 'Korú',
          'hero.tagline': site['hero.tagline'] ?? 'Um mundo cuja física é baseada em memória.',
          'mundo.perguntas': site['mundo.perguntas'] ?? 'on',
        }}
        bancoConectado={passos.banco}
        modoTeste={OFFLINE}
        assistenteConfigurado={assistenteConfigurado()}
      />
    </div>
  )
}
