"use client"

import * as React from "react"

import type { MapaParagrafos } from "@/lib/contracts"
import { acaoAudioEnviado, acaoPrepararAudio, acaoPublicarAudio } from "@/app/admin/_lib/acoes-audio"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { converterParaM4a, garantirFaststart } from "@/lib/audio/converter-m4a"
import { mapaCompleto } from "@/lib/audio/sincronia"

/*
 * Área "Áudio" do documento (AUD-04): escolher o arquivo (ou arrastar),
 * aguardar e publicar = 3 ações. Estado numa linha só:
 * "Enviando N% → Preparando → Pronto para ouvir → Publicado".
 * O envio usa TUS (retoma sozinho se a conexão cair).
 */

const LIMITE_MB = 200
const ACEITOS = ".wav,.mp3,.m4a,.aac,audio/wav,audio/x-wav,audio/mpeg,audio/mp4,audio/x-m4a,audio/aac"

type Fase =
  | { tipo: "vazio" }
  | { tipo: "enviando"; pct: number; rotulo?: string }
  | { tipo: "preparando" }
  | { tipo: "pronto"; versao: number }
  | { tipo: "publicado"; versao: number | null }
  | { tipo: "erro"; mensagem: string }

const PASSOS = ["Enviando", "Preparando", "Pronto para ouvir", "Publicado"] as const

export interface AreaAudioProps {
  slug: string
  /** Parágrafos do texto, na ordem (para a marcação manual do mapa). */
  paragrafos: string[]
  publicada: { versao: number; duracao: number; url: string | null } | null
}

/** Confere a assinatura do arquivo: um .txt renomeado para .mp3 não passa. */
async function pareceAudio(arquivo: File): Promise<boolean> {
  const b = new Uint8Array(await arquivo.slice(0, 12).arrayBuffer())
  const txt = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n))
  if (txt(0, 4) === "RIFF" && txt(8, 4) === "WAVE") return true
  if (txt(0, 3) === "ID3") return true
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return true // quadro MP3/AAC (ADTS)
  if (txt(4, 4) === "ftyp") return true // M4A / MP4
  return false
}

/** Duração pelo cabeçalho do arquivo; se o navegador não abrir o blob, decodifica (até 60 MB). */
async function duracaoDoArquivo(arquivo: File, url: string): Promise<number> {
  try {
    return await duracaoDe(url)
  } catch {
    if (arquivo.size > 60 * 1024 * 1024) return 0
    const ctx = new AudioContext()
    try {
      const buffer = await ctx.decodeAudioData(await arquivo.arrayBuffer())
      return buffer.duration
    } finally {
      void ctx.close()
    }
  }
}

function duracaoDe(url: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const a = new Audio()
    a.preload = "metadata"
    a.onloadedmetadata = () => (Number.isFinite(a.duration) ? resolve(a.duration) : reject(new Error("sem duração")))
    a.onerror = () => reject(new Error("ilegível"))
    a.src = url
  })
}

function tempo(s: number) {
  const m = Math.floor(s / 60)
  return `${m}:${String(Math.floor(s % 60)).padStart(2, "0")}`
}

export function AreaAudio({ slug, paragrafos, publicada }: AreaAudioProps) {
  const [fase, setFase] = React.useState<Fase>(
    publicada ? { tipo: "publicado", versao: publicada.versao } : { tipo: "vazio" }
  )
  const [previa, setPrevia] = React.useState<{ url: string; duracao: number } | null>(
    publicada?.url ? { url: publicada.url, duracao: publicada.duracao } : null
  )
  const [arrastando, setArrastando] = React.useState(false)
  const inputRef = React.useRef<HTMLInputElement>(null)
  const envioRef = React.useRef<{ abort: () => Promise<void> } | null>(null)

  React.useEffect(() => () => void envioRef.current?.abort(), [])
  React.useEffect(() => {
    return () => {
      if (previa?.url.startsWith("blob:")) URL.revokeObjectURL(previa.url)
    }
  }, [previa])

  async function receber(original: File | undefined) {
    if (!original) return
    let arquivo: File = original
    if (arquivo.size > LIMITE_MB * 1024 * 1024) {
      setFase({
        tipo: "erro",
        mensagem: `Este áudio passa de ${LIMITE_MB} MB. Divida a gravação em partes menores e escolha de novo.`,
      })
      return
    }
    if (!(await pareceAudio(arquivo))) {
      setFase({ tipo: "erro", mensagem: "Este arquivo não parece ser um áudio. Escolha um WAV, MP3 ou M4A." })
      return
    }
    // Converte aqui mesmo para M4A mono 64 kbps, faststart, -18 LUFS (AUD-03/04):
    // a autora envia o WAV, MP3 ou memo do celular como está.
    setFase({ tipo: "enviando", pct: 0, rotulo: "Convertendo" })
    try {
      const convertido = await converterParaM4a(original, (pct) =>
        setFase({ tipo: "enviando", pct, rotulo: "Convertendo" })
      )
      // Sem codificador AAC (Chrome no Windows, Firefox): um M4A segue como
      // está, só com o índice movido para o começo; WAV/MP3 pedem outro navegador.
      const m4a = convertido ? null : await garantirFaststart(original)
      if (convertido) arquivo = convertido.arquivo
      else if (m4a) arquivo = m4a
      else {
        setFase({
          tipo: "erro",
          mensagem: "Este navegador não consegue preparar o áudio. Abra o painel no Chrome ou no Safari atualizado e escolha o arquivo de novo.",
        })
        return
      }
    } catch {
      setFase({ tipo: "erro", mensagem: "Não deu para abrir este áudio. Confira se ele toca no aparelho e escolha outra vez." })
      return
    }
    const local = URL.createObjectURL(arquivo)
    let duracao: number
    try {
      duracao = await duracaoDoArquivo(arquivo, local)
    } catch {
      URL.revokeObjectURL(local)
      setFase({ tipo: "erro", mensagem: "Não deu para abrir este áudio. Confira se ele toca no aparelho e escolha outra vez." })
      return
    }

    setFase({ tipo: "enviando", pct: 0 })
    const preparo = await acaoPrepararAudio(slug)
    if (!preparo.ok) {
      URL.revokeObjectURL(local)
      setFase({ tipo: "erro", mensagem: preparo.erro })
      return
    }

    try {
      if (preparo.valor.modo === "tus") {
        const { url, caminho } = preparo.valor
        const { Upload } = await import("tus-js-client")
        await new Promise<void>((resolve, reject) => {
          const envio = new Upload(arquivo, {
            endpoint: url,
            chunkSize: 6 * 1024 * 1024,
            retryDelays: [0, 1000, 3000, 5000, 10000, 20000],
            removeFingerprintOnSuccess: true,
            metadata: { bucketName: "audio", objectName: caminho, contentType: arquivo.type || "audio/mp4" },
            onProgress: (enviados, total) => setFase({ tipo: "enviando", pct: Math.floor((enviados / total) * 100) }),
            onSuccess: () => resolve(),
            onError: (e) => reject(e),
          })
          envioRef.current = envio
          // Retoma um envio interrompido do mesmo arquivo (queda de conexão).
          envio.findPreviousUploads().then((anteriores) => {
            if (anteriores.length) envio.resumeFromPreviousUpload(anteriores[0])
            envio.start()
          })
        })
      } else {
        // Modo de desenvolvimento: lê o arquivo em partes para mostrar o progresso real da leitura.
        const passo = Math.max(512 * 1024, Math.ceil(arquivo.size / 20))
        for (let i = 0; i < arquivo.size; i += passo) {
          await arquivo.slice(i, i + passo).arrayBuffer()
          await new Promise((r) => setTimeout(r, 60))
          setFase({ tipo: "enviando", pct: Math.min(99, Math.floor(((i + passo) / arquivo.size) * 100)) })
        }
      }
    } catch {
      setFase({ tipo: "erro", mensagem: "O envio parou. Confira a conexão e escolha o arquivo de novo: ele continua de onde parou." })
      return
    }
    envioRef.current = null

    setFase({ tipo: "preparando" })
    const registro = await acaoAudioEnviado(slug, preparo.valor.versao, original.name, duracao)
    if (!registro.ok) {
      setFase({ tipo: "erro", mensagem: registro.erro })
      return
    }
    setPrevia({ url: local, duracao })
    setFase({ tipo: "pronto", versao: preparo.valor.versao })
  }

  async function publicar(versao: number, mapa: MapaParagrafos | null) {
    const r = await acaoPublicarAudio(slug, versao, mapa)
    if (!r.ok) {
      toast.erro(r.erro)
      return
    }
    setFase({ tipo: "publicado", versao })
    const anterior = r.valor.anterior
    toast.sucesso("Áudio publicado.", {
      desfazer: async () => {
        const volta = await acaoPublicarAudio(slug, anterior, null)
        if (!volta.ok) return toast.erro(volta.erro)
        setFase(anterior ? { tipo: "publicado", versao: anterior } : { tipo: "pronto", versao })
        toast.aviso("Desfeito.")
      },
    })
  }

  async function tirarDoAr(versao: number | null) {
    const r = await acaoPublicarAudio(slug, null, null)
    if (!r.ok) return toast.erro(r.erro)
    setFase(versao ? { tipo: "pronto", versao } : { tipo: "vazio" })
    toast.sucesso("Áudio saiu do ar.", {
      desfazer: async () => {
        const volta = await acaoPublicarAudio(slug, versao, null)
        if (!volta.ok) return toast.erro(volta.erro)
        setFase({ tipo: "publicado", versao })
        toast.aviso("Desfeito.")
      },
    })
  }

  const passoAtual =
    fase.tipo === "enviando" ? 0 : fase.tipo === "preparando" ? 1 : fase.tipo === "pronto" ? 2 : fase.tipo === "publicado" ? 3 : -1

  return (
    <section aria-labelledby="audio-titulo" className="mt-10 [&_*]:scroll-mb-24">
      <h2 id="audio-titulo" className="border-b border-ink pb-3 text-ui font-bold">
        Áudio
      </h2>

      <input
        ref={inputRef}
        id="arquivo-audio"
        type="file"
        accept={ACEITOS}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(e) => {
          void receber(e.target.files?.[0])
          e.target.value = ""
        }}
      />

      {passoAtual >= 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-x-2 text-ui" aria-live="polite" data-slot="estado-audio">
          {PASSOS.map((passo, i) => (
            <React.Fragment key={passo}>
              {i > 0 && <span aria-hidden="true">→</span>}
              <span className={cn(i === passoAtual ? "font-bold" : "font-normal", i > passoAtual && "text-ink")}>
                {i === passoAtual && <span className="sr-only">Agora: </span>}
                {i === 0 && fase.tipo === "enviando" ? `${fase.rotulo ?? "Enviando"} ${fase.pct}%` : passo}
              </span>
            </React.Fragment>
          ))}
        </p>
      )}

      {fase.tipo === "erro" && (
        <div role="alert" className="mt-3 rounded-md border border-ink bg-mist-50 p-3 text-ui">
          <p>{fase.mensagem}</p>
          <Button variant="secundaria" size="compacto" className="mt-3" onClick={() => inputRef.current?.click()}>
            Escolher outro arquivo
          </Button>
        </div>
      )}

      {(fase.tipo === "vazio" || fase.tipo === "erro") && (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setArrastando(true)
          }}
          onDragLeave={() => setArrastando(false)}
          onDrop={(e) => {
            e.preventDefault()
            setArrastando(false)
            void receber(e.dataTransfer.files?.[0])
          }}
          className={cn(
            "mt-3 flex flex-col items-start gap-3 rounded-md border border-dashed border-ink p-4 sm:flex-row sm:items-center",
            arrastando ? "bg-mist-200" : "bg-mist-50"
          )}
        >
          <p className="flex-1 text-ui">Grave no celular ou escolha um arquivo WAV, MP3 ou M4A.</p>
          {fase.tipo === "vazio" && (
            <Button variant="secundaria" onClick={() => inputRef.current?.click()}>
              Escolher áudio
            </Button>
          )}
        </div>
      )}

      {(fase.tipo === "pronto" || fase.tipo === "publicado") && (
        <div className="mt-4 flex flex-col gap-4">
          {previa && <Previa url={previa.url} duracao={previa.duracao} />}
          {fase.tipo === "pronto" && (
            <Marcacao
              paragrafos={paragrafos}
              duracao={previa?.duracao ?? 0}
              onPublicar={(mapa) => publicar(fase.versao, mapa)}
            />
          )}
          {fase.tipo === "publicado" && (
            <div className="flex flex-wrap gap-2.5">
              <Button variant="secundaria" onClick={() => inputRef.current?.click()}>
                Trocar áudio
              </Button>
              <Button variant="secundaria" onClick={() => tirarDoAr(fase.versao)}>
                Tirar do ar
              </Button>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

/* ─── Prévia: tocar, pausar e ver o tempo ─── */

function Previa({ url, duracao }: { url: string; duracao: number }) {
  const ref = React.useRef<HTMLAudioElement>(null)
  const [tocando, setTocando] = React.useState(false)
  const [t, setT] = React.useState(0)
  return (
    <>
      <div className="flex items-center gap-3 rounded-md border border-mist-200 bg-mist-100 p-3">
        <audio
          ref={ref}
          src={url}
          preload="metadata"
          onPlay={() => setTocando(true)}
          onPause={() => setTocando(false)}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          id="previa-audio"
        />
        <Button
          variant="secundaria"
          size="compacto"
          aria-pressed={tocando}
          onClick={() => (tocando ? ref.current?.pause() : void ref.current?.play())}
        >
          {tocando ? "Pausar" : "Ouvir"}
        </Button>
        <div className="relative h-px flex-1 bg-mist-200" aria-hidden="true">
          <div className="absolute inset-y-0 left-0 bg-ink" style={{ width: `${duracao ? (t / duracao) * 100 : 0}%` }} />
        </div>
        <span className="font-mono text-caption tabular-nums">
          {tempo(t)} / {tempo(duracao)}
        </span>
      </div>
    </>
  )
}

/* ─── Mapa por parágrafo, marcado à mão enquanto ouve (opcional) ─── */

function Marcacao({
  paragrafos,
  duracao,
  onPublicar,
}: {
  paragrafos: string[]
  duracao: number
  onPublicar: (mapa: MapaParagrafos | null) => Promise<void>
}) {
  const [marcando, setMarcando] = React.useState(false)
  const [inicios, setInicios] = React.useState<number[]>([])
  const proximo = inicios.length

  function marcar() {
    const audio = document.getElementById("previa-audio") as HTMLAudioElement | null
    setInicios((v) => [...v, audio?.currentTime ?? 0])
  }

  // Sem marcação (ou marcação parcial), o resto do mapa sai da duração,
  // proporcional ao tamanho de cada parágrafo (AUD-05): nunca publica sem mapa.
  function mapa(): MapaParagrafos | null {
    return mapaCompleto(paragrafos, duracao, inicios)
  }

  return (
    <div className="flex flex-col gap-3">
      {marcando && paragrafos.length > 0 && (
        <div className="rounded-md border border-mist-200 bg-mist-50 p-3">
          {proximo < paragrafos.length ? (
            <>
              <p className="text-caption font-bold uppercase tracking-[0.1em]" aria-live="polite">
                Parágrafo {proximo + 1} de {paragrafos.length}
              </p>
              <p className="mt-1 line-clamp-2 font-serif text-read">{paragrafos[proximo]}</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <Button variant="secundaria" size="compacto" onClick={marcar}>
                  Começa aqui
                </Button>
                {inicios.length > 0 && (
                  <Button variant="secundaria" size="compacto" onClick={() => setInicios((v) => v.slice(0, -1))}>
                    Voltar um
                  </Button>
                )}
              </div>
            </>
          ) : (
            <p className="text-ui">Todos os parágrafos marcados.</p>
          )}
        </div>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secundaria" onClick={() => onPublicar(mapa())}>
          Publicar áudio
        </Button>
        {!marcando && paragrafos.length > 1 && (
          <Button variant="secundaria" onClick={() => setMarcando(true)}>
            Marcar parágrafos
          </Button>
        )}
      </div>
    </div>
  )
}
