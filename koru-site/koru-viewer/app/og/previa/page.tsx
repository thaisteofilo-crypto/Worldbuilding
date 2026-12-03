import { notFound } from "next/navigation"

import { GerarPost } from "@/components/social/gerar-post"
import { MUNDO, obraPorSlug } from "@/lib/navigation"

/*
 * Bancada do "Gerar post" (P7) só em desenvolvimento: /og/previa?obra=contos/amara
 * Serve aos testes de tests/e2e/social enquanto a P5 não monta o componente
 * na página do documento do admin. Em produção, 404.
 */

// KORU_BANCADA=1 libera esta bancada em `next start` (testes SOC-02 sem o dev lento)
export const dynamic = "force-dynamic"

export const metadata = { title: "Prévia do Gerar post", robots: { index: false } }

export default async function PreviaGerarPost({
  searchParams,
}: {
  searchParams: Promise<{ obra?: string }>
}) {
  if (process.env.NODE_ENV === "production" && process.env.KORU_BANCADA !== "1") notFound()
  const { obra: chave = "contos/amara" } = await searchParams
  const obra = chave === MUNDO.slug ? MUNDO : obraPorSlug(chave)
  if (!obra) notFound()
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-4 px-[18px] py-10">
      <p className="text-caption font-semibold uppercase tracking-[0.1em]">Documento</p>
      <h1 className="border-b border-ink pb-3 font-display font-light text-title">{obra.titulo}</h1>
      <div>
        <GerarPost obra={obra} />
      </div>
    </main>
  )
}
