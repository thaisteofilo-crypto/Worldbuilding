import { redirect } from 'next/navigation'

// O editor antigo (markdown + painel lateral) foi substituído pelo editor no
// padrão Google Docs, que mora em Textos (ADM-05). Links antigos continuam valendo.
export default async function EditorAntigo({
  searchParams,
}: {
  searchParams: Promise<{ path?: string; doc?: string }>
}) {
  const { path, doc } = await searchParams
  const texto = path ?? doc
  redirect(texto ? `/admin/escrever?texto=${encodeURIComponent(texto)}` : '/admin/escrever')
}
