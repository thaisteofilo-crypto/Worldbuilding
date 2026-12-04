/*
 * Rodapé curto (P4, NAV-01). Assinatura congelada: `SiteFooter()`.
 * #1C1C1C com a marca, 1 linha e o Instagram (05 §9.11, versão Korú).
 * O endereço do Instagram vem de NEXT_PUBLIC_KORU_INSTAGRAM_URL; sem ele o
 * link não aparece (nunca um link quebrado). Abaixo do conteúdo fica o
 * espaço do mini-player (--player-h) e da safe-area.
 * IDV-08: isolate + contain:paint pintam o rodapé sempre do mesmo jeito,
 * sem herdar camadas de fixos da tela (antisserrilhado igual em toda rota).
 * PAR-04: a marca do rodapé é assinatura, não link: o caminho para o
 * início já é a marca do cabeçalho (2 links para "/" na mesma tela, não).
 */

const INSTAGRAM = process.env.NEXT_PUBLIC_KORU_INSTAGRAM_URL

export function SiteFooter() {
  return (
    <footer
      data-slot="site-footer"
      data-surface="dark"
      className="isolate bg-ink-soft pb-[calc(var(--player-h)+env(safe-area-inset-bottom))] text-paper [contain:paint]"
    >
      <div className="site-container flex flex-col items-start gap-4 py-12 md:flex-row md:items-center md:justify-between md:py-10">
        <p className="font-display text-marca font-light">Korú</p>
        <p className="text-ui">Um mundo cuja física é baseada em memória.</p>
        {INSTAGRAM ? (
          <a
            href={INSTAGRAM}
            target="_blank"
            rel="noopener noreferrer"
            className="centro-otico inline-flex min-h-11 items-center rounded-full border border-paper px-4 text-ui"
          >
            <span>Instagram</span>
            <span className="sr-only"> (abre em nova aba)</span>
          </a>
        ) : (
          <span aria-hidden="true" className="hidden md:block md:w-[7.5rem]" />
        )}
      </div>
    </footer>
  )
}
