import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import * as React from "react"

import { cn } from "@/lib/utils"
import { CATALOGO } from "@/lib/navigation"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Skeleton, SkeletonContainer } from "@/components/ui/skeleton"
import { Toaster, toast } from "@/components/ui/toast"
import { ItemMenu, MenuOpcoes } from "@/components/admin/menu-opcoes"
import { Carrossel } from "@/components/home/carrossel"

/*
 * Sistema de movimento (MOV-01..03, koru-site/ux/09-movimento.md).
 * Tokens em app/globals.css: curvas no @theme (geram ease-out, ease-in-out,
 * ease-drawer e ease-suave no Tailwind) e escalas/durações no :root.
 * Leve e fluido, nunca duro: ease-out na entrada, saída mais curta, só
 * transform, opacidade e cor. Sob reduced-motion fica só opacidade e cor.
 */

const CURVAS = [
  { token: "--ease-out", valor: "cubic-bezier(0.23, 1, 0.32, 1)", uso: "entrada, saída, press", classe: "ease-out" },
  { token: "--ease-in-out", valor: "cubic-bezier(0.77, 0, 0.175, 1)", uso: "movimento na tela, altura do acordeão", classe: "ease-in-out" },
  { token: "--ease-drawer", valor: "cubic-bezier(0.32, 0.72, 0, 1)", uso: "sheet, cromo da leitura", classe: "ease-drawer" },
  { token: "--ease-suave", valor: "ease", uso: "só hover e cor; padrão de todo transition-* sem ease-*", classe: "ease-suave" },
  { token: "--ease-pulso", valor: "cubic-bezier(0.45, 0, 0.55, 1)", uso: "só pulso contínuo (animate-pulso: pensando, carregando)", classe: "ease-pulso" },
] as const

const DURACOES = [
  { token: "--duration-fast", ms: 150, uso: "press, hover, cor, saída do diálogo" },
  { token: "--duration-base", ms: 200, uso: "popover, toast, acordeão, troca de rota, saída do sheet" },
  { token: "--duration-slow", ms: 300, uso: "entrada do sheet, volta do cabeçalho" },
] as const

const ESCALAS = [
  { token: "--press-scale", valor: "0.97", uso: ":active de botão" },
  { token: "--press-scale-grande", valor: "0.98", uso: ":active de card e linha inteira" },
  { token: "--enter-scale", valor: "0.96", uso: "diálogo e popover nascem daqui (nunca de 0)" },
  { token: "--hover-lift", valor: "-3px", uso: "subida do primário no hover (só mouse)" },
  { token: "--stagger", valor: "40ms", uso: "escalonamento de grade, só na 1ª aparição" },
] as const

function Titulo({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 font-display text-obra font-extrabold">{children}</h2>
}

/** Cada trilho corre a mesma distância na curva do token; toque para repetir. */
function Curvas() {
  const [ida, setIda] = React.useState(false)
  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <Titulo>Curvas</Titulo>
      <Button variant="secundaria" size="compacto" className="self-start" onClick={() => setIda((v) => !v)}>
        {ida ? "Voltar" : "Mover"}
      </Button>
      {CURVAS.map((c) => (
        <div key={c.token} className="flex flex-col gap-2">
          <p className="font-sans text-caption">
            <code className="font-mono">{c.token}</code> · {c.valor} · {c.uso} · utilidade <code>{c.classe}</code>
          </p>
          <div className="relative h-11 rounded-full border border-mist-200 bg-mist-50">
            <span
              aria-hidden="true"
              className={cn(
                "absolute left-1 top-1 size-9 rounded-full bg-ink transition-[translate] duration-300",
                c.classe,
                ida && "translate-x-[min(36rem,calc(100vw-7rem))]"
              )}
            />
          </div>
        </div>
      ))}
      <p className="font-sans text-caption">
        Não existe <code>ease-in</code> (começa devagar e parece travado) nem <code>linear</code> em interface.
      </p>
    </section>
  )
}

function Duracoes() {
  const [on, setOn] = React.useState(false)
  return (
    <section className="flex max-w-3xl flex-col gap-6">
      <Titulo>Durações (só 150, 200 e 300ms)</Titulo>
      <Button variant="secundaria" size="compacto" className="self-start" onClick={() => setOn((v) => !v)}>
        {on ? "Apagar" : "Acender"}
      </Button>
      {DURACOES.map((d) => (
        <div key={d.token} className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className={cn("size-11 shrink-0 rounded-full border border-ink transition-[background-color] ease-out", on ? "bg-ink" : "bg-mist-100")}
            style={{ transitionDuration: `var(${d.token})` }}
          />
          <p className="font-sans text-caption">
            <code className="font-mono">{d.token}</code> · {d.ms}ms · {d.uso}
          </p>
        </div>
      ))}
      <p className="font-sans text-caption">A saída é sempre mais curta que a entrada: o sistema responde rápido, a leitora decide devagar.</p>
    </section>
  )
}

function Escalas() {
  return (
    <section className="flex max-w-3xl flex-col gap-4">
      <Titulo>Escalas e deslocamentos</Titulo>
      <ul className="flex flex-col">
        {ESCALAS.map((e) => (
          <li key={e.token} className="flex flex-wrap gap-x-3 border-b border-mist-200 py-3 font-sans text-caption">
            <code className="font-mono">{e.token}</code>
            <span>{e.valor}</span>
            <span>{e.uso}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

const RECEITAS = [
  ["Botão (press)", ".press ou buttonVariants", "scale 0.97 no pointer-down, 150ms ease-out; cor 150ms ease"],
  ["Primário (hover)", "buttonVariants primaria", "sobe 3px (--hover-lift), 150ms ease-out; só com mouse"],
  ["Sheet", "data-koru-sheet", "entra 300ms ease-drawer, sai 200ms ease-out pelo mesmo lado; interrompível"],
  ["Diálogo", "data-koru-dialog", "scale 0.96 → 1 + opacidade, 200ms; sai 150ms; interrompível"],
  ["Véu", "data-koru-overlay", "opacidade 300/200ms (sheet) e 200/150ms (diálogo)"],
  ["Acordeão", "accordion-content", "transição de altura até auto + opacidade, abre 200ms ease-in-out, fecha 150ms; interrompível"],
  ["Menu e popover", "data-koru-menu", "scale 0.96 → 1 + opacidade a partir do gatilho, 200ms; sai 150ms; interrompível"],
  ["Toast", "Sonner", "sobe da base 300ms ease-out, sai 200ms; só opacidade e transformação; botões 150ms"],
  ["Esqueleto → conteúdo", ".chega / .page-fade", "opacidade 0.01 → 1 em 200ms ease-out, sem salto"],
  ["Segmentado", "buttonVariants segmentado", "fundo e fio em 150ms; o peso não muda (a largura não pula)"],
  ["Painel “Mais” da leitura", "leitura.module.css .mais", "altura + opacidade + 4px, abre 200ms e fecha 150ms ease-out; fechado fica inert; reverte de onde está"],
  ["Campo (input, textarea)", "Input, Textarea", "fio, sombra de foco e fundo em 150ms ease (erro e desabilitado sem salto)"],
  ["Pontos do carrossel", "HeroCarrossel", "escala em ease-out, cor em ease"],
  ["Cabeçalho na leitura", "SiteHeader compacto", "some ao rolar e volta só por translate, 200ms ease-drawer (sem opacidade)"],
  ["Chat sobre a pilha", "chat-global.module.css .pilha", "sobe 10px acima de Sumário/Ouvir e desce ao canto quando a pilha sai: bottom 200ms ease-drawer; reduced-motion fixo"],
  ["“+” da linha vazia", "EditorDeTexto", "pílula nasce de scale 0.95 + translate −4px em 200ms ease-out (sem opacidade); o + gira 45° para ×"],
] as const

function Receitas() {
  return (
    <section className="flex max-w-4xl flex-col gap-4">
      <Titulo>Receitas</Titulo>
      <div className="overflow-x-auto rounded-md border border-ink">
        <table className="w-full min-w-[560px] border-collapse font-sans text-caption">
          <thead>
            <tr className="border-b-2 border-ink text-left">
              <th className="p-3">Peça</th>
              <th className="p-3">Onde</th>
              <th className="p-3">Movimento</th>
            </tr>
          </thead>
          <tbody>
            {RECEITAS.map(([peca, onde, mov]) => (
              <tr key={peca} className="border-b border-mist-200 last:border-b-0">
                <td className="p-3 font-bold">{peca}</td>
                <td className="p-3">
                  <code className="font-mono">{onde}</code>
                </td>
                <td className="p-3">{mov}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/** Toque nos botões: o retorno vem no pointer-down, não no clique. */
function Press() {
  return (
    <section className="flex max-w-3xl flex-col gap-4">
      <Titulo>Retorno ao toque</Titulo>
      <div className="flex flex-wrap items-center gap-3">
        <Button>Primário</Button>
        <Button variant="secundaria">Secundário</Button>
        <button type="button" className="press inline-flex min-h-11 items-center rounded-full px-4 font-sans text-ui hover:bg-mist-100">
          Feito à mão com .press
        </button>
        <a href="#card" className="press-grande block rounded-md border border-ink bg-mist-100 p-4 font-sans text-ui hover:bg-mist-200">
          Card com .press-grande
        </a>
      </div>
    </section>
  )
}

/**
 * Sob prefers-reduced-motion (barra "Movimento" → reduzido, ou DevTools → Rendering), nada se
 * desloca nem escala: o botão não sobe nem encolhe, o sheet só aparece por
 * opacidade, o acordeão abre sem animar a altura. Cor e opacidade
 * continuam, em 150ms, inclusive os fades feitos com keyframes (nunca 0ms).
 * Este quadro lê a preferência ao vivo.
 */
function Reduzido() {
  const reduz = React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(prefers-reduced-motion: reduce)")
      m.addEventListener("change", cb)
      return () => m.removeEventListener("change", cb)
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  )
  return (
    <section className="flex max-w-3xl flex-col gap-4">
      <Titulo>Movimento reduzido</Titulo>
      <p className="rounded-md border border-ink bg-mist-50 p-4 font-sans text-ui">
        prefers-reduced-motion: <strong>{reduz ? "reduce (ativo)" : "no-preference"}</strong>
      </p>
      <ul className="flex list-disc flex-col gap-1 pl-5 font-sans text-caption">
        <li>Fica: opacidade e cor, até 150ms (ease), em transição ou keyframe (nunca 0ms).</li>
        <li>Sai: translate, scale, rotate, rolagem suave, giro e pulso contínuo.</li>
        <li>Toast e acordeão: só o fade; a posição e a altura trocam direto.</li>
        <li>Sheet e diálogo viram fade de 150ms; o Radix ainda espera o fade terminar para desmontar.</li>
      </ul>
      <div className="flex gap-3">
        <Button>Passe o mouse e pressione</Button>
      </div>
    </section>
  )
}

/*
 * Peças reais, com o movimento de verdade (as mesmas regras de globals.css).
 * Abra e feche no meio para ver a interrupção: sheet e diálogo voltam do
 * ponto em que estavam. Troque "Movimento" na barra para ver o reduzido.
 */
function Demonstracoes() {
  const [pronto, setPronto] = React.useState(false)
  return (
    <section className="flex max-w-4xl flex-col gap-8">
      <Titulo>Demonstrações</Titulo>

      <div className="flex flex-col gap-2">
        <h3 className="text-ui font-bold">Sheet · entra 300ms ease-drawer, sai 200ms pelo mesmo lado</h3>
        <div className="flex flex-wrap gap-3">
          {(["bottom", "right", "left", "top"] as const).map((lado) => (
            <Sheet key={lado}>
              <SheetTrigger asChild>
                <Button variant="secundaria" size="compacto">
                  {{ bottom: "De baixo", right: "Da direita", left: "Da esquerda", top: "Do topo" }[lado]}
                </Button>
              </SheetTrigger>
              <SheetContent side={lado}>
                <SheetHeader>
                  <SheetTitle>Sumário</SheetTitle>
                  <SheetDescription>Toque fora ou Esc para fechar.</SheetDescription>
                </SheetHeader>
              </SheetContent>
            </Sheet>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-ui font-bold">Diálogo · escala 0.96 → 1 com opacidade em 200ms, sai em 150ms</h3>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="secundaria" size="compacto" className="self-start">
              Abrir diálogo
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Tirar do ar?</DialogTitle>
              <DialogDescription>O texto some do site até você publicar de novo.</DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-ui font-bold">Acordeão · altura em 200ms ease-in-out, fecha em 150ms</h3>
        <Accordion className="max-w-xl">
          <AccordionItem value="luz">
            <AccordionTrigger>Por que a luz vem do teto?</AccordionTrigger>
            <AccordionContent>O teto interno do Akwu guarda a memória do dia. Os Ariku espalham a luz para os lados.</AccordionContent>
          </AccordionItem>
          <AccordionItem value="bomi">
            <AccordionTrigger>Quantos estados tem o Bomi Veh?</AccordionTrigger>
            <AccordionContent>Cinco: vivo, solidificado, preto, cinza permanente e azul-frio.</AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-ui font-bold">Toast · sobe 300ms ease-out, sai 200ms</h3>
        <Button variant="secundaria" size="compacto" className="self-start" onClick={() => toast.sucesso("Conto de Amara arquivado.", { desfazer: () => {} })}>
          Mostrar aviso
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-ui font-bold">Menu · nasce do botão (origem no gatilho), 200ms; fecha em 150ms</h3>
        <MenuOpcoes rotulo="Opções: Amara, o azul que ficou" alinhar="start">
          <ItemMenu>Publicar agora</ItemMenu>
          <ItemMenu>Agendar</ItemMenu>
        </MenuOpcoes>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-ui font-bold">Carrossel · rolagem suave e setas com .press (sem rolagem suave sob reduzido)</h3>
        <Carrossel titulo="Contos" idTitulo="demo-carrossel">
          {CATALOGO.contos.map((o) => (
            <li key={o.slug} className="shrink-0 snap-start basis-[60%] sm:basis-[calc((100%-20px)/3)]">
              <a href={`#${o.slug}`} className="press-grande block rounded-md border border-ink bg-mist-100 p-4 text-ui hover:bg-mist-200">
                {o.titulo}
              </a>
            </li>
          ))}
        </Carrossel>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-ui font-bold">Esqueleto → conteúdo · opacidade em 200ms ease-out, mesma altura</h3>
        <Button variant="secundaria" size="compacto" className="self-start" onClick={() => setPronto((v) => !v)}>
          {pronto ? "Voltar ao esqueleto" : "Carregar"}
        </Button>
        <div className="h-[96px] max-w-md">
          {pronto ? (
            <div className="chega">
              <div className="flex flex-col gap-3">
                <p className="h-8 text-obra font-medium">A dissolução de Amara</p>
                <p className="text-ui">O Bomi Veh ficou azul-frio. Foi a única vez.</p>
              </div>
            </div>
          ) : (
            <SkeletonContainer aria-label="Carregando o conto" className="gap-3">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-4 w-full" />
            </SkeletonContainer>
          )}
        </div>
      </div>
      <Toaster />
    </section>
  )
}

const meta = { title: "Fundamentos/Movimento", parameters: { layout: "padded" } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const CurvasStory: Story = { name: "Curvas", render: () => <Curvas /> }
export const DuracoesStory: Story = { name: "Durações", render: () => <Duracoes /> }
export const EscalasStory: Story = { name: "Escalas", render: () => <Escalas /> }
export const PressStory: Story = { name: "Retorno ao toque", render: () => <Press /> }
export const ReceitasStory: Story = { name: "Receitas", render: () => <Receitas /> }
export const ReduzidoStory: Story = { name: "Movimento reduzido", render: () => <Reduzido /> }
export const DemonstracoesStory: Story = { name: "Demonstrações", render: () => <Demonstracoes /> }
