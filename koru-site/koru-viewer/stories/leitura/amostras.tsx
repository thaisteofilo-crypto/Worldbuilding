/*
 * Dados e moldura de amostra para as stories de Leitura (não é story).
 * Obras vêm do catálogo real (lib/navigation); o texto é prosa de Korú
 * escrita para o Storybook.
 */

import * as React from "react"

import type { FaixaAudio, Obra } from "@/lib/contracts"
import { CATALOGO, MUNDO } from "@/lib/navigation"
import { corDaObra } from "@/lib/characters"
import { romano, slugify } from "@/components/koru/content-utils"
import { observarParagrafos } from "@/lib/reading/observador-paragrafos"
import type { OfertaAudio } from "@/components/audio/audio-store"
import type { ItemSumario } from "@/components/leitura/leitura-shell"
import { ProvedorNavegacao, type NavegacaoLeitura } from "@/components/leitura/navegacao-leitura"
import { RotuloCapitulo } from "@/components/leitura/rotulo-capitulo"
import styles from "@/components/leitura/leitura.module.css"

const achar = (lista: readonly Obra[], slug: string) => lista.find((o) => o.slug === slug)!

export const OBRAS = {
  capitulo: achar(CATALOGO.livro, "livro/02"),
  epilogo: achar(CATALOGO.livro, "livro/epilogo"),
  amara: achar(CATALOGO.contos, "contos/amara"),
  beku: achar(CATALOGO.contos, "contos/beku"),
  biblia: achar(CATALOGO.biblia, "biblia/parte-01"),
  mundo: MUNDO,
} as const

export type ChaveObra = keyof typeof OBRAS

export const SECOES = [
  "I. A escuta",
  "II. O teto lilás",
  "III. O que o Bomi Veh guarda",
  "IV. Azul-frio",
] as const

export const ITENS: readonly ItemSumario[] = SECOES.map((t) => ({ id: slugify(t), titulo: t }))

const PARAGRAFOS = [
  "A luz desceu do teto do Akwu devagar, como sempre desce quando ninguém pede. Os Ariku tomaram o dourado e o espalharam de lado, rente ao chão, e o campo inteiro ficou da cor de uma coisa que ainda não aconteceu.",
  "Temiku encostou a testa na pedra. Fria. A pedra lembrava de outra estação, e a lembrança subiu devagar pelos chifres até ficar presa atrás dos olhos.",
  "O Bomi Veh pulsava lilás sob os cascos. Vivo. Processando. Cada passo deixava um eco horizontal que se apagava antes do próximo.",
  "(Ninguém tinha ensinado a ela que memória pesa. Ela soube pelo corpo, que endurecia um pouco a cada noite de luz baixa.)",
  "Mais adiante, onde o lilás escurecia até virar sólido, os Onkweri dormiam de pé. Não eram pedra. Eram o que sobra quando lembrar fica denso demais para mover.",
  "Ela aproximou o focinho do chão e sentiu a frequência: azul-fria, fina, a mesma que corria nas veias dela desde o começo. Não era saudade. Era física.",
]

/** Navegação do sumário, como a LeituraShell monta no servidor. */
export function navegacaoDe(obra: Obra): NavegacaoLeitura {
  const livro = obra.tipo === "capitulo" || obra.tipo === "epilogo"
  return {
    cor: corDaObra(obra),
    capitulos: livro
      ? CATALOGO.livro.map((cap) => ({
          slug: cap.slug,
          href: cap.href,
          texto: cap.tipo === "epilogo" ? cap.titulo : `${romano(cap.ordem + 1)} · ${cap.titulo}`,
        }))
      : [],
  }
}

export function ComNavegacao({ obra, children }: { obra: Obra; children: React.ReactNode }) {
  return <ProvedorNavegacao valor={navegacaoDe(obra)}>{children}</ProvedorNavegacao>
}

/** Corpo de texto com h2 e parágrafos p-N, ligado ao observador (sumário e linha de progresso reagem à rolagem). */
export function TextoAmostra({ slug = "contos/amara", secoes = SECOES.length }: { slug?: string; secoes?: number }) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => (ref.current ? observarParagrafos(ref.current, slug) : undefined), [slug])
  return (
    <div ref={ref} data-slot="leitura-corpo" data-prosa="" className={`${styles.coluna} ${styles.corpo}`}>
      {SECOES.slice(0, secoes).map((s, i) => (
        <React.Fragment key={s}>
          <RotuloCapitulo>{s}</RotuloCapitulo>
          {PARAGRAFOS.map((p, j) => {
            const n = i * PARAGRAFOS.length + j + 1
            return (
              <p key={n} id={`p-${n}`}>
                {p}
              </p>
            )
          })}
        </React.Fragment>
      ))}
    </div>
  )
}

const FAIXA: FaixaAudio = {
  id: "faixa-amostra",
  slug: "contos/amara",
  url: "/audio/amostra.m4a",
  mime: "audio/mp4",
  duracao: 742,
  versao: 1,
  publicada: true,
  mapa: null,
}

/** Oferta de áudio de amostra (a URL não existe no Storybook: tocar cai no estado de erro). */
export function ofertaDe(obra: Obra): OfertaAudio {
  return {
    faixa: { ...FAIXA, id: `faixa-${obra.slug}`, slug: obra.slug },
    obra: { slug: obra.slug, titulo: obra.titulo, href: obra.href },
    proxima: null,
    anterior: null,
  }
}
