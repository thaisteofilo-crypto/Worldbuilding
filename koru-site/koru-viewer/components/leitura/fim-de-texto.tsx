/*
 * Fim do texto ÚNICO (R6, TIP-05, FLX-01, FLX-02): livro, contos, bíblia e
 * Mundo. Ordem de importância (HIE-01): a frase (lede), o próximo passo
 * (pílula preta, a única ação primária), o convite do Substack (apoio, só
 * com link configurado) e "Voltar".
 *
 * O próximo passo segue a ordem de lançamento da autora, Bíblia → contos →
 * livro (proximoPasso, em proximo-passo.ts): obra que não está no ar nunca
 * vira link; no lugar entra "em breve", com o que vem, sem data inventada.
 * Gerado pelo layout: o conteúdo dos textos (inclusive o epílogo) não é tocado.
 */

import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { ProximoLink } from "@/components/leitura/proximo-link"
import { GRADE_LEITURA } from "@/components/leitura/cabecalho-leitura"
import { proximoPasso } from "@/components/leitura/proximo-passo"
import { ConviteSubstack, linkSubstack } from "@/components/ui/convite-substack"
import styles from "@/components/leitura/leitura.module.css"

export { proximoPasso, type PassoSeguinte } from "@/components/leitura/proximo-passo"

interface FimDeTextoProps {
  obra: Obra
  /** Slugs do catálogo no ar; obras fora dele são puladas. Sem o conjunto, tudo conta como no ar. */
  publicados?: ReadonlySet<string>
  /** Frase curta antes do botão (padrão: a do próximo passo). */
  frase?: string
  /** Destino do link secundário (padrão: início). */
  voltar?: { href: string; rotulo: string }
  /** Endereço do Substack vindo do admin (vence NEXT_PUBLIC_KORU_SUBSTACK_URL). */
  substack?: string | null
}

/** O que a pessoa recebe ao assinar, dito para o momento do texto (FLX-02). */
const TEXTO_SUBSTACK: Record<Obra["tipo"], string> = {
  mundo: "As próximas partes da Bíblia, os contos e o livro chegam no seu e-mail assim que saem.",
  biblia: "As próximas partes da Bíblia, os contos e o livro chegam no seu e-mail assim que saem.",
  conto: "Os próximos contos e os capítulos do livro chegam no seu e-mail assim que saem.",
  capitulo: "Cada capítulo novo chega no seu e-mail no dia em que sai.",
  epilogo: "Os próximos textos de Korú chegam no seu e-mail assim que saem.",
}

export function FimDeTexto({
  obra,
  publicados,
  frase,
  voltar = { href: "/", rotulo: "Voltar ao início" },
  substack,
}: FimDeTextoProps) {
  const passo = proximoPasso(obra, publicados)
  const href = linkSubstack(substack)
  const texto = frase ?? passo.frase
  const lado = obra.tipo === "biblia"
  const proximo =
    passo.tipo === "obra" ? <ProximoLink origem={obra.slug} href={passo.obra.href} titulo={passo.obra.titulo} /> : null
  const linkVoltar = (
    <Link
      href={voltar.href}
      className={
        lado
          ? "inline-flex min-h-12 w-full items-center justify-center rounded-full border border-ink px-6 py-3 centro-otico text-center font-sans text-ui font-medium text-ink press hover:translate-y-(--hover-lift) sm:w-auto"
          : "inline-flex min-h-11 items-center px-2 font-sans text-ui underline underline-offset-4"
      }
    >
      {voltar.rotulo}
    </Link>
  )
  return (
    <section
      aria-labelledby={texto ? "fim-frase" : undefined}
      aria-label={texto ? undefined : "Fim do texto"}
      data-slot="fim-de-texto"
      className={styles.fim}
    >
      {/* O fio e o bloco seguem a coluna do texto (mesma grade, mesmo eixo). */}
      <div className={GRADE_LEITURA}>
        <div className={styles.coluna}>
          <div aria-hidden="true" className="mb-12 h-1.5 w-14 rounded-full bg-ink lg:w-[90px]" />
        </div>
      </div>
      <div className="py-12 lg:py-16">
        <div className={GRADE_LEITURA}>
          <div className={`${styles.coluna} ${styles.fimBloco}`}>
            {texto && (
              <p id="fim-frase" data-slot="fim-frase" className={styles.fimFrase}>
                {texto}
              </p>
            )}
            {passo.tipo === "em-breve" && <p className="max-w-[48ch] font-sans text-ui">{passo.aviso}</p>}
            {lado ? (
              // Partes da Bíblia: "Ver todas as partes" à esquerda, "Próximo" à direita.
              <div className="flex w-full flex-wrap items-center justify-between gap-4">
                {linkVoltar}
                {proximo}
              </div>
            ) : (
              proximo
            )}
            <ConviteSubstack
              href={href}
              forma="linha"
              texto={TEXTO_SUBSTACK[obra.tipo]}
              acao="Acompanhar no Substack"
            />
            {!lado && linkVoltar}
          </div>
        </div>
      </div>
    </section>
  )
}
