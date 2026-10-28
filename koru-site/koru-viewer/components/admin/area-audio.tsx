"use client"

import * as React from "react"

import type { MapaParagrafos } from "@/lib/contracts"
import { acaoAudioEnviado, acaoPrepararAudio, acaoPublicarAudio } from "@/app/admin/_lib/acoes-audio"
import { seguro } from "@/components/admin/acao-segura"
import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { cn } from "@/lib/utils"
import { converterParaM4a, ErroFormato } from "@/lib/audio/converter-m4a"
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
  | { tipo: "enviando"; pct: number }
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
/** Até aqui, envio padrão; acima, TUS em partes deste tamanho (AUD-03). */
const LIMITE_SIMPLES = 6 * 1024 * 1024
/** Arquivos versionados nunca mudam: 1 ano no CDN do Storage. */
const CACHE_ARQUIVO = "31536000"

const NAO_E_AUDIO = "Esse arquivo não parece ser um áudio. Escolha um WAV, MP3 ou M4A."

function ehMp3(arquivo: File): boolean {
  return arquivo.type === "audio/mpeg" || /\.mp3$/i.test(arquivo.name)
}

type MimeEnvio = "audio/mp4" | "audio/mpeg" | "audio/wav"

/** Tipo do arquivo que sobe: M4A convertido, ou o original (MP3, M4A ou WAV) sem codificador AAC. */
async function mimeDoEnvio(arquivo: File): Promise<MimeEnvio> {
  if (ehMp3(arquivo)) return "audio/mpeg"
  const b = new Uint8Array(await arquivo.slice(0, 12).arrayBuffer())
  const txt = (i: number, n: number) => String.fromCharCode(...b.slice(i, i + n))
  if (txt(0, 4) === "RIFF" && txt(8, 4) === "WAVE") return "audio/wav"
  if (txt(0, 3) === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0 && (b[1] & 0x06) !== 0)) return "audio/mpeg"
  return "audio/mp4"
}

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
      setFase({ tipo: "erro", mensagem: NAO_E_AUDIO })
      return
    }
    // Converte aqui mesmo para M4A mono 64 kbps, faststart, -18 LUFS (AUD-03/04):
    // a autora envia o WAV, MP3 ou memo do celular como está. O decode vem
    // antes de qualquer envio: arquivo ilegível recebe a mensagem de formato.
    // Sem codificador AAC (Chromium sem codecs proprietários, WebKit sem
    // AudioEncoder) o original sobe como está (MP3, M4A ou WAV): o servidor
    // confere e registra; a autora nunca fica sem enviar (AUD-04, ciclo 2).
    // A conversão é a primeira parte de "Enviando N%" (0-40%), não um 5º estado.
    setFase({ tipo: "enviando", pct: 0 })
    let inicioEnvio = 0
    try {
      const convertido = await converterParaM4a(original, (pct) =>
        setFase({ tipo: "enviando", pct: Math.floor(pct * 0.4) })
      )
      if (convertido) {
        arquivo = convertido.arquivo
        inicioEnvio = 40
      }
    } catch (e) {
      setFase({
        tipo: "erro",
        mensagem: e instanceof ErroFormato ? NAO_E_AUDIO : "A conversão parou no meio. Escolha o arquivo de novo.",
      })
      return
    }
    const local = URL.createObjectURL(arquivo)
    let duracao: number
    try {
      duracao = await duracaoDoArquivo(arquivo, local)
    } catch {
      URL.revokeObjectURL(local)
      setFase({ tipo: "erro", mensagem: NAO_E_AUDIO })
      return
    }

    const pctEnvio = (p: number) => Math.min(99, inicioEnvio + Math.floor((p * (100 - inicioEnvio)) / 100))
    setFase({ tipo: "enviando", pct: pctEnvio(0) })
    const mime = await mimeDoEnvio(arquivo)
    const preparo = await seguro(acaoPrepararAudio(slug, mime))
    if (!preparo.ok) {
      URL.revokeObjectURL(local)
      setFase({ tipo: "erro", mensagem: preparo.erro })
      return
    }

    try {
      if (preparo.valor.modo === "tus") {
        const { url, caminho } = preparo.valor
        // Token da sessão da autora: o Storage só aceita o envio dela (policy).
        const { createClient } = await import("@/lib/supabase/client")
        const supabase = createClient()
        const { data: sessao } = await supabase.auth.getSession()
        const token = sessao.session?.access_token
        if (!token) throw new Error("sem sessão")
        const tipo = mime
        if (arquivo.size <= LIMITE_SIMPLES) {
          // Até 6 MB: envio padrão, de uma vez (AUD-03).
          setFase({ tipo: "enviando", pct: pctEnvio(10) })
          const { error } = await supabase.storage
            .from("audio")
            .upload(caminho, arquivo, { cacheControl: CACHE_ARQUIVO, upsert: false, contentType: tipo })
          if (error) throw error
        } else {
          // Acima de 6 MB: TUS, em partes de 6 MB, com retomada.
          const { Upload } = await import("tus-js-client")
          await new Promise<void>((resolve, reject) => {
            const envio = new Upload(arquivo, {
              endpoint: url,
              chunkSize: LIMITE_SIMPLES,
              retryDelays: [0, 1000, 3000, 5000, 10000, 20000],
              removeFingerprintOnSuccess: true,
              uploadDataDuringCreation: true,
              headers: { authorization: `Bearer ${token}`, "x-upsert": "false" },
              metadata: { bucketName: "audio", objectName: caminho, contentType: tipo, cacheControl: CACHE_ARQUIVO },
              onProgress: (enviados, total) => setFase({ tipo: "enviando", pct: pctEnvio((enviados / total) * 100) }),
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
        }
      } else {
        // Modo de desenvolvimento: lê o arquivo em partes para mostrar o progresso real da leitura.
        const passo = Math.max(512 * 1024, Math.ceil(arquivo.size / 20))
        for (let i = 0; i < arquivo.size; i += passo) {
          await arquivo.slice(i, i + passo).arrayBuffer()
          await new Promise((r) => setTimeout(r, 60))
          setFase({ tipo: "enviando", pct: pctEnvio(((i + passo) / arquivo.size) * 100) })
        }
      }
    } catch (e) {
      // 400/415 do Storage = tipo recusado (formato), não queda de rede.
      const erro = e as { statusCode?: string | number; originalResponse?: { getStatus?: () => number } } | null
      const status = Number(erro?.statusCode ?? erro?.originalResponse?.getStatus?.())
      setFase({
        tipo: "erro",
        mensagem: status === 400 || status === 415 || status === 422
          ? NAO_E_AUDIO
          : "O envio caiu no meio. Escolha o mesmo arquivo de novo: ele continua de onde parou.",
      })
      return
    }
    envioRef.current = null

    setFase({ tipo: "preparando" })
    const registro = await seguro(acaoAudioEnviado(slug, preparo.valor.versao, original.name, duracao))
    if (!registro.ok) {
      setFase({ tipo: "erro", mensagem: registro.erro })
      return
    }
    setPrevia({ url: local, duracao })
    setFase({ tipo: "pronto", versao: preparo.valor.versao })
  }

  async function publicar(versao: number, mapa: MapaParagrafos | null) {
    const r = await seguro(acaoPublicarAudio(slug, versao, mapa))
    if (!r.ok) {
      toast.erro(r.erro)
      return
    }
    setFase({ tipo: "publicado", versao })
    const anterior = r.valor.anterior
    toast.sucesso("Áudio publicado.", {
      desfazer: async () => {
        const volta = await seguro(acaoPublicarAudio(slug, anterior, null))
        if (!volta.ok) return toast.erro(volta.erro)
        setFase(anterior ? { tipo: "publicado", versao: anterior } : { tipo: "pronto", versao })
        toast.aviso("Desfeito.")
      },
    })
  }

  async function tirarDoAr(versao: number | null) {
    const r = await seguro(acaoPublicarAudio(slug, null, null))
    if (!r.ok) return toast.erro(r.erro)
    setFase(versao ? { tipo: "pronto", versao } : { tipo: "vazio" })
    toast.sucesso("Áudio saiu do ar. A versão fica arquivada.", {
      desfazer: async () => {
        const volta = await seguro(acaoPublicarAudio(slug, versao, null))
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
        aria-label="Enviar arquivo de áudio"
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
        <p className="mt-3 flex flex-wrap items-center gap-x-2 text-ui" aria-live="polite"
          aria-busy={fase.tipo === "enviando" || fase.tipo === "preparando" || undefined}
          data-slot="estado-audio"
        >
          {PASSOS.map((passo, i) => (
            <React.Fragment key={passo}>
              {i > 0 && <span aria-hidden="true">→</span>}
              <span className={cn(i === passoAtual ? "font-bold" : "font-normal", i > passoAtual && "text-ink")}>
                {i === passoAtual && <span className="sr-only">Agora: </span>}
                {i === 0 && fase.tipo === "enviando" ? `Enviando ${fase.pct}%` : passo}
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

  // AUD-05: o destaque só sai com o início de cada parágrafo marcado ouvindo
  // a voz real (nada de estimativa por tamanho). Sem marcação completa, o
  // áudio pode ir ao ar, mas sem destaque nem "Ouvir daqui".
  const completo = paragrafos.length <= 1 || inicios.length >= paragrafos.length
  function mapa(): MapaParagrafos | null {
    return completo ? mapaCompleto(paragrafos, duracao, inicios) : null
  }

  // Pré-visualização do destaque: o parágrafo da voz no instante da prévia.
  const [voz, setVoz] = React.useState<number | null>(null)
  React.useEffect(() => {
    if (!completo) return
    const audio = document.getElementById("previa-audio") as HTMLAudioElement | null
    if (!audio) return
    const m = mapaCompleto(paragrafos, duracao, inicios)
    const atualizar = () => {
      const t = audio.currentTime
      const i = m ? m.findIndex((tr) => t >= tr.inicio && t < tr.fim) : -1
      setVoz(i >= 0 ? i : null)
    }
    atualizar()
    audio.addEventListener("timeupdate", atualizar)
    audio.addEventListener("seeked", atualizar)
    return () => {
      audio.removeEventListener("timeupdate", atualizar)
      audio.removeEventListener("seeked", atualizar)
    }
  }, [completo, paragrafos, duracao, inicios])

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
      {completo && paragrafos.length > 1 && (
        <div data-slot="previa-destaque" className="rounded-md border border-mist-200 p-3">
          <p className="text-caption font-bold uppercase tracking-[0.1em]">Como a leitora vai ver</p>
          <p className="mt-1 text-ui" aria-live="polite">
            {voz === null ? "Toque a prévia para conferir o destaque." : `A voz está no parágrafo ${voz + 1}.`}
          </p>
          {voz !== null && (
            <p className="mt-2 line-clamp-3 border-l-2 border-ink pl-3 font-serif text-read">{paragrafos[voz]}</p>
          )}
        </div>
      )}
      {!completo && (
        <p className="text-ui">
          Para o texto acompanhar a voz, marque onde cada parágrafo começa ouvindo a prévia ({inicios.length} de{" "}
          {paragrafos.length}). Sem isso, o áudio vai ao ar sem o destaque.
        </p>
      )}
      <div className="flex flex-wrap gap-2.5">
        <Button variant="secundaria" onClick={() => onPublicar(mapa())}>
          Publicar áudio
        </Button>
        {!marcando && !completo && (
          <Button variant="secundaria" onClick={() => setMarcando(true)}>
            Marcar parágrafos
          </Button>
        )}
      </div>
    </div>
  )
}
