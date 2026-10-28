'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { PlayIcon as Play } from '@phosphor-icons/react/dist/csr/Play'
import { StopIcon as Stop } from '@phosphor-icons/react/dist/csr/Stop'
import { UploadSimpleIcon as UploadSimple } from '@phosphor-icons/react/dist/csr/UploadSimple'

type Etapa = 'parado' | 'enviando' | 'guardando' | 'pronto' | 'erro'

const ROTULO: Record<Etapa, string> = {
  parado: '',
  enviando: 'Enviando o áudio…',
  guardando: 'Pondo no texto…',
  pronto: 'Pronto para ouvir.',
  erro: '',
}

/** Uma linha da lista de Áudios: ouvir, pôr ou trocar o áudio de um texto. */
export function PorAudio({ caminho, titulo, audio }: { caminho: string; titulo: string; audio: string | null }) {
  const router = useRouter()
  const input = useRef<HTMLInputElement>(null)
  const player = useRef<HTMLAudioElement | null>(null)
  const [tocando, setTocando] = useState(false)
  const [etapa, setEtapa] = useState<Etapa>('parado')
  const [erro, setErro] = useState('')

  function ouvir() {
    if (!audio) return
    if (tocando) { player.current?.pause(); setTocando(false); return }
    player.current ??= new Audio(audio)
    player.current.onended = () => setTocando(false)
    void player.current.play().then(() => setTocando(true)).catch(() => setErro('Não deu para tocar este áudio.'))
  }

  async function enviar(arquivo: File) {
    setErro('')
    if (!arquivo.type.startsWith('audio/')) { setEtapa('erro'); setErro('Esse arquivo não é um áudio. Use MP3, M4A ou WAV.'); return }
    if (arquivo.size > 200 * 1024 * 1024) { setEtapa('erro'); setErro('O áudio passa de 200 MB. Tente exportar em MP3.'); return }
    try {
      setEtapa('enviando')
      const form = new FormData()
      form.append('file', arquivo)
      const up = await fetch('/api/editor/upload', { method: 'POST', body: form })
      const dados = await up.json().catch(() => ({}))
      if (!up.ok || !dados.url) throw new Error('envio')
      setEtapa('guardando')
      const atual = await fetch(`/api/editor?path=${encodeURIComponent(caminho)}`, { cache: 'no-store' })
      const { content = '' } = await atual.json().catch(() => ({}))
      const linha = `<audio src="${dados.url}" controls></audio>`
      let novo: string
      if (/<audio[^>]*><\/audio>/.test(content)) novo = content.replace(/<audio[^>]*><\/audio>/, linha)
      else {
        const m = content.match(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n/)
        const eol = content.includes('\r\n') ? '\r\n' : '\n'
        novo = m ? m[0] + eol + linha + eol + content.slice(m[0].length) : linha + eol + eol + content
      }
      const put = await fetch('/api/editor', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: caminho, content: novo }),
      })
      if (!put.ok) throw new Error('texto')
      setEtapa('pronto')
      player.current = null
      router.refresh()
    } catch (e) {
      setEtapa('erro')
      setErro(e instanceof Error && e.message === 'texto'
        ? 'O áudio subiu, mas não deu para pôr no texto. Tente de novo.'
        : 'Não deu para enviar o áudio. Confira a internet e tente de novo; nada foi perdido.')
    }
  }

  const ocupado = etapa === 'enviando' || etapa === 'guardando'

  return (
    <li className="flex flex-wrap items-center gap-3 px-2 py-2">
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] text-foreground">{titulo}</span>
        <span className="block text-xs text-muted-foreground" role="status" aria-live="polite">
          {erro || ROTULO[etapa] || (audio ? 'Tem áudio' : 'Sem áudio')}
        </span>
      </span>
      {audio && (
        <button type="button" onClick={ouvir} aria-label={tocando ? `Parar ${titulo}` : `Ouvir ${titulo}`} className="inline-flex h-11 w-11 items-center justify-center rounded-md border border-border text-foreground hover:bg-muted">
          {tocando ? <Stop size={18} /> : <Play size={18} />}
        </button>
      )}
      <button
        type="button"
        disabled={ocupado}
        onClick={() => input.current?.click()}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-border px-3 text-sm text-foreground hover:bg-muted disabled:opacity-50"
      >
        <UploadSimple size={16} aria-hidden /> {audio ? 'Trocar áudio' : 'Pôr áudio'}
      </button>
      <input ref={input} type="file" accept="audio/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void enviar(f); e.target.value = '' }} />
    </li>
  )
}
