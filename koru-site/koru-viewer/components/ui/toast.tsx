"use client"

import { Toaster as Sonner, toast as sonnerToast, type ExternalToast } from "sonner"

/*
 * Toast na identidade (HEU-01, A11Y-09): pílula #1C1C1C com texto papel,
 * 8 s na tela, anunciado por aria-live (polite) e sem roubar o foco.
 * Montado uma vez em app/layout.tsx.
 */

const DURACAO = 8000

export function Toaster() {
  return (
    <Sonner
      position="bottom-center"
      duration={DURACAO}
      visibleToasts={3}
      gap={8}
      offset={{ bottom: "calc(18px + env(safe-area-inset-bottom) + var(--player-h))" }}
      mobileOffset={{ bottom: "calc(18px + env(safe-area-inset-bottom) + var(--player-h))" }}
      containerAriaLabel="Avisos"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 rounded-full bg-ink-soft px-5 py-3 font-sans text-ui text-paper shadow-sheet",
          title: "font-medium",
          description: "text-paper",
          actionButton:
            "ml-auto inline-flex h-11 shrink-0 items-center rounded-full border border-paper px-4 font-medium text-paper hover:bg-ink focus-visible:outline-paper",
          cancelButton: "inline-flex h-11 shrink-0 items-center rounded-full px-4 text-paper underline focus-visible:outline-paper",
          closeButton: "text-paper",
        },
      }}
    />
  )
}

type OpcoesToast = Omit<ExternalToast, "action"> & {
  /** Mostra o botão "Desfazer" e chama esta função se tocado. */
  desfazer?: () => void
  /** Mostra o botão "Tentar de novo" (erros, HEU-05) e chama esta função se tocado. */
  tentarDeNovo?: () => void
}

function comDesfazer({ desfazer, tentarDeNovo, ...opcoes }: OpcoesToast = {}): ExternalToast {
  if (desfazer) return { ...opcoes, action: { label: "Desfazer", onClick: () => desfazer() } }
  if (tentarDeNovo) return { ...opcoes, action: { label: "Tentar de novo", onClick: () => tentarDeNovo() } }
  return opcoes
}

/** API de avisos em português. Mensagens curtas, sem código de erro. */
export const toast = {
  /** Confirmação curta ("Publicado."). */
  sucesso: (mensagem: string, opcoes?: OpcoesToast) => sonnerToast(mensagem, comDesfazer(opcoes)),
  /** Erro com 1 ação de correção na própria frase ("Não deu para salvar. Tente de novo."). */
  erro: (mensagem: string, opcoes?: OpcoesToast) => sonnerToast(mensagem, comDesfazer(opcoes)),
  /** Aviso neutro. */
  aviso: (mensagem: string, opcoes?: OpcoesToast) => sonnerToast(mensagem, comDesfazer(opcoes)),
  /** Acompanha uma Promise: "carregando" na hora, depois sucesso ou erro. */
  promessa: <T,>(
    promessa: Promise<T>,
    textos: { carregando: string; sucesso: string; erro: string }
  ) =>
    sonnerToast.promise(promessa, {
      loading: textos.carregando,
      success: textos.sucesso,
      error: textos.erro,
    }),
  fechar: (id?: string | number) => sonnerToast.dismiss(id),
}
