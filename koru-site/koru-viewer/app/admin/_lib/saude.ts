import "server-only"

import type { EstadoSaude, ProblemaSaude } from "@/lib/contracts"
import { requireAdmin } from "@/lib/auth/require-admin"
import { getSaude } from "@/lib/data/health"
import { isOffline } from "@/lib/offline"

/*
 * Linha de saúde da entrada do admin (ADM-04). Os dados vêm de getSaude()
 * (contrato P6, só servidor). Em KORU_OFFLINE=1, `?saude=<problema>` simula
 * cada falha para conferir a linha sem derrubar nada de verdade.
 */

const SIMULACOES: Record<ProblemaSaude, Pick<EstadoSaude, "mensagem" | "acao">> = {
  banco_fora: {
    mensagem: "O banco de dados não está respondendo. As leitoras estão vendo a página de manutenção.",
    acao: { rotulo: "Abrir o painel do banco", href: "https://supabase.com/dashboard/projects" },
  },
  keepalive_atrasado: {
    mensagem: "O sinal diário que mantém o banco acordado não roda desde ontem. Ele pode pausar.",
    acao: { rotulo: "Ver o sinal diário", href: "https://github.com/thaisteofilo-crypto/Worldbuilding/actions" },
  },
  falha_audio: {
    mensagem: "Um envio de áudio falhou desde ontem.",
    acao: { rotulo: "Enviar de novo", href: "/admin" },
  },
  falha_ingestao: {
    mensagem: "Algumas visitas não foram contadas desde ontem.",
    acao: { rotulo: "Abrir Leitoras", href: "/admin/leitoras" },
  },
  falha_ia: {
    mensagem: "A IA das perguntas não está respondendo às leitoras.",
    acao: { rotulo: "Testar a IA", href: "/admin/arquivo/configuracoes?abrir=perguntas" },
  },
  agendamento_atrasado: {
    mensagem: "Um texto agendado passou da hora e ainda não entrou no ar.",
    acao: { rotulo: "Ver textos", href: "/admin" },
  },
  violacao_csp: {
    mensagem: "O navegador bloqueou um recurso do site hoje.",
    acao: { rotulo: "Ver o que foi bloqueado", href: "https://vercel.com/dashboard" },
  },
}

function ehProblema(v: string | undefined): v is ProblemaSaude {
  return !!v && v in SIMULACOES
}

export async function saudeDoSite(simular?: string): Promise<EstadoSaude> {
  // Só a autora lê o estado do site (ADM-04): sem papel de admin, lança AcessoNegado.
  await requireAdmin()
  if (isOffline()) {
    const agora = new Date().toISOString()
    if (ehProblema(simular)) {
      return { ok: false, ...SIMULACOES[simular], problemas: [simular], ultimaPublicacao: null, ultimoKeepalive: null, verificadoEm: agora }
    }
    return {
      ok: true,
      mensagem: "Tudo no ar",
      acao: null,
      problemas: [],
      ultimaPublicacao: null,
      ultimoKeepalive: agora,
      verificadoEm: agora,
    }
  }
  try {
    return await getSaude()
  } catch {
    return {
      ok: false,
      mensagem: "Não deu para verificar o site agora.",
      acao: { rotulo: "Verificar de novo", href: "/admin" },
      problemas: ["banco_fora"],
      ultimaPublicacao: null,
      ultimoKeepalive: null,
      verificadoEm: new Date().toISOString(),
    }
  }
}
