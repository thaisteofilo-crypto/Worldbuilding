import "server-only"

import { quandoHumano } from "@/components/admin/estado"
import { agruparNoPlano, proximoRascunho } from "@/components/admin/plano"
import { isOffline } from "@/lib/offline"
import { createAdminDb } from "@/lib/supabase/admin"
import { memoria } from "./memoria"
import type { TextoAdmin } from "./textos"

/*
 * Próximo passo do painel (R6: FLX-01, HIE-01, ADM-06), calculado do estado
 * real e seguindo o plano de lançamento (Bíblia → contos → livro):
 * 1. o primeiro rascunho do plano: "Publicar «X»", com a ação de abrir;
 * 2. senão, o próximo agendado: quando entra no ar (nada a fazer);
 * 3. senão, se ainda não há áudio: gravar o primeiro;
 * 4. tudo feito: o bloco some e "Novo texto" volta a ser a ação principal.
 * Só tarefas da autora: ligar o banco é trabalho técnico e aparece na linha
 * de saúde (ADM-04), não aqui. Nenhuma data inventada.
 */

export interface ProximoPasso {
  titulo: string
  ajuda: string
  /** Ação única do bloco (a ação primária da tela, quando existe). */
  acao?: { href: string; rotulo: string }
}

async function algumAudio(): Promise<boolean> {
  if (isOffline()) return [...memoria().audios.values()].some((v) => v.length > 0)
  try {
    const { count } = await createAdminDb().from("audio_tracks").select("id", { count: "exact", head: true })
    return (count ?? 0) > 0
  } catch {
    return false
  }
}

export async function proximoPasso(textos: TextoAdmin[]): Promise<ProximoPasso | null> {
  const rascunho = proximoRascunho(textos)
  if (rascunho) {
    const { texto, etapa } = rascunho
    return {
      titulo: `Publicar “${texto.titulo}”`,
      ajuda: `É o próximo da etapa ${etapa.ordinal}, ${etapa.titulo}. Abra, revise e toque em Publicar; depois leve para o Substack.`,
      acao: { href: `/admin/texto/${texto.slug}`, rotulo: "Abrir para publicar" },
    }
  }
  const agendado = agruparNoPlano(textos)
    .flatMap((g) => g.itens)
    .filter((t) => t.estado === "agendado" && t.publicarEm)
    .sort((a, b) => Date.parse(a.publicarEm!) - Date.parse(b.publicarEm!))[0]
  if (agendado) {
    return {
      titulo: `“${agendado.titulo}” entra no ar ${quandoHumano(agendado.publicarEm)}`,
      ajuda: "Nada a fazer: ele entra sozinho no horário. Para mudar, abra o texto no plano abaixo.",
    }
  }
  if (!(await algumAudio())) {
    return {
      titulo: "Gravar o primeiro áudio",
      ajuda: "Abra um texto no plano abaixo e use a aba Áudio. A leitora passa a poder ouvir.",
    }
  }
  return null
}
