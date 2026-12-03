import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"
import {
  ArrowClockwiseIcon,
  ArrowCounterClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  BookOpenIcon,
  ChatCircleTextIcon,
  CheckCircleIcon,
  DotsThreeIcon,
  HeadphonesIcon,
  ListIcon,
  PaperPlaneRightIcon,
  PauseIcon,
  PlayIcon,
  PlusIcon,
  TextAaIcon,
  TextBIcon,
  TextItalicIcon,
  UserIcon,
  XIcon,
} from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Accordion, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"
import { FloatingButton, FloatingStack } from "@/components/ui/floating-button"
import { Segmented } from "@/components/ui/segmented"
import { BotaoSumario } from "@/components/leitura/botao-sumario"
import { ProvedorNavegacao } from "@/components/leitura/navegacao-leitura"
import { CLASSE_TERMO } from "@/components/lore/glossario-classe"
import { Reticencias } from "@/components/leitura/reticencias"
import { ItemMenu, MenuOpcoes } from "@/components/admin/menu-opcoes"
import { Abas } from "@/components/admin/abas"

/*
 * Galeria de TODOS os botões do site, lado a lado. Regra da autora
 * (2026-11-03): todo botão é redondo (pílula ou círculo), nunca quadrado.
 * Os componentes exportados são importados de verdade; os botões internos
 * (não exportados) são reproduzidos aqui com as mesmas classes, e cada um
 * aponta para o arquivo de origem. Se a origem mudar, atualize aqui.
 */

function Secao({ titulo, fonte, children }: { titulo: string; fonte?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3 border-b border-mist-200 pb-8">
      <header className="flex flex-col gap-0.5">
        <h2 className="font-sans text-ui font-bold">{titulo}</h2>
        {fonte && <code className="font-mono text-caption">{fonte}</code>}
      </header>
      {children}
    </section>
  )
}

function Item({ rotulo, children, escuro }: { rotulo: string; children: React.ReactNode; escuro?: boolean }) {
  return (
    <figure className="flex flex-col items-start gap-1.5">
      <div className={cn("flex min-h-12 items-center gap-2.5 rounded-md p-1", escuro && "bg-ink-soft p-3 text-paper")}>
        {children}
      </div>
      <figcaption className="font-mono text-caption">{rotulo}</figcaption>
    </figure>
  )
}

function Linha({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-end gap-x-6 gap-y-4">{children}</div>
}

/* ── Button: variante × tamanho × estado ─────────────────────────────── */

const VARIANTES = ["primaria", "secundaria", "segmentado"] as const
const ESTADOS = ["normal", "disabled", "carregando", "com ícone"] as const

function MatrizButton() {
  return (
    <div className="flex flex-col gap-6">
      {VARIANTES.map((variante) => (
        <div key={variante} className="flex flex-col gap-3">
          <h3 className="font-sans text-ui font-medium">{variante}</h3>
          {(["padrao", "compacto"] as const).map((size) => (
            <Linha key={size}>
              {ESTADOS.map((estado) => (
                <Item key={estado} rotulo={`${size} · ${estado}`}>
                  <Button
                    variant={variante}
                    size={size}
                    disabled={estado === "disabled"}
                    carregando={estado === "carregando"}
                  >
                    {estado === "com ícone" && <BookOpenIcon aria-hidden="true" />}
                    {variante === "segmentado" ? "Contos" : "Ler Temiku"}
                    {estado === "com ícone" && <ArrowRightIcon aria-hidden="true" />}
                  </Button>
                </Item>
              ))}
            </Linha>
          ))}
          <Linha>
            <Item rotulo="icone · normal">
              <Button variant={variante} size="icone" aria-label="Ouvir">
                <HeadphonesIcon aria-hidden="true" />
              </Button>
            </Item>
            <Item rotulo="icone · disabled">
              <Button variant={variante} size="icone" aria-label="Ouvir" disabled>
                <HeadphonesIcon aria-hidden="true" />
              </Button>
            </Item>
            <Item rotulo="icone · carregando">
              <Button variant={variante} size="icone" aria-label="Ouvir" carregando />
            </Item>
            {variante === "segmentado" && (
              <Item rotulo="icone · aria-pressed">
                <Button variant="segmentado" size="icone" aria-label="Negrito" aria-pressed>
                  <TextBIcon aria-hidden="true" />
                </Button>
              </Item>
            )}
          </Linha>
        </div>
      ))}
    </div>
  )
}

/* ── reproduções de botões internos ──────────────────────────────────── */

// components/home/carrossel.tsx → Seta (não exportada): a secundária em círculo do Button.
function SetaCarrossel({ direcao, desabilitada }: { direcao: 1 | -1; desabilitada?: boolean }) {
  return (
    <Button variant="secundaria" size="icone" tabIndex={-1} disabled={desabilitada} className="disabled:cursor-default">
      {direcao === 1 ? <ArrowRightIcon aria-hidden="true" className="size-5" /> : <ArrowLeftIcon aria-hidden="true" className="size-5" />}
      <span className="sr-only">{direcao === 1 ? "Próximos" : "Anteriores"}</span>
    </Button>
  )
}

// components/home/hero-carrossel.tsx → Seta (não exportada): a secundária em círculo, desabilitada por aria-disabled.
function SetaHero({ direcao, desabilitada }: { direcao: 1 | -1; desabilitada?: boolean }) {
  return (
    <Button
      variant="secundaria"
      size="icone"
      aria-disabled={desabilitada || undefined}
      aria-label={direcao === 1 ? "Próxima obra" : "Obra anterior"}
      className="aria-disabled:cursor-default aria-disabled:border-dashed aria-disabled:hover:bg-mist-100"
    >
      {direcao === 1 ? <ArrowRightIcon aria-hidden="true" className="size-5" /> : <ArrowLeftIcon aria-hidden="true" className="size-5" />}
    </Button>
  )
}

// components/home/hero-carrossel.tsx → pontos "Escolher obra"
function PontoHero({ ativo }: { ativo?: boolean }) {
  return (
    <button type="button" aria-label="Amara (1 de 4)" aria-current={ativo ? "true" : undefined} className="press group inline-flex size-11 items-center justify-center rounded-full">
      {/* 8px que viram 24px por scale-x; inativo ink a 60% (A11Y-02, >= 3:1). */}
      <span
        aria-hidden="true"
        data-ativo={ativo ? "true" : "false"}
        className={cn(
          "block size-2 rounded-full bg-ink/60 transition-[scale,background-color] duration-200 [transition-timing-function:var(--ease-out),var(--ease-suave)] group-hover:bg-ink",
          "data-[ativo=true]:scale-x-300 data-[ativo=true]:bg-ink"
        )}
      />
    </button>
  )
}

// components/nav/site-header.tsx → botão Menu (gatilho do MenuTardio; só ícone, celular e leitura)
function BotaoMenu() {
  return (
    <button
      type="button"
      className="press inline-flex size-11 items-center justify-center rounded-full border border-ink bg-mist-100 text-ui hover:bg-mist-200"
    >
      <ListIcon aria-hidden="true" className="size-5" />
      <span className="sr-only">Menu</span>
    </button>
  )
}

// components/audio/mini-player.tsx → const redondo
const redondo =
  "press inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-ink bg-mist-100 text-ink hover:bg-mist-200 aria-expanded:bg-mist-200"
// components/audio/player-sumario.tsx → const iconeRedondo
const iconeRedondo =
  "press inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-ink bg-mist-100 text-ink hover:bg-mist-200 disabled:border-dashed"

// components/audio/player-sumario.tsx → BotaoPlay (depende do audio-store; reproduzido)
function Play({ estado, grande }: { estado: "parado" | "tocando" | "carregando"; grande?: boolean }) {
  return (
    <button
      type="button"
      aria-label={estado === "parado" ? "Ouvir Amara" : "Pausar"}
      aria-busy={estado === "carregando" || undefined}
      className={cn("press inline-flex shrink-0 items-center justify-center rounded-full bg-ink text-paper", grande ? "size-12" : "size-11")}
    >
      {estado === "carregando" ? (
        // IDV-03: carregando por forma (pontos em onda), sem apagar o ícone.
        <Reticencias className="m-0 text-[20px]" />
      ) : estado === "tocando" ? (
        <PauseIcon aria-hidden="true" className="size-5" />
      ) : (
        <PlayIcon aria-hidden="true" className="ml-0.5 size-5" />
      )}
    </button>
  )
}

// components/ui/toast.tsx → toastOptions.classNames
const toastActionButton =
  "press ml-auto inline-flex h-11 shrink-0 items-center rounded-full border border-paper px-4 font-medium text-paper hover:bg-ink focus-visible:outline-paper"
const toastCancelButton =
  "press inline-flex h-11 shrink-0 items-center rounded-full px-4 text-paper underline hover:bg-ink focus-visible:outline-paper"
const toastPilula =
  "flex w-full max-w-md items-center gap-3 rounded-full bg-ink-soft px-5 py-3 font-sans text-ui text-paper shadow-sheet"

// components/ui/dialog.tsx e components/ui/sheet.tsx → botão de fechar (dentro do portal)
const fecharDialog = "press inline-flex size-11 items-center justify-center rounded-full hover:bg-mist-100"
const fecharSheetClara = "press inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-mist-100"
const fecharSheetEscura = "press inline-flex size-11 items-center justify-center rounded-full text-paper hover:bg-ink"

/* ── a galeria ───────────────────────────────────────────────────────── */

function Galeria() {
  const [periodo, setPeriodo] = React.useState("7d")
  const [obra, setObra] = React.useState("contos")
  const [ligadas, setLigadas] = React.useState(true)

  return (
    <div className="flex max-w-5xl flex-col gap-8" style={{ ["--player-h" as string]: "0px" }}>
      <p className="max-w-[60ch] text-ui">
        Todo botão do site é redondo: pílula (<code>rounded-full</code>) ou círculo. Componentes exportados vêm de
        verdade; botões internos estão reproduzidos com as classes da origem (caminho embaixo de cada seção).
      </p>

      <Secao titulo="Button · variante × tamanho × estado" fonte="components/ui/button.tsx">
        <MatrizButton />
      </Secao>

      <Secao titulo="Button · asChild (link com cara de botão)" fonte="components/ui/button.tsx">
        <Linha>
          <Item rotulo="primaria asChild">
            <Button asChild>
              <a href="#amara">Começar por Amara</a>
            </Button>
          </Item>
          <Item rotulo="secundaria asChild">
            <Button asChild variant="secundaria">
              <a href="#ficha">Ver a ficha</a>
            </Button>
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Barra do editor (Button segmentado icone)" fonte="components/admin/docs-editor/editor-de-texto.tsx → Botao">
        <Linha>
          <Item rotulo="negrito · ativo">
            <Button variant="segmentado" size="icone" aria-label="Negrito" aria-pressed>
              <TextBIcon aria-hidden="true" />
            </Button>
          </Item>
          <Item rotulo="itálico · inativo">
            <Button variant="segmentado" size="icone" aria-label="Itálico" aria-pressed={false}>
              <TextItalicIcon aria-hidden="true" />
            </Button>
          </Item>
          <Item rotulo="desativado">
            <Button variant="segmentado" size="icone" aria-label="Itálico" disabled>
              <TextItalicIcon aria-hidden="true" />
            </Button>
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Segmented" fonte="components/ui/segmented.tsx">
        <Linha>
          <Item rotulo="período">
            <Segmented
              label="Período"
              options={[
                { value: "hoje", label: "Hoje" },
                { value: "7d", label: "7 dias" },
                { value: "30d", label: "30 dias" },
              ]}
              value={periodo}
              onValueChange={setPeriodo}
            />
          </Item>
          <Item rotulo="obra (com rótulo)">
            <Segmented
              label="Obra"
              mostrarRotulo
              options={[
                { value: "livro", label: "Livro" },
                { value: "contos", label: "Contos" },
                { value: "biblia", label: "Bíblia" },
              ]}
              value={obra}
              onValueChange={setObra}
            />
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Flutuantes" fonte="components/ui/floating-button.tsx · components/leitura/botao-sumario.tsx">
        <Linha>
          <Item rotulo="FloatingButton · Ouvir">
            <FloatingButton label="Ouvir Temiku">
              <HeadphonesIcon aria-hidden="true" />
            </FloatingButton>
          </Item>
          <Item rotulo="FloatingButton · Conversar">
            <FloatingButton label="Conversar sobre este texto">
              <ChatCircleTextIcon aria-hidden="true" />
            </FloatingButton>
          </Item>
          <Item rotulo="FloatingButton · aria-expanded">
            <FloatingButton label="Ouvir Temiku" aria-expanded>
              <HeadphonesIcon aria-hidden="true" />
            </FloatingButton>
          </Item>
          <Item rotulo="BotaoSumario (cor de Amara)">
            <ProvedorNavegacao valor={{ cor: "var(--color-azulfrio)", capitulos: [] }}>
              <BotaoSumario />
            </ProvedorNavegacao>
          </Item>
          <Item rotulo="Voltar à voz (cromo-leitura.tsx)">
            <button
              type="button"
              className="press inline-flex h-12 items-center rounded-full border border-ink bg-mist-100 px-5 font-sans text-ui font-medium shadow-float hover:bg-mist-200"
            >
              Voltar à voz
            </button>
          </Item>
        </Linha>
        <Item rotulo="FloatingStack (fixa no canto deste quadro)">
          <div className="relative h-40 w-72 rounded-md border border-dashed border-ink [transform:translateZ(0)]">
            <FloatingStack>
              <FloatingButton label="Conversar sobre este texto">
                <ChatCircleTextIcon aria-hidden="true" />
              </FloatingButton>
              <ProvedorNavegacao valor={{ cor: "var(--color-petroleo)", capitulos: [] }}>
                <BotaoSumario />
              </ProvedorNavegacao>
            </FloatingStack>
          </div>
        </Item>
      </Secao>

      <Secao titulo="Carrosséis" fonte="components/home/carrossel.tsx · components/home/hero-carrossel.tsx (Seta não exportada)">
        <Linha>
          <Item rotulo="carrossel · setas">
            <SetaCarrossel direcao={-1} />
            <SetaCarrossel direcao={1} />
          </Item>
          <Item rotulo="carrossel · desabilitada">
            <SetaCarrossel direcao={-1} desabilitada />
          </Item>
          <Item rotulo="hero · setas">
            <SetaHero direcao={-1} />
            <SetaHero direcao={1} />
          </Item>
          <Item rotulo="hero · aria-disabled">
            <SetaHero direcao={-1} desabilitada />
          </Item>
          <Item rotulo="hero · pontos">
            <PontoHero ativo />
            <PontoHero />
            <PontoHero />
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Cabeçalho e rodapé" fonte="components/nav/site-header.tsx · components/nav/site-footer.tsx (reproduzidos)">
        <Linha>
          <Item rotulo="Menu (celular e leitura, só ícone)">
            <BotaoMenu />
          </Item>
          {/* NAV-01 (rodada 3): o "Buscar" saiu do cabeçalho; a busca abre por "/" ou Ctrl+K. */}
          {/* UI-02 (R6): conta e Entrar são variantes do Button (secundária), não pílulas à mão. */}
          <Item rotulo="Entrar (Button secundária compacto; some em /entrar)">
            <Button asChild variant="secundaria" size="compacto">
              <a href="#entrar">Entrar</a>
            </Button>
          </Item>
          <Item rotulo="Entrar abaixo de 640px (Button secundária icone)">
            <Button asChild variant="secundaria" size="icone">
              <a href="#entrar">
                <UserIcon aria-hidden="true" className="size-5" />
                <span className="sr-only">Entrar</span>
              </a>
            </Button>
          </Item>
          <Item rotulo="Sua conta (inicial, Button secundária icone)">
            <Button asChild variant="secundaria" size="icone" className="font-bold">
              <a href="#conta">
                <span aria-hidden="true">T</span>
                <span className="sr-only">Sua conta</span>
              </a>
            </Button>
          </Item>
          <Item rotulo="Instagram (rodapé)" escuro>
            <a href="#instagram" className="inline-flex min-h-11 items-center rounded-full border border-paper px-4 text-ui">
              Instagram
            </a>
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Fechar (dialog, sheet, busca)" fonte="components/ui/dialog.tsx · components/ui/sheet.tsx · components/busca/busca-campo.tsx">
        <Linha>
          <Item rotulo="Dialog · fechar">
            <button type="button" className={fecharDialog}>
              <XIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">Fechar</span>
            </button>
          </Item>
          <Item rotulo="Sheet clara · fechar">
            <button type="button" className={fecharSheetClara}>
              <XIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">Fechar</span>
            </button>
          </Item>
          <Item rotulo="Sheet escura · fechar" escuro>
            <button type="button" className={fecharSheetEscura}>
              <XIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">Fechar menu</span>
            </button>
          </Item>
          <Item rotulo="Busca · limpar">
            <button type="button" className="press inline-flex size-11 items-center justify-center rounded-full text-ink hover:bg-mist-100">
              <XIcon aria-hidden="true" className="size-5" />
              <span className="sr-only">Limpar busca</span>
            </button>
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Toast" fonte="components/ui/toast.tsx → toastOptions.classNames (estático)">
        <div className={toastPilula}>
          <span className="font-medium">Conto de Amara arquivado.</span>
          <button type="button" className={toastCancelButton}>
            Fechar
          </button>
          <button type="button" className={toastActionButton}>
            Desfazer
          </button>
        </div>
        <div className={toastPilula}>
          <span className="font-medium">Não deu para salvar.</span>
          <button type="button" className={toastActionButton}>
            Tentar de novo
          </button>
        </div>
      </Secao>

      <Secao titulo="Áudio" fonte="components/audio/player-sumario.tsx · mini-player.tsx · velocidade.tsx (reproduzidos)">
        <Linha>
          <Item rotulo="Play · parado">
            <Play estado="parado" />
          </Item>
          <Item rotulo="Play · tocando (grande)">
            <Play estado="tocando" grande />
          </Item>
          <Item rotulo="Play · carregando">
            <Play estado="carregando" />
          </Item>
          <Item rotulo="Saltos ±15 s">
            <button type="button" aria-label="Voltar 15 segundos" className={iconeRedondo}>
              <ArrowCounterClockwiseIcon aria-hidden="true" className="size-5" />
            </button>
            <button type="button" aria-label="Avançar 15 segundos" className={iconeRedondo}>
              <ArrowClockwiseIcon aria-hidden="true" className="size-5" />
            </button>
          </Item>
          <Item rotulo="Velocidade">
            <button
              type="button"
              className="press inline-flex h-11 min-w-14 items-center justify-center rounded-full border border-ink bg-mist-100 px-3 font-sans text-ui font-medium tabular-nums hover:bg-mist-200"
            >
              1,25×
            </button>
          </Item>
          <Item rotulo="Mini-player · fechar / mais">
            <button type="button" aria-label="Fechar o player" className={redondo}>
              <XIcon aria-hidden="true" className="size-5" />
            </button>
            <button type="button" aria-label="Mais opções do áudio" className={redondo}>
              <DotsThreeIcon aria-hidden="true" className="size-5" />
            </button>
          </Item>
          <Item rotulo="Mini-player · Tentar de novo">
            <button
              type="button"
              className="press inline-flex h-11 shrink-0 items-center rounded-full border border-ink bg-mist-100 px-4 text-ui font-medium hover:bg-mist-200"
            >
              Tentar de novo
            </button>
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Conversa e glossário" fonte="components/chat/chat-leitura.tsx · chat-tardio.tsx · lore/glossario-classe.ts">
        <Linha>
          <Item rotulo="Enviar pergunta">
            <button
              type="button"
              aria-label="Enviar pergunta"
              className="press inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-ink bg-mist-100 text-ink hover:bg-mist-200 disabled:cursor-default disabled:border-dashed disabled:bg-paper disabled:hover:bg-paper"
            >
              <PaperPlaneRightIcon aria-hidden="true" className="size-5" />
            </button>
          </Item>
          <Item rotulo="Enviar · desabilitado">
            <button
              type="button"
              disabled
              aria-label="Enviar pergunta"
              className="press inline-flex size-12 shrink-0 items-center justify-center rounded-full border border-ink bg-mist-100 text-ink hover:bg-mist-200 disabled:cursor-default disabled:border-dashed disabled:bg-paper disabled:hover:bg-paper"
            >
              <PaperPlaneRightIcon aria-hidden="true" className="size-5" />
            </button>
          </Item>
          <Item rotulo="Conversar (texto sublinhado)">
            <button
              type="button"
              className="press inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-left font-sans text-ui underline underline-offset-4 hover:bg-mist-200"
            >
              <ChatCircleTextIcon aria-hidden="true" className="size-5 shrink-0" />
              Conversar sobre este texto
            </button>
          </Item>
          <Item rotulo="Termo do glossário (CLASSE_TERMO)">
            <p className="font-serif text-obra">
              A luz desce do{" "}
              <button type="button" className={CLASSE_TERMO}>
                Akwu
              </button>
              .
            </p>
          </Item>
        </Linha>
      </Secao>

      <Secao titulo="Aa da leitura e Opções do admin" fonte="components/leitura/painel-leitura.tsx (Aa) · components/admin/menu-opcoes.tsx">
        <Linha>
          <Item rotulo="Aa da leitura · segmentado icone">
            <Button variant="segmentado" size="icone" aria-label="Tamanho da letra e outras ações">
              <TextAaIcon aria-hidden="true" className="size-5" />
            </Button>
          </Item>
          <Item rotulo="Aa da leitura · aberto">
            <Button variant="segmentado" size="icone" aria-expanded aria-label="Tamanho da letra e outras ações (aberto)">
              <TextAaIcon aria-hidden="true" className="size-5" />
            </Button>
          </Item>
          <Item rotulo="Opções do admin (MenuOpcoes)">
            <MenuOpcoes rotulo="Opções: Amara, o azul que ficou">
              <ItemMenu>Publicar agora</ItemMenu>
              <ItemMenu>Agendar</ItemMenu>
            </MenuOpcoes>
          </Item>
        </Linha>
      </Secao>

      <Secao
        titulo="Admin"
        fonte="components/admin/configuracoes.tsx (interruptor) · documento.tsx e docs-editor/editor-de-texto.tsx (Salvo, ADM-05)"
      >
        <Linha>
          {/* EDT-01 (rodada 4, F4): "+" da linha vazia (só desktop). Reproduz classeBotao + borda do MenuMais. */}
          <Item rotulo="+ da linha vazia · fechado">
            <button
              type="button"
              aria-expanded={false}
              aria-label="Inserir na linha"
              className="press group inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-mist-200 bg-paper text-ink-soft transition-[background-color,color] duration-150 ease-suave hover:bg-mist-100 hover:text-ink aria-expanded:border-ink aria-expanded:text-ink md:size-10"
            >
              <PlusIcon size={18} aria-hidden className="transition-[rotate] duration-200 ease-out group-aria-expanded:rotate-45" />
            </button>
          </Item>
          <Item rotulo="+ da linha vazia · aberto (vira ×)">
            <button
              type="button"
              aria-expanded
              aria-label="Fechar opções da linha"
              className="press group inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-mist-200 bg-paper text-ink-soft transition-[background-color,color] duration-150 ease-suave hover:bg-mist-100 hover:text-ink aria-expanded:border-ink aria-expanded:text-ink md:size-10"
            >
              <PlusIcon size={18} aria-hidden className="transition-[rotate] duration-200 ease-out group-aria-expanded:rotate-45" />
            </button>
          </Item>
          {/* ADM-05 (rodada 3): "Salvo" é botão de texto em pílula e abre o histórico de versões. */}
          <Item rotulo="Salvo · abre o histórico (cabeçalho do texto)">
            <button
              type="button"
              title="Ver histórico de versões"
              aria-label="Salvo. Ver histórico de versões"
              className="press inline-flex min-h-11 items-center rounded-full px-1 text-caption underline underline-offset-4"
            >
              Salvo
            </button>
          </Item>
          <Item rotulo="Salvo · abre o histórico (canto do editor)">
            <button
              type="button"
              title="Ver histórico de versões"
              className="press inline-flex min-h-11 items-center gap-1 rounded-full px-2 text-caption hover:bg-mist-100 md:min-h-8"
            >
              <CheckCircleIcon size={14} aria-hidden /> Salvo
            </button>
          </Item>
          <Item rotulo={`switch · ${ligadas ? "ligado" : "pausado"}`}>
            <button
              type="button"
              role="switch"
              aria-checked={ligadas}
              aria-label="Leitoras podem perguntar ao mundo"
              onClick={() => setLigadas((v) => !v)}
              className="relative inline-flex h-11 w-16 shrink-0 items-center rounded-full outline-offset-2"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-2.5 h-6 rounded-full border border-ink transition-colors duration-150 ${ligadas ? "bg-pinho" : "bg-paper"}`}
              />
              <span
                aria-hidden="true"
                className={`absolute top-3.5 size-4 rounded-full border border-ink bg-paper transition-transform duration-150 ${ligadas ? "translate-x-10" : "translate-x-2"}`}
              />
            </button>
          </Item>
        </Linha>
      </Secao>
      <Secao titulo="Abas do Arquivo (links em pílula)" fonte="components/admin/abas.tsx">
        <div className="flex w-full max-w-[390px] flex-col gap-4">
          <Item rotulo="encaixar · celular (dividem a largura, rótulo curto)">
            <div className="w-full">
              <Abas
                rotulo="Páginas do site (galeria)"
                encaixar
                atual="#home"
                itens={[
                  { href: "#home", titulo: "Home" },
                  { href: "#livro", titulo: "Livro" },
                  { href: "#contos", titulo: "Contos" },
                  { href: "#mundo", titulo: "Mundo" },
                  { href: "#outras", titulo: "Outras telas", curto: "Outras" },
                ]}
              />
            </div>
          </Item>
        </div>
      </Secao>
    </div>
  )
}

/*
 * Estados pressionado e foco, forçados para ver sem tocar. No site eles vêm
 * de :active (.press: scale(var(--press-scale)) em 150ms ease-out; sob
 * reduced-motion não encolhe) e de :focus-visible (contorno de 2px com folga
 * de 2px; papel sobre superfície escura).
 */
const PRESSIONADO: React.CSSProperties = { scale: "var(--press-scale)" }
const FOCO = "outline-2 outline-offset-2 outline-ink"

/* Hover forçado: as mesmas trocas de :hover (só com mouse), aplicadas fixas. */
const SUBIDA: React.CSSProperties = { translate: "0 var(--hover-lift)" }

function EstadosPressionadoFoco() {
  return (
    <div className="flex flex-col gap-10">
      <Secao titulo="Hover (só com mouse)" fonte="components/ui/button.tsx · app/globals.css (.press)">
        <Linha>
          <Item rotulo="primária · hover (sobe 3px)">
            <Button style={SUBIDA}>Começar a ler</Button>
          </Item>
          <Item rotulo="secundária · hover">
            <Button variant="secundaria" className="bg-mist-200">
              Ver a ficha
            </Button>
          </Item>
          <Item rotulo="segmentado · hover">
            <Button variant="segmentado" size="compacto" className="bg-mist-200">
              Livro
            </Button>
          </Item>
          <Item rotulo="flutuante · hover">
            <FloatingButton label="Sumário" className="bg-mist-200">
              <ListIcon aria-hidden="true" />
            </FloatingButton>
          </Item>
          <Item rotulo="círculo feito à mão · hover">
            <button type="button" aria-label="Opções" className="press inline-flex size-11 items-center justify-center rounded-full bg-mist-100">
              <DotsThreeIcon aria-hidden="true" className="size-5" />
            </button>
          </Item>
        </Linha>
      </Secao>
      <Secao titulo="Desabilitado" fonte="components/ui/button.tsx (disabled: borda tracejada, não sobe)">
        <Linha>
          <Item rotulo="primária · desabilitada">
            <Button disabled>Começar a ler</Button>
          </Item>
          <Item rotulo="secundária · desabilitada">
            <Button variant="secundaria" disabled>
              Ver a ficha
            </Button>
          </Item>
          <Item rotulo="segmentado · desabilitado">
            <Button variant="segmentado" size="compacto" disabled>
              Contos
            </Button>
          </Item>
          <Item rotulo="flutuante · desabilitado">
            <FloatingButton label="Ouvir" disabled>
              <HeadphonesIcon aria-hidden="true" />
            </FloatingButton>
          </Item>
        </Linha>
      </Secao>
      <Secao titulo="Pressionado (:active)" fonte="app/globals.css (.press) · components/ui/button.tsx">
        <Linha>
          <Item rotulo="primária · pressionada">
            <Button style={PRESSIONADO}>Começar a ler</Button>
          </Item>
          <Item rotulo="secundária · pressionada">
            <Button variant="secundaria" className="bg-mist-200" style={PRESSIONADO}>
              Ver a ficha
            </Button>
          </Item>
          <Item rotulo="segmentado · pressionado">
            <Button variant="segmentado" size="compacto" aria-pressed style={PRESSIONADO}>
              Contos
            </Button>
          </Item>
          <Item rotulo="flutuante · pressionado">
            <FloatingButton label="Sumário" className="bg-mist-200" style={PRESSIONADO}>
              <ListIcon aria-hidden="true" />
            </FloatingButton>
          </Item>
          <Item rotulo="gatilho do acordeão · pressionado (.press-grande, 0.98)">
            <Accordion className="w-72">
              <AccordionItem value="press">
                <AccordionTrigger style={{ scale: "var(--press-scale-grande)" }}>De onde vem a luz do Akwu?</AccordionTrigger>
              </AccordionItem>
            </Accordion>
          </Item>
          <Item rotulo="fechar (círculo) · pressionado">
            <button
              type="button"
              aria-label="Fechar"
              className="press inline-flex size-11 items-center justify-center rounded-full bg-mist-100"
              style={PRESSIONADO}
            >
              <XIcon aria-hidden="true" className="size-5" />
            </button>
          </Item>
        </Linha>
      </Secao>
      <Secao titulo="Foco (teclado, :focus-visible)" fonte="app/globals.css (@layer base)">
        <Linha>
          <Item rotulo="primária · foco">
            <Button className={FOCO}>Começar a ler</Button>
          </Item>
          <Item rotulo="secundária · foco">
            <Button variant="secundaria" className={FOCO}>
              Ver a ficha
            </Button>
          </Item>
          <Item rotulo="segmentado · foco">
            <Button variant="segmentado" size="compacto" className={FOCO}>
              Livro
            </Button>
          </Item>
          <Item rotulo="flutuante · foco">
            <FloatingButton label="Ouvir" className={FOCO}>
              <HeadphonesIcon aria-hidden="true" />
            </FloatingButton>
          </Item>
          <Item rotulo="gatilho do acordeão · foco (linha inteira, raio 12)">
            <Accordion className="w-72">
              <AccordionItem value="foco">
                <AccordionTrigger className={FOCO}>De onde vem a luz do Akwu?</AccordionTrigger>
              </AccordionItem>
            </Accordion>
          </Item>
          <Item rotulo="sobre escuro · foco" escuro>
            <button
              type="button"
              className="press inline-flex h-11 items-center rounded-full border border-paper px-4 font-sans text-ui text-paper outline-2 outline-offset-2 outline-paper"
            >
              Desfazer
            </button>
          </Item>
        </Linha>
      </Secao>
    </div>
  )
}

const meta = {
  title: "UI/Botões (todos)",
  render: () => <Galeria />,
  parameters: { layout: "padded" },
} satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Todos: Story = {}
export const Estados: Story = { name: "Hover, pressionado, foco e desabilitado", render: () => <EstadosPressionadoFoco /> }
