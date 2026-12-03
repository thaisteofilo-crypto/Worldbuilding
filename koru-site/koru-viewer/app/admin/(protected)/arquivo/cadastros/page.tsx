import type { Metadata } from "next"

import { ContasAcao } from "@/components/admin/contas-acao"
import { dataCurta } from "@/components/admin/estado"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { requireAdmin } from "@/lib/auth/require-admin"
import { isOffline } from "@/lib/offline"
import { createAdminDb } from "@/lib/supabase/admin"

export const metadata: Metadata = { title: "Contas · Site" }

interface Cadastro {
  id: string
  nome: string | null
  email: string
  desde: string
}

async function listarCadastros(): Promise<Cadastro[] | null> {
  await requireAdmin()
  if (isOffline()) return []
  try {
    const { data, error } = await createAdminDb().auth.admin.listUsers({ perPage: 500 })
    if (error) return null
    return (data?.users ?? [])
      .map((u) => ({
        id: u.id,
        nome: (u.user_metadata?.name as string | undefined) ?? null,
        email: u.email ?? "",
        desde: u.created_at,
      }))
      .sort((a, b) => Date.parse(b.desde) - Date.parse(a.desde))
  } catch {
    return null
  }
}

/*
 * Site → Contas (R6: ADM-12, HIE-03, PAR-03, HEU-11): quem criou conta no
 * site (antes "Leads"), com aba própria em Site, então a pessoa sempre sabe
 * onde está. Título e frase no alto; ao lado, a única ação primária (Baixar
 * a lista; sem contas, Copiar o link para criar conta; com erro, Tentar de
 * novo). Depois a tabela, do mais recente ao mais antigo.
 */
export default async function ContasPage() {
  const cadastros = await listarCadastros()
  return (
    <section aria-labelledby="contas-titulo" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="contas-titulo" className="font-serif text-obra font-bold">
            Contas
          </h2>
          <p className="max-w-[56ch] text-ui">
            {cadastros === null
              ? "Não deu para carregar as contas agora."
              : cadastros.length === 0
                ? "Ninguém criou conta ainda. Mande o link de criar conta para quem lê; quem criar aparece aqui."
                : `${cadastros.length === 1 ? "1 pessoa criou" : `${cadastros.length} pessoas criaram`} conta no site, da mais recente à mais antiga.`}
          </p>
        </div>
        <ContasAcao contas={cadastros?.map(({ nome, email, desde }) => ({ nome, email, desde })) ?? null} />
      </div>
      {cadastros === null ? (
        <p role="alert" className="max-w-[56ch] text-ui">
          A lista vem do serviço de contas, que não respondeu. Toque em Tentar de novo; se continuar, confira a conexão.
        </p>
      ) : cadastros.length === 0 ? null : (
        <Table rotulo="Contas">
          <TableHeader>
            <TableRow>
              <TableHead>Nome</TableHead>
              <TableHead>E-mail</TableHead>
              <TableHead>Desde</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {cadastros.map((c) => (
              <TableRow key={c.id}>
                <TableCell>{c.nome ?? "Sem nome"}</TableCell>
                <TableCell className="break-all">{c.email}</TableCell>
                <TableCell className="whitespace-nowrap">{dataCurta(c.desde)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </section>
  )
}
