"use client"

import { BotaoLink } from "@/components/ui/botao-link"
import { Button } from "@/components/ui/button"

/* Erro (HEU-11): uma frase, o que continua funcionando e duas saídas. Respiro de seção entre título e bloco (ADM-11: 32/48). */
export default function ConexoesErro({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex flex-col gap-8 md:gap-12">
      <h1 className="font-display text-title font-light md:text-title-lg">Conexões</h1>
      <div role="alert" className="flex flex-col items-start gap-4">
        <p className="max-w-[40ch] font-serif text-obra">Esta tela não carregou agora.</p>
        <p className="max-w-[56ch] text-ui">
          O site e os textos continuam no ar; só esta tela não conseguiu ler os canais. Tente de novo em instantes.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => reset()}>Tentar de novo</Button>
          <BotaoLink href="/admin" variant="secundaria">
            Voltar ao painel
          </BotaoLink>
        </div>
      </div>
    </div>
  )
}
