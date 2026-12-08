"use client"

/*
 * Ditado (dez/26): falar a pergunta e ver o texto aparecer no campo.
 * Web Speech API do navegador (SpeechRecognition / webkitSpeechRecognition),
 * pt-BR, contínua e com resultados interinos: o que ainda está sendo ouvido
 * aparece e vai se corrigindo; o final fixa. O texto soma ao que já estava
 * digitado. Nunca envia sozinho.
 *
 * `suportado` só vira true depois de montar (o servidor não sabe do
 * navegador), então o botão não causa erro de hidratação.
 * Firefox não tem a API: lá o botão simplesmente não aparece.
 *
 * Usado por CampoConversa (hero da home e /conversar) e pelo painel das
 * leituras (components/chat/chat-leitura.tsx).
 */

import * as React from "react"

/* Tipos mínimos da Web Speech API (nem todo lib.dom traz). */
interface AlternativaFala {
  readonly transcript: string
}
interface ResultadoFala {
  readonly isFinal: boolean
  readonly length: number
  readonly [indice: number]: AlternativaFala
}
interface ListaResultados {
  readonly length: number
  readonly [indice: number]: ResultadoFala
}
interface EventoResultadoFala extends Event {
  readonly resultIndex: number
  readonly results: ListaResultados
}
interface EventoErroFala extends Event {
  readonly error: string
}
interface Reconhecedor {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((e: EventoResultadoFala) => void) | null
  onerror: ((e: EventoErroFala) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
type ConstrutorReconhecedor = new () => Reconhecedor

function construtor(): ConstrutorReconhecedor | null {
  if (typeof window === "undefined") return null
  const w = window as unknown as {
    SpeechRecognition?: ConstrutorReconhecedor
    webkitSpeechRecognition?: ConstrutorReconhecedor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

export const AVISOS_DITADO = {
  permissao: "Não consegui ouvir. Confira a permissão do microfone.",
  silencio: "Não ouvi nada. Toque no microfone e fale de novo.",
  falhou: "Não consegui ouvir agora. Tente de novo ou escreva a pergunta.",
} as const

const LIMITE = 500

export interface OpcoesDitado {
  /** Texto atual do campo (o ditado soma a ele). */
  texto: string
  aoMudarTexto: (texto: string) => void
}

export interface Ditado {
  /** O navegador tem reconhecimento de fala (só se sabe depois de montar). */
  suportado: boolean
  ouvindo: boolean
  /** Aviso curto em pt-BR quando a permissão é negada ou o reconhecimento falha. */
  erro: string | null
  /** Começa ou para de ouvir (parar fixa o que já foi ouvido). */
  alternar: () => void
  /** Para e descarta o que ainda chegaria (usar ao enviar). */
  cancelar: () => void
  limparErro: () => void
}

export function useDitado({ texto, aoMudarTexto }: OpcoesDitado): Ditado {
  const [suportado, setSuportado] = React.useState(false)
  const [ouvindo, setOuvindo] = React.useState(false)
  const [erro, setErro] = React.useState<string | null>(null)
  const reconhecedor = React.useRef<Reconhecedor | null>(null)
  const textoRef = React.useRef(texto)
  const mudarRef = React.useRef(aoMudarTexto)
  React.useEffect(() => {
    textoRef.current = texto
    mudarRef.current = aoMudarTexto
  })

  React.useEffect(() => {
    setSuportado(construtor() !== null)
    return () => {
      const r = reconhecedor.current
      reconhecedor.current = null
      if (r) {
        r.onresult = r.onerror = r.onend = null
        r.abort()
      }
    }
  }, [])

  const cancelar = React.useCallback(() => {
    const r = reconhecedor.current
    reconhecedor.current = null
    if (r) {
      r.onresult = r.onerror = r.onend = null
      r.abort()
    }
    setOuvindo(false)
  }, [])

  const comecar = React.useCallback(() => {
    const Ctor = construtor()
    if (!Ctor) return
    let r: Reconhecedor
    try {
      r = new Ctor()
    } catch {
      setErro(AVISOS_DITADO.falhou)
      return
    }
    r.lang = "pt-BR"
    r.continuous = true
    r.interimResults = true

    // O que já estava escrito fica; a fala entra depois, com um espaço.
    const atual = textoRef.current
    const base = atual && !/\s$/.test(atual) ? `${atual} ` : atual

    r.onresult = (e) => {
      if (reconhecedor.current !== r) return
      let finais = ""
      let interinos = ""
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]
        const trecho = res[0]?.transcript ?? ""
        if (res.isFinal) finais += trecho
        else interinos += trecho
      }
      const falado = `${finais}${interinos}`.replace(/\s+/g, " ").trimStart()
      mudarRef.current(`${base}${falado}`.slice(0, LIMITE))
    }
    r.onerror = (e) => {
      if (reconhecedor.current !== r) return
      if (e.error === "aborted") return
      setErro(
        e.error === "not-allowed" || e.error === "service-not-allowed" || e.error === "audio-capture"
          ? AVISOS_DITADO.permissao
          : e.error === "no-speech"
            ? AVISOS_DITADO.silencio
            : AVISOS_DITADO.falhou
      )
    }
    r.onend = () => {
      if (reconhecedor.current !== r) return
      reconhecedor.current = null
      setOuvindo(false)
    }

    reconhecedor.current = r
    setErro(null)
    try {
      r.start()
      setOuvindo(true)
    } catch {
      reconhecedor.current = null
      setErro(AVISOS_DITADO.falhou)
    }
  }, [])

  const alternar = React.useCallback(() => {
    const r = reconhecedor.current
    if (r) {
      // stop() ainda entrega o último resultado final; onend fecha o estado.
      r.stop()
      setOuvindo(false)
      return
    }
    comecar()
  }, [comecar])

  const limparErro = React.useCallback(() => setErro(null), [])

  return { suportado, ouvindo, erro, alternar, cancelar, limparErro }
}
