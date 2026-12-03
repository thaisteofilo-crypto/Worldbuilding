import { HeadphonesIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"

/**
 * Classes do "Ouvir" do hero, iguais com e sem faixa (sem salto). IDV-04: é a
 * secundária sage pura (sem a tupla papel + fio ink); só a largura muda.
 * MOB-01: com texto a 200% o rótulo quebra (min-h, sem altura fixa).
 */
export const CLASSES_OUVIR = "h-auto min-h-12 max-w-full whitespace-normal px-[29px] py-3 text-center leading-[1.2]"

/*
 * "Ouvir" sem faixa publicada (nenhuma narração nem demonstração): o botão
 * fica desabilitado, com o motivo no rótulo. Separado de OuvirObra para não
 * levar a store do áudio ao JS da home quando não há o que tocar (PERF-03).
 */
export function AudioEmBreve() {
  return (
    <Button variant="secundaria" className={CLASSES_OUVIR} disabled>
      <HeadphonesIcon aria-hidden="true" />
      Áudio em breve
    </Button>
  )
}
