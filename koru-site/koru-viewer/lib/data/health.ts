import "server-only"

/*
 * Linha de saúde do admin (ADM-04), consumida pela P5. Uma frase humana e,
 * se houver problema, uma ação. Lê public.saude_banco() com service role.
 */

import type { EstadoSaude, ProblemaSaude } from "@/lib/contracts"
import { isOffline } from "@/lib/offline"
import { createAdminDb, supabaseConfigurado } from "@/lib/supabase/admin"

const KEEPALIVE_MAX_H = 36
const PAINEL_SUPABASE = "https://supabase.com/dashboard/projects"

const FRASES: Record<ProblemaSaude, { mensagem: string; acao: { rotulo: string; href: string } }> = {
  banco_fora: {
    mensagem: "O banco não respondeu. A leitura continua no ar; o painel volta quando ele voltar.",
    acao: { rotulo: "Abrir o Supabase", href: PAINEL_SUPABASE },
  },
  keepalive_atrasado: {
    mensagem: "O banco não recebe visita há mais de um dia e pode pausar.",
    acao: { rotulo: "Abrir o Supabase", href: PAINEL_SUPABASE },
  },
  falha_audio: {
    mensagem: "Um áudio não ficou pronto. Envie o arquivo de novo.",
    acao: { rotulo: "Ver textos", href: "/admin" },
  },
  falha_ingestao: {
    mensagem: "Parte das leituras de hoje não foi contada.",
    acao: { rotulo: "Ver leitoras", href: "/admin/leitoras" },
  },
  violacao_csp: {
    mensagem: "O navegador bloqueou algo no site nas últimas 24 horas.",
    acao: { rotulo: "Ver leitoras", href: "/admin/leitoras" },
  },
  falha_ia: {
    mensagem: "A IA das perguntas não está respondendo às leitoras.",
    acao: { rotulo: "Testar a IA", href: "/admin/arquivo/configuracoes" },
  },
  agendamento_atrasado: {
    mensagem: "Um texto agendado passou da hora e ainda não entrou no ar.",
    acao: { rotulo: "Ver textos", href: "/admin" },
  },
}

interface SaudeBruta {
  ultimo_keepalive?: string | null
  ultima_publicacao?: string | null
  falhas_ingestao?: number
  falhas_audio?: number
  violacoes_csp?: number
  falhas_ia?: number
  agendados_atrasados?: number
}

function montar(problemas: ProblemaSaude[], bruta: SaudeBruta | null): EstadoSaude {
  const primeiro = problemas[0]
  return {
    ok: problemas.length === 0,
    mensagem: primeiro ? FRASES[primeiro].mensagem : "Tudo no ar",
    acao: primeiro ? FRASES[primeiro].acao : null,
    problemas,
    ultimaPublicacao: bruta?.ultima_publicacao ?? null,
    ultimoKeepalive: bruta?.ultimo_keepalive ?? null,
    verificadoEm: new Date().toISOString(),
  }
}

export async function getSaude(): Promise<EstadoSaude> {
  if (isOffline()) {
    return { ...montar([], null), mensagem: "Tudo no ar (modo offline, sem banco)" }
  }
  if (!supabaseConfigurado()) return montar(["banco_fora"], null)

  try {
    const consulta = createAdminDb().rpc("saude_banco")
    const limite = new Promise<{ data: null; error: Error }>((resolve) =>
      setTimeout(() => resolve({ data: null, error: new Error("tempo esgotado") }), 4000)
    )
    const { data, error } = await Promise.race([consulta, limite])
    if (error || !data || typeof data !== "object" || Array.isArray(data)) return montar(["banco_fora"], null)

    const s = data as SaudeBruta
    const problemas: ProblemaSaude[] = []
    const keepalive = s.ultimo_keepalive ? Date.parse(s.ultimo_keepalive) : NaN
    if (Number.isNaN(keepalive) || Date.now() - keepalive > KEEPALIVE_MAX_H * 3600_000) problemas.push("keepalive_atrasado")
    if (Number(s.agendados_atrasados) > 0) problemas.push("agendamento_atrasado")
    if (!process.env.GOOGLE_API_KEY || Number(s.falhas_ia) > 0) problemas.push("falha_ia")
    if (Number(s.falhas_audio) > 0) problemas.push("falha_audio")
    if (Number(s.falhas_ingestao) > 0) problemas.push("falha_ingestao")
    if (Number(s.violacoes_csp) > 0) problemas.push("violacao_csp")
    return montar(problemas, s)
  } catch {
    return montar(["banco_fora"], null)
  }
}
