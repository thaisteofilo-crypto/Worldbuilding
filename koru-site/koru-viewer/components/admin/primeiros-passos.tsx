"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/*
 * Primeiros passos (ADM-06): na primeira visita, as 5 tarefas da autora e
 * onde cada uma fica, a no máximo 4 toques daqui. Só texto (ADM-01): os
 * caminhos já são a navegação e o botão "Novo texto"; repetir os atalhos
 * aqui dobraria as portas. Some quando ela esconde (com Desfazer). O estado
 * fica neste aparelho; quando houver banco, vai para admin_settings.
 */

const CHAVE = "koru.admin.primeiros-passos"
/** Espelho da escolha em cookie, para o servidor renderizar já certo (sem salto de layout). */
export const COOKIE_PRIMEIROS_PASSOS = "koru-admin-pp"

const PASSOS = [
  { id: "escrever", rotulo: "Escrever um texto novo", onde: "Botão Novo texto, aqui em cima. Ele nasce rascunho: ninguém vê até você publicar." },
  { id: "publicar", rotulo: "Publicar ou tirar do ar", onde: "Na lista abaixo, o botão ao lado de cada texto. Dá para desfazer." },
  { id: "imagem", rotulo: "Trocar uma imagem", onde: "Arquivo, depois Imagens. A antiga volta com Desfazer." },
  { id: "leitoras", rotulo: "Ver quem está lendo", onde: "Leitoras, no topo: quantas abriram, terminaram e onde pararam." },
  { id: "ia", rotulo: "Conferir a IA das perguntas", onde: "Arquivo, depois Configurações: Testar agora diz se está tudo certo." },
] as const

function lerEscondido(): boolean {
  try {
    const bruto = localStorage.getItem(CHAVE)
    return bruto ? Boolean(JSON.parse(bruto).escondido) : false
  } catch {
    return false
  }
}

function gravar(escondido: boolean) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ escondido }))
  } catch {}
  document.cookie = `${COOKIE_PRIMEIROS_PASSOS}=${escondido ? "1" : "0"}; path=/admin; max-age=31536000; samesite=lax`
}

export function PrimeirosPassos({ escondidoNoServidor = false }: { escondidoNoServidor?: boolean }) {
  const [escondido, setEscondido] = React.useState<boolean>(escondidoNoServidor)

  // Quem escondeu antes do cookie existir: migra a escolha deste aparelho.
  React.useEffect(() => {
    if (!escondidoNoServidor && lerEscondido()) {
      setEscondido(true)
      gravar(true)
    }
  }, [escondidoNoServidor])

  const mudar = React.useCallback((novo: boolean) => {
    setEscondido(novo)
    gravar(novo)
  }, [])

  if (escondido) return null

  return (
    <section aria-labelledby="primeiros-passos" data-slot="primeiros-passos" className="rounded-sm border border-ink p-4">
      <div className="flex items-start gap-3">
        <h2 id="primeiros-passos" className="flex-1 text-ui font-bold uppercase tracking-[0.14em]">
          Primeiros passos
        </h2>
        <Button
          variant="secundaria"
          size="compacto"
          onClick={() => {
            mudar(true)
            toast.sucesso("Primeiros passos escondidos.", { desfazer: () => mudar(false) })
          }}
        >
          Esconder
        </Button>
      </div>
      <ol className="mt-3 flex flex-col">
        {PASSOS.map((p) => (
          <li key={p.id} className="flex flex-col justify-center border-b border-ink py-2 last:border-b-0">
            <span className="text-ui font-bold">{p.rotulo}</span>
            <span className="text-caption">{p.onde}</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
