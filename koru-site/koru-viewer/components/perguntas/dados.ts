import "server-only"

/*
 * Perguntas ao mundo (P3, MUN-05): só conversas aprovadas pela autora
 * (`is_hidden = false`; o padrão do banco é oculta). Anônimas: nada de
 * sessão, aparelho ou contagem. Em KORU_OFFLINE=1 (só em dev) devolve
 * exemplos fixos, fiéis à bíblia, para ver a tela sem Supabase.
 */

import { isOffline } from "@/lib/offline"
import { memoria } from "@/app/admin/_lib/memoria"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"

interface Mensagem {
  role: "user" | "assistant"
  content: string
}

interface PerguntaPublica {
  id: string
  pergunta: string
  /** Parágrafos da primeira resposta, sem marcação markdown. */
  resposta: string[]
  /** A conversa continua depois da primeira resposta. */
  continua: boolean
}

interface TrocaPublica {
  quem: "visitante" | "mundo"
  paragrafos: string[]
}

const POR_PAGINA = 20

/** Tira a marcação markdown simples que o modelo devolve e quebra em parágrafos. */
function paragrafos(texto: string): string[] {
  return texto
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((p) =>
      p
        .replace(/^#{1,6}\s+/gm, "")
        .replace(/^\s*[-*]\s+/gm, "· ")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/_([^_]+)_/g, "$1")
        .replace(/\s*\n\s*/g, " ")
        .trim()
    )
    .filter(Boolean)
}

function resumir(id: string, msgs: Mensagem[]): PerguntaPublica | null {
  const iPergunta = msgs.findIndex((m) => m.role === "user" && m.content.trim())
  if (iPergunta < 0) return null
  const iResposta = msgs.findIndex((m, i) => i > iPergunta && m.role === "assistant" && m.content.trim())
  if (iResposta < 0) return null
  return {
    id,
    pergunta: msgs[iPergunta].content.trim(),
    resposta: paragrafos(msgs[iResposta].content),
    continua: msgs.slice(iResposta + 1).some((m) => m.role === "user"),
  }
}

const EXEMPLOS: { id: string; msgs: Mensagem[] }[] = [
  {
    id: "exemplo-luz",
    msgs: [
      { role: "user", content: "De onde vem a luz no Akwu?" },
      {
        role: "assistant",
        content:
          "Do teto interno do Akwu. Ele emite Oru, dourada, ou Temu, lilás-fria, conforme o Asa.\n\nAs Ariku filtram essa luz e a redistribuem para os lados. O Bomi Veh não ilumina: devolve só um eco fosforescente, suave, que corre rente ao chão.",
      },
      { role: "user", content: "E a Luz Limiar?" },
      { role: "assistant", content: "A Luz Limiar dos Azuri não ilumina nada. Ela muda a frequência do ar ao redor." },
    ],
  },
  {
    id: "exemplo-azuri",
    msgs: [
      { role: "user", content: "Como os Azuri tocam alguém?" },
      {
        role: "assistant",
        content:
          "Pela testa ou pelo focinho. Os Azuri são quadrúpedes com chifres. O toque de eleição deixa a marca de Isilo-Ori na testa e nas bordas dos olhos de quem é escolhido.",
      },
    ],
  },
  {
    id: "exemplo-bomi",
    msgs: [
      { role: "user", content: "O que acontece quando alguém se dissolve no Bomi Veh?" },
      {
        role: "assistant",
        content:
          "A memória desce ao solo e o Bomi Veh a processa, lilás e vivo. Só uma vez ele não soube onde guardar: no Círculo Azul-Frio, onde Amara se dissolveu com a Luz Limiar de Oruku ainda presente.",
      },
    ],
  },
]

/** Offline: perguntas feitas nesta sessão do servidor que a autora já aprovou. */
function novasAprovadas(): { id: string; msgs: Mensagem[] }[] {
  const { conversasNovas, conversasVisiveis } = memoria()
  return [...conversasNovas]
    .filter(([id]) => conversasVisiveis.has(id))
    .reverse()
    .map(([id, c]) => ({
      id,
      msgs: [
        { role: "user", content: c.pergunta },
        { role: "assistant", content: c.resposta },
      ],
    }))
}

export async function getPerguntasPublicas(pagina: number): Promise<{ itens: PerguntaPublica[]; temMais: boolean }> {
  if (isOffline()) {
    const itens = pagina === 1 ? [...novasAprovadas(), ...EXEMPLOS].map((e) => resumir(e.id, e.msgs)).filter((p): p is PerguntaPublica => p !== null) : []
    return { itens, temMais: false }
  }
  // Sem banco configurado (preview, CI): nenhuma pergunta pública ainda.
  if (!supabaseConfigurado()) return { itens: [], temMais: false }
  const de = (pagina - 1) * POR_PAGINA
  const supabase = createAdminDb()
  const { data, error } = await supabase
    .from("koru_chat_conversations")
    .select("id, messages")
    .eq("is_hidden", false)
    .order("updated_at", { ascending: false })
    .range(de, de + POR_PAGINA) // um a mais para saber se há próxima página
  if (error) throw new Error("Falha ao ler as perguntas")
  const linhas = (data ?? []) as { id: string; messages: Mensagem[] | null }[]
  const itens = linhas
    .slice(0, POR_PAGINA)
    .map((l) => resumir(l.id, l.messages ?? []))
    .filter((p): p is PerguntaPublica => p !== null)
  return { itens, temMais: linhas.length > POR_PAGINA }
}

export async function getConversaPublica(id: string): Promise<TrocaPublica[] | null> {
  let msgs: Mensagem[] | null = null
  if (isOffline()) {
    msgs = [...novasAprovadas(), ...EXEMPLOS].find((e) => e.id === id)?.msgs ?? null
  } else {
    if (!/^[0-9a-f-]{36}$/i.test(id) || !supabaseConfigurado()) return null
    const supabase = createAdminDb()
    const { data, error } = await supabase
      .from("koru_chat_conversations")
      .select("messages, is_hidden")
      .eq("id", id)
      .maybeSingle()
    if (error) throw new Error("Falha ao ler a conversa")
    const linha = data as { messages: Mensagem[] | null; is_hidden: boolean | null } | null
    // Só aprovadas: oculta (ou sem decisão) não aparece.
    if (!linha || linha.is_hidden !== false) return null
    msgs = linha.messages
  }
  if (!msgs) return null
  return msgs
    .filter((m) => m.content?.trim())
    .map((m) => ({ quem: m.role === "user" ? "visitante" : "mundo", paragrafos: paragrafos(m.content) }))
}
