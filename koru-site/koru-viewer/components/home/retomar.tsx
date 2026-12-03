"use client"

/*
 * "Continuar de onde parou" na home (R6: PAR-01 T2, HIE-01, FLX-01).
 * Só aparece para quem tem leitura salva (aparelho ou conta): 1 toque até o
 * parágrafo exato. Quando aparece, vira a única ação primária da tela e o
 * "Começar pela Bíblia" do passo 1 passa a secundária (a seção da home
 * ganha data-retomada; as classes group-data-[retomada]/home fazem a troca).
 *
 * Sem salto na 1ª pintura (BP-03): a faixa vem do servidor com `hidden`; o
 * script inline logo abaixo lê o localStorage durante o parse do HTML e, se
 * houver progresso (>= 3%), mostra a faixa e marca a seção antes de pintar.
 * A hidratação só confirma o destino exato (título e parágrafo). Na
 * navegação no cliente quem decide é o efeito de layout.
 */

import * as React from "react"
import Link from "next/link"

import type { Obra } from "@/lib/contracts"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

import { useRetomada } from "./continuar"

/** Mesmo critério de progresso.ts (qualquer chave koru* com pct >= 3%), em JS puro para rodar antes da hidratação. */
const SCRIPT = `(function(){try{var s=document.currentScript,f=s&&s.previousElementSibling,h=s&&s.closest("[data-home-hero]");if(!f||!h)return;var l=window.localStorage,ok=false;function v(o){if(!o||typeof o!=="object")return;var p=Number(o.pct!=null?o.pct:o.porcentagem!=null?o.porcentagem:o.progresso);if(p>1)p/=100;if(p>=0.03&&p<=1)ok=true}for(var i=0;i<l.length&&!ok;i++){var k=l.key(i);if(!k||k.indexOf("koru")!==0||k==="koru:mundo:visto")continue;var o;try{o=JSON.parse(l.getItem(k))}catch(e){continue}if(Array.isArray(o))o.forEach(v);else if(o&&typeof o==="object"){if("pct" in o||"porcentagem" in o)v(o);else for(var c in o)v(o[c])}}if(!ok)return;f.hidden=false;h.setAttribute("data-retomada","")}catch(e){}})()`

const semInscricao = () => () => {}
const useIsoLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect

export function Retomar({ padrao, className }: { padrao: Obra; className?: string }) {
  const destino = useRetomada(padrao, "Continuar de onde parei")
  const faixa = React.useRef<HTMLDivElement>(null)
  // O script só existe no HTML do servidor (e na hidratação); depois, quem decide é o efeito.
  const comScript = React.useSyncExternalStore(semInscricao, () => false, () => true)

  useIsoLayoutEffect(() => {
    const el = faixa.current
    if (!el) return
    el.hidden = !destino.retomada
    el.closest("[data-home-hero]")?.toggleAttribute("data-retomada", destino.retomada)
  }, [destino.retomada])

  return (
    <>
      <div
        ref={faixa}
        data-slot="retomar"
        hidden
        suppressHydrationWarning
        className={cn("w-full", className)}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p className="text-leitura-rotulo font-bold uppercase">Sua leitura</p>
          <Button
            asChild
            variant="primaria"
            className="h-auto min-h-12 max-w-full whitespace-normal py-3 text-center leading-[1.2]"
          >
            <Link href={destino.href} data-acao="continuar" prefetch suppressHydrationWarning>
              {destino.rotulo}
            </Link>
          </Button>
        </div>
      </div>
      {comScript && <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />}
    </>
  )
}
