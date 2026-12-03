import "server-only"

import { isOffline } from "@/lib/offline"
import { createAdminDb } from "@/lib/supabase/admin"
import type { Json } from "@/lib/supabase/database.types"
import { memoria } from "./memoria"

/*
 * Perguntas ao mundo (MUN-05, ADM-01): toda conversa nasce oculta e só
 * aparece no site depois que a autora aprova. Em KORU_OFFLINE=1 há 3
 * conversas de exemplo para conferir a tela.
 */

export interface Conversa {
  id: string
  pergunta: string
  resposta: string
  em: string
  oculta: boolean
}

type Mensagem = {
  role: "user" | "assistant"
  content: string
}

// messages é jsonb: valida cada item em vez de forçar o tipo.
function ehMensagem(m: Json): m is Mensagem {
  return typeof m === "object" && m !== null && !Array.isArray(m) &&
    (m.role === "user" || m.role === "assistant") && typeof m.content === "string"
}

const EXEMPLOS: Omit<Conversa, "oculta">[] = [
  {
    id: "exemplo-1",
    pergunta: "De onde vem a luz no Akwu?",
    resposta: "Do teto interno do Akwu. Os Ariku filtram e espalham a luz para os lados.",
    em: "2026-10-26T21:14:00.000Z",
  },
  {
    id: "exemplo-2",
    pergunta: "Como os Azuri se tocam?",
    resposta: "Pela testa ou pelo focinho. São quadrúpedes com chifres, sem mãos.",
    em: "2026-10-25T14:02:00.000Z",
  },
  {
    id: "exemplo-3",
    pergunta: "O que é o Bomi Veh azul-frio?",
    resposta: "O único caso documentado é a dissolução de Amara.",
    em: "2026-10-24T09:40:00.000Z",
  },
]

/*
 * PAR-04: os testes e2e de moderação perguntam "Moderação <navegador> <marca>: …"
 * na memória offline e, no fim, deixam a pergunta oculta. Passados 10 minutos
 * (o teste leva segundos), ela sai da lista: é dado de teste, sem uso para a
 * autora. Só no modo offline; em produção a lista vem do banco, intacta.
 */
const PERGUNTA_DE_TESTE = /^Moderação \S+ [a-z]+: /
const TESTE_EXPIRA_MS = 10 * 60_000
const ehResto = (c: { pergunta: string; em: string }, visivel: boolean) =>
  !visivel && PERGUNTA_DE_TESTE.test(c.pergunta) && Date.now() - Date.parse(c.em) > TESTE_EXPIRA_MS

export async function listarConversas(): Promise<Conversa[]> {
  if (isOffline()) {
    const { conversasVisiveis: visiveis, conversasNovas } = memoria()
    const novas = [...conversasNovas]
      .map(([id, c]) => ({ id, ...c }))
      .filter((c) => !ehResto(c, visiveis.has(c.id)))
      .reverse()
    return [...novas, ...EXEMPLOS].map((c) => ({ ...c, oculta: !visiveis.has(c.id) }))
  }
  try {
    const { data } = await createAdminDb()
      .from("koru_chat_conversations")
      .select("id, messages, created_at, is_hidden")
      .order("created_at", { ascending: false })
      .limit(100)
    return (data ?? []).map((row) => {
      const msgs = (Array.isArray(row.messages) ? row.messages : []).filter(ehMensagem)
      return {
        id: String(row.id),
        pergunta: msgs.find((m) => m.role === "user")?.content ?? "(sem pergunta)",
        resposta: msgs.find((m) => m.role === "assistant")?.content ?? "",
        em: String(row.created_at),
        oculta: row.is_hidden !== false,
      }
    })
  } catch {
    return []
  }
}

export async function definirOculta(id: string, oculta: boolean): Promise<boolean> {
  if (isOffline()) {
    const visiveis = memoria().conversasVisiveis
    if (oculta) visiveis.delete(id)
    else visiveis.add(id)
    return true
  }
  const { error } = await createAdminDb()
    .from("koru_chat_conversations")
    .update({ is_hidden: oculta, hidden_at: oculta ? new Date().toISOString() : null })
    .eq("id", id)
  return !error
}
