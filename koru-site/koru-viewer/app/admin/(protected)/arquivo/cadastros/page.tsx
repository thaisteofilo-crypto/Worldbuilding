import type { Metadata } from "next"
import Link from "next/link"

import { ABAS_LEITORAS, Abas } from "@/components/admin/abas"

import { dataCurta } from "@/components/admin/estado"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { requireAdmin } from "@/lib/auth/require-admin"
import { isOffline } from "@/lib/offline"
import { createAdminDb } from "@/lib/supabase/admin"

export const metadata: Metadata = { title: "Cadastros" }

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

/* Quem criou conta no site (antes "Leads"). Só leitura. */
export default async function CadastrosPage() {
  const cadastros = await listarCadastros()
  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/arquivo" className="inline-flex h-11 items-center self-start text-ui underline underline-offset-4">
        ← Arquivo
      </Link>
      <Abas rotulo="Perguntas e cadastros" itens={ABAS_LEITORAS} atual="/admin/arquivo/cadastros" />
      <h1 className="font-serif text-title font-medium md:text-title-lg">Cadastros</h1>
      {cadastros === null ? (
        <p role="alert" className="text-ui">
          Não deu para carregar os cadastros agora. Recarregue a página em instantes.
        </p>
      ) : cadastros.length === 0 ? (
        <p className="font-serif text-obra">Ninguém criou conta ainda.</p>
      ) : (
        <Table rotulo="Cadastros">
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
    </div>
  )
}
