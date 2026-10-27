/*
 * Media Session (AUD-01, 04 §a.2): tela de bloqueio, fones, relógio.
 * Detecção de recurso (ainda não é Baseline). Próxima e anterior só são
 * registradas quando a faixa vizinha tem áudio: botão sem destino seria
 * um controle morto na tela de bloqueio.
 */

export interface MetaSessao {
  titulo: string
  /** Rota da obra; a capa quadrada mora em `${href}/capa-som`. */
  href: string
}

export interface AcoesSessao {
  tocar: () => void
  pausar: () => void
  /** Desloca a posição em segundos (negativo volta). */
  pular: (segundos: number) => void
  buscar: (t: number) => void
  proxima?: (() => void) | null
  anterior?: (() => void) | null
}

const SALTO_S = 15

function suportado(): boolean {
  return typeof navigator !== "undefined" && "mediaSession" in navigator
}

/** Liga a sessão ao elemento de áudio. Devolve a limpeza. */
export function ligarMediaSession(audio: HTMLAudioElement, meta: MetaSessao, acoes: AcoesSessao): () => void {
  if (!suportado()) return () => {}
  const ms = navigator.mediaSession

  try {
    ms.metadata = new MediaMetadata({
      title: meta.titulo,
      artist: "Thais Teofilo",
      album: "Korú",
      artwork: [
        { src: `${meta.href}/capa-som?t=512`, sizes: "512x512", type: "image/png" },
        { src: `${meta.href}/capa-som?t=192`, sizes: "192x192", type: "image/png" },
      ],
    })
  } catch {
    // MediaMetadata indisponível: segue sem metadados.
  }

  const handlers: [MediaSessionAction, MediaSessionActionHandler | null][] = [
    ["play", () => acoes.tocar()],
    ["pause", () => acoes.pausar()],
    ["seekbackward", (d) => acoes.pular(-(d.seekOffset ?? SALTO_S))],
    ["seekforward", (d) => acoes.pular(d.seekOffset ?? SALTO_S)],
    [
      "seekto",
      (d) => {
        if (d.seekTime != null) acoes.buscar(d.seekTime)
      },
    ],
    ["nexttrack", acoes.proxima ? () => acoes.proxima?.() : null],
    ["previoustrack", acoes.anterior ? () => acoes.anterior?.() : null],
  ]
  for (const [acao, h] of handlers) {
    try {
      ms.setActionHandler(acao, h)
    } catch {
      // Ação não suportada neste navegador.
    }
  }

  const sincronizar = () => {
    ms.playbackState = audio.paused ? "paused" : "playing"
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      try {
        ms.setPositionState({
          duration: audio.duration,
          playbackRate: audio.playbackRate || 1,
          position: Math.min(audio.currentTime, audio.duration),
        })
      } catch {
        // Posição inválida durante a troca de faixa.
      }
    }
  }
  const eventos = ["play", "pause", "ratechange", "durationchange", "seeked", "loadedmetadata"] as const
  eventos.forEach((e) => audio.addEventListener(e, sincronizar))
  sincronizar()

  return () => {
    eventos.forEach((e) => audio.removeEventListener(e, sincronizar))
    for (const [acao] of handlers) {
      try {
        ms.setActionHandler(acao, null)
      } catch {
        // idem
      }
    }
  }
}

/** Limpa os metadados quando nada está carregado. */
export function limparMediaSession(): void {
  if (!suportado()) return
  try {
    navigator.mediaSession.metadata = null
    navigator.mediaSession.playbackState = "none"
  } catch {
    // idem
  }
}
