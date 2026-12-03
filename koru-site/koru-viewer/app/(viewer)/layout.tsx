import { SiteHeader } from "@/components/nav/site-header"
import { lerPortasEditoriais } from "@/components/nav/portas-servidor"
import { SiteFooter } from "@/components/nav/site-footer"
import { FaixaMeses } from "@/components/nav/faixa-meses"
import { AudioTardio } from "@/components/audio/audio-tardio"
import { ChatGlobal } from "@/components/chat/chat-global"
import { AnalyticsTardio } from "@/lib/analytics/root-tardio"

/*
 * Moldura do leitor (P0): link de pular como primeiro focável, cabeçalho,
 * <main id="conteudo">, rodapé. O áudio, o chat global e a medição ficam fora de `children`
 * para sobreviver à navegação entre textos.
 * Sem sidebar, sem ScrollArea, sem 100vh: a página rola pelo documento.
 * A transição de página é o fade de app/(viewer)/template.tsx.
 * FLX-01: as portas do cabeçalho e do menu vêm do catálogo publicado.
 */
export default async function ViewerLayout({ children }: { children: React.ReactNode }) {
  const portas = await lerPortasEditoriais()
  return (
    <>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:left-[max(18px,env(safe-area-inset-left))] focus:top-[max(10px,env(safe-area-inset-top))] focus:z-50 focus:inline-flex focus:h-11 focus:items-center focus:rounded-full focus:bg-ink focus:px-4 focus:text-ui focus:font-medium focus:text-paper"
      >
        Pular para o texto
      </a>
      <FaixaMeses />
      <SiteHeader portas={portas} />
      {/* IDV-06: o <main> ocupa ao menos a tela inteira, então o rodapé nasce
          abaixo da dobra enquanto loading.tsx/streaming trocam de altura e
          não desloca nada visível (CLS 0 nas aberturas de Livro e Contos). */}
      <main id="conteudo" tabIndex={-1} className="min-h-svh">
        {children}
      </main>
      <SiteFooter />
      <AudioTardio />
      {/* Fora da leitura: "Conversar com a história" (some onde há texto aberto). */}
      <ChatGlobal />
      <AnalyticsTardio />
    </>
  )
}
