import { cn } from "@/lib/utils"
import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"
import styles from "@/components/ui/skeletons.module.css"
import { GRADE_LEITURA } from "@/components/leitura/cabecalho-leitura"
import leitura from "@/components/leitura/leitura.module.css"
import { CLASSE_ROTULO } from "@/components/leitura/rotulo-capitulo"

/*
 * Esqueletos de página (HEU-02): areia mist-100, sem spinner, nas proporções
 * reais de cada tela. Cada bloco usa as MESMAS classes de caixa da página
 * (grade, coluna, paddings, proporções) e cada linha de texto mede 1lh da
 * tipografia real (SkeletonLinhas), então a altura acompanha as entrelinhas
 * dos tokens --text-*--line-height sem número copiado à mão. Medido em 390 e
 * 1440 contra a página pronta (2026-11-24). Cada loading.tsx de rota usa um
 * destes.
 */

/**
 * Linhas de texto na entrelinha real: `className` recebe as classes de
 * tamanho do texto que vai chegar (ex.: "font-display text-title"); cada
 * item de `larguras` é uma linha (largura CSS; "100%" por padrão).
 */
export function SkeletonLinhas({
  larguras = ["100%"],
  className,
}: {
  larguras?: readonly string[]
  className?: string
}) {
  return (
    <div aria-hidden="true" data-slot="skeleton" className={cn(styles.linhas, "animate-pulse", className)}>
      {larguras.map((largura, i) => (
        <i key={i} style={largura === "100%" ? undefined : { width: largura }} />
      ))}
    </div>
  )
}

/** Cabeçalho da leitura (CabecalhoLeitura): rótulo, h1 e subtítulo, na coluna e na grade do texto. */
function CabecalhoLeituraEsqueleto({
  subtitulo,
  className,
  aEsquerda = false,
}: {
  subtitulo: readonly string[]
  className?: string
  /** /mundo: cabeçalho na margem esquerda do site, como o CabecalhoLeitura com `aEsquerda`. */
  aEsquerda?: boolean
}) {
  return (
    <div className={aEsquerda ? "site-container" : GRADE_LEITURA}>
      <div className={`${leitura.coluna} ${leitura.cabecalho}${aEsquerda ? " ms-0!" : ""}`}>
        <SkeletonLinhas className={CLASSE_ROTULO} larguras={["5rem"]} />
        <SkeletonLinhas className={leitura.titulo} larguras={["min(6em, 80%)"]} />
        <SkeletonLinhas className={cn(leitura.subtitulo, className)} larguras={subtitulo} />
      </div>
    </div>
  )
}

/** Painel lateral da leitura (lg+): "Sumário" e as entradas de 44px. */
function PainelEsqueleto({ itens }: { itens: number }) {
  return (
    <div className="hidden flex-col px-5 lg:flex">
      <Skeleton className="mb-3 h-5 w-24" />
      {Array.from({ length: itens }, (_, i) => (
        <Skeleton key={i} className="mb-px h-11 w-full" />
      ))}
    </div>
  )
}

/** Leitura (livro, contos, bíblia) sem capa: cabeçalho, parágrafos do corpo e painel no desktop. */
export function SkeletonLeitura({ rotulo = "Carregando o texto" }: { rotulo?: string }) {
  return (
    <SkeletonContainer aria-label={rotulo}>
      <CabecalhoLeituraEsqueleto subtitulo={["min(28ch, 90%)"]} />
      <div className={GRADE_LEITURA}>
        <div className={`${leitura.coluna} ${leitura.corpo} ${styles.paragrafos}`}>
          {Array.from({ length: 4 }, (_, i) => (
            <SkeletonLinhas key={i} larguras={["100%", "100%", "91.6667%", "60%"]} />
          ))}
        </div>
        <PainelEsqueleto itens={6} />
      </div>
    </SkeletonContainer>
  )
}

/** Home: "Korú", a frase e o caminho de leitura (Bíblia, contos, livro). */
export function SkeletonHome() {
  // R6: nas proporções da home nova (hero.tsx + comece-por-aqui.tsx): "Korú", a frase e os 3 passos.
  const passoMenor = (
    <div className="flex flex-col items-start gap-3 rounded-md border border-mist-200 p-6 md:p-8">
      <SkeletonLinhas className="w-full text-ui" larguras={["7rem"]} />
      <SkeletonLinhas className="w-full font-display text-leitura-sub" larguras={["min(8em, 100%)"]} />
      <SkeletonLinhas className="w-full max-w-[34ch] font-serif text-obra" larguras={["100%", "70%"]} />
      <Skeleton className="h-12 w-[11rem] rounded-full" />
    </div>
  )
  return (
    <SkeletonContainer aria-label="Carregando o início" className="pb-24 md:pb-40">
      <div className="site-container flex flex-col items-start pt-8 pb-12 md:pt-16 md:pb-16 [@media(max-height:600px)]:pt-4">
        <SkeletonLinhas className="font-display text-leitura-titulo [@media(max-height:600px)]:text-leitura-secao" larguras={["2.4em"]} />
        <SkeletonLinhas className="mt-2 w-full max-w-[34ch] font-serif text-obra md:mt-3" larguras={["100%"]} />
        <div className="mt-8 grid w-full gap-8 md:mt-10 lg:grid-cols-3 lg:grid-rows-[auto_auto]">
          <div className="flex flex-col overflow-hidden rounded-md border border-ink lg:col-span-2 lg:row-span-2 lg:min-h-[440px] lg:flex-row">
            <div className="flex flex-col items-start gap-3 p-6 md:px-10 md:pb-10 md:pt-8 lg:w-1/2">
              <SkeletonLinhas className="w-full text-ui" larguras={["9rem"]} />
              <SkeletonLinhas className="w-full font-display text-leitura-titulo" larguras={["min(7.5em, 100%)"]} />
              <SkeletonLinhas className="w-full max-w-[34ch] font-serif text-obra" larguras={["100%", "100%", "60%"]} />
              <div className="flex flex-wrap gap-3">
                <Skeleton className="h-12 w-[11rem] rounded-full" />
                <Skeleton className="h-12 w-[11rem] rounded-full" />
              </div>
            </div>
            <Skeleton className="aspect-[2.4] w-full rounded-none lg:aspect-auto lg:w-1/2" />
          </div>
          {passoMenor}
          {passoMenor}
        </div>
      </div>
    </SkeletonContainer>
  )
}

/**
 * Mundo: é uma leitura sem capa (LeituraShell). Cabeçalho com a abertura das
 * regras, ilustração 2,66, busca e os personagens em pílulas; sumário no desktop.
 */
export function SkeletonMundo() {
  return (
    <SkeletonContainer aria-label="Carregando o Mundo" className="pb-24">
      <CabecalhoLeituraEsqueleto
        aEsquerda
        subtitulo={["100%", "100%", "100%", "100%", "70%"]}
        className="lg:[&>i:nth-child(4)]:w-[60%] lg:[&>i:nth-child(5)]:hidden"
      />
      <div className={GRADE_LEITURA}>
        <div className={`${leitura.coluna} flex flex-col items-start gap-6`}>
          <Skeleton className="aspect-[2.66] w-full max-w-[400px] rounded-md" />
          <div className="w-full">
            <SkeletonLinhas className="mb-2 text-ui" larguras={["8rem"]} />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
          <div className="w-full">
            {/* O h2 "Personagens" fica no .corpo: 20px + 24px de margem (não o mb-3 da classe). */}
            <Skeleton className="mb-6 h-5 w-28" />
            <div className="flex flex-wrap gap-2">
              {Array.from({ length: 9 }, (_, i) => (
                <Skeleton key={i} className="h-11 w-[5.5rem] rounded-full" />
              ))}
            </div>
          </div>
        </div>
        <PainelEsqueleto itens={4} />
      </div>
    </SkeletonContainer>
  )
}

/** Ficha: capa (sangrando no mobile, 2:3 no desktop), nome, frase, botão e os detalhes. */
export function SkeletonFicha() {
  return (
    <SkeletonContainer
      aria-label="Carregando a ficha"
      className="md:mx-auto md:grid md:max-w-[var(--grid-max)] md:grid-cols-12 md:grid-rows-[auto_1fr] md:gap-x-[10px] md:px-5 md:pb-32 md:pt-12"
    >
      <div className="flex min-h-[calc(100svh-var(--header-h))] flex-col md:contents">
        <Skeleton className="max-h-[55svh] min-h-[34svh] flex-1 md:col-span-5 md:row-span-2 md:aspect-[2/3] md:max-h-[calc(100svh-var(--header-h)-42px)] md:flex-none md:self-start" />
        <div className="flex flex-col gap-4 px-[18px] pb-8 pt-6 md:col-span-6 md:col-start-7 md:px-0 md:pb-10">
          <SkeletonLinhas className="font-display text-title md:text-title-lg" larguras={["min(5em, 100%)"]} />
          <SkeletonLinhas className="max-w-[42ch] text-read md:text-read-lg" larguras={["100%", "100%", "55%"]} />
          <Skeleton className="h-12 w-full rounded-full sm:w-48" />
        </div>
      </div>
      <div className="px-[18px] pb-24 pt-2 md:col-span-6 md:col-start-7 md:px-0 md:pb-0">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="mb-1 h-[3.25rem] w-full rounded-md" />
        ))}
      </div>
    </SkeletonContainer>
  )
}

/** Entrar: ilustração 2:1, título, frase de duas linhas, dois campos e os dois botões. */
export function SkeletonEntrar() {
  // R6: mesma grade de /entrar (título e formulário à esquerda, imagem ao lado no desktop).
  return (
    <SkeletonContainer aria-label="Carregando" className="site-container pb-20 pt-8 md:pb-32 md:pt-14">
      <div className="mx-auto grid w-full max-w-[420px] items-start gap-12 md:max-w-[960px] md:grid-cols-[420px_minmax(0,1fr)] md:gap-16">
        <div className="flex flex-col">
          <SkeletonLinhas className="font-display text-leitura-titulo" larguras={["5em"]} />
          <SkeletonLinhas className="mt-3 font-serif text-obra" larguras={["100%", "45%"]} />
          <div className="mt-8 flex flex-col gap-5">
            {Array.from({ length: 2 }, (_, i) => (
              <div key={i} className="flex flex-col gap-2">
                {/* <Label>: text-ui × 1.4. */}
                <SkeletonLinhas className="text-ui leading-[1.4]" larguras={["4.5rem"]} />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
          <Skeleton className="mt-3 h-12 w-full rounded-full" />
        </div>
        <Skeleton className="aspect-[2] w-full max-w-[420px] rounded-md md:mt-2" />
      </div>
    </SkeletonContainer>
  )
}
