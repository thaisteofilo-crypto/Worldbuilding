"use client"

import * as React from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/*
 * Primeiros passos (ADM-06): na primeira visita, as 5 tarefas da autora,
 * cada uma a no máximo 4 toques daqui. Some quando ela esconde (com
 * Desfazer). O estado fica neste aparelho; quando houver banco, vai para
 * admin_settings sem mudar a tela.
 */

const CHAVE = "koru.admin.primeiros-passos"

const PASSOS = [
  { id: "escrever", rotulo: "Escrever um texto novo", href: "/admin/texto/novo", ajuda: "Ele nasce rascunho: ninguém vê até você publicar." },
  { id: "publicar", rotulo: "Publicar ou tirar do ar", href: "/admin#grupo-rascunho", ajuda: "Na lista, o botão ao lado de cada texto. Dá para desfazer." },
  { id: "imagem", rotulo: "Trocar uma imagem", href: "/admin/arquivo/imagens/capa", ajuda: "Escolha a imagem nova; a antiga volta com Desfazer." },
  { id: "leitoras", rotulo: "Ver quem está lendo", href: "/admin/leitoras", ajuda: "Quantas abriram, terminaram e onde pararam." },
  { id: "ia", rotulo: "Conferir a IA das perguntas", href: "/admin/arquivo/configuracoes", ajuda: "Um toque em Testar agora diz se está tudo certo." },
] as const

interface Estado {
  escondido: boolean
  feitos: string[]
}

function ler(): Estado {
  try {
    const bruto = localStorage.getItem(CHAVE)
    if (bruto) return { escondido: false, feitos: [], ...JSON.parse(bruto) }
  } catch {}
  return { escondido: false, feitos: [] }
}

function gravar(e: Estado) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(e))
  } catch {}
}

export function PrimeirosPassos() {
  const [estado, setEstado] = React.useState<Estado | null>(null)

  React.useEffect(() => setEstado(ler()), [])

  const mudar = React.useCallback((novo: Estado) => {
    setEstado(novo)
    gravar(novo)
  }, [])

  if (!estado || estado.escondido) return null
  const feitos = new Set(estado.feitos)

  return (
    <section aria-labelledby="primeiros-passos" data-slot="primeiros-passos" className="rounded-sm border border-ink p-4">
      <div className="flex items-start gap-3">
        <h2 id="primeiros-passos" className="flex-1 text-ui font-bold uppercase tracking-[0.14em]">
          Primeiros passos · {feitos.size} de {PASSOS.length}
        </h2>
        <Button
          variant="secundaria"
          size="compacto"
          onClick={() => {
            const anterior = estado
            mudar({ ...estado, escondido: true })
            toast.sucesso("Primeiros passos escondidos.", { desfazer: () => mudar(anterior) })
          }}
        >
          Esconder
        </Button>
      </div>
      <ol className="mt-3 flex flex-col">
        {PASSOS.map((p) => (
          <li key={p.id} className="border-b border-ink last:border-b-0">
            <Link
              href={p.href}
              onClick={() => feitos.has(p.id) || mudar({ ...estado, feitos: [...estado.feitos, p.id] })}
              className="flex min-h-11 flex-col justify-center py-2"
            >
              <span className="text-ui">
                <span aria-hidden="true">{feitos.has(p.id) ? "✓ " : "○ "}</span>
                <span className={feitos.has(p.id) ? "line-through" : "font-bold"}>{p.rotulo}</span>
                {feitos.has(p.id) && <span className="sr-only"> (feito)</span>}
              </span>
              <span className="text-caption">{p.ajuda}</span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  )
}
