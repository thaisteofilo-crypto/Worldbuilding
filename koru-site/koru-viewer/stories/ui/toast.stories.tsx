import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { expect, userEvent, waitFor, within } from "storybook/test"
import * as React from "react"

import { Button } from "@/components/ui/button"
import { Toaster, toast } from "@/components/ui/toast"
import { ToasterTardio } from "@/components/ui/toaster-tardio"

function Disparos() {
  return (
    <div className="flex flex-wrap gap-2.5" style={{ ["--player-h" as string]: "0px" }}>
      <Button variant="secundaria" size="compacto" onClick={() => toast.sucesso("Publicado.")}>
        Sucesso
      </Button>
      <Button
        variant="secundaria"
        size="compacto"
        onClick={() => toast.sucesso("Conto de Amara arquivado.", { desfazer: () => {} })}
      >
        Com “Desfazer”
      </Button>
      <Button
        variant="secundaria"
        size="compacto"
        onClick={() => toast.erro("Não deu para salvar. Tente de novo.", { tentarDeNovo: () => {} })}
      >
        Erro com “Tentar de novo”
      </Button>
      <Button
        variant="secundaria"
        size="compacto"
        onClick={() =>
          toast.promessa(new Promise((r) => setTimeout(r, 2000)), {
            carregando: "Enviando ao Akwu…",
            sucesso: "Chegou.",
            erro: "Não chegou.",
          })
        }
      >
        Promessa
      </Button>
    </div>
  )
}

/* Dispara um aviso com ação ao montar, para a pílula aparecer sem clique. */
function AvisoInicial() {
  React.useEffect(() => {
    const t = setTimeout(() => toast.aviso("Temiku foi salva no arquivo.", { desfazer: () => {} }), 50)
    return () => clearTimeout(t)
  }, [])
  return null
}

/* Sobe da base em 300ms ease-out e sai em 200ms, só opacidade e
   transformação (a altura não anima). Os botões trocam de fundo em 150ms.
   Sob reduced-motion, só o fade de 150ms. Com "Desfazer" ou "Tentar
   de novo", o foco dentro do toast segura o tempo (Alt+T leva aos avisos);
   ao sair, recomeçam os 8 s. Os botões são pílulas com retorno ao toque. */
const meta = {
  title: "UI/Toast",
  component: Toaster,
  parameters: { layout: "fullscreen" },
  render: () => (
    <div className="min-h-[60vh] p-6">
      <Disparos />
      <AvisoInicial />
      <Toaster />
    </div>
  ),
} satisfies Meta<typeof Toaster>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
/* A11Y-09/HEU-03: o aviso chega na região "Avisos" sem roubar o foco, e o
   "Desfazer" é pílula de 44px. */
export const AnunciaSemRoubarFoco: Story = {
  name: "Anuncia sem roubar o foco",
  render: () => (
    <div className="min-h-[60vh] p-6">
      <Disparos />
      <Toaster />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const gatilho = within(canvasElement).getByRole("button", { name: "Com “Desfazer”" })
    await userEvent.click(gatilho)
    const regiao = await within(document.body).findByRole("region", { name: /Avisos/ })
    const desfazer = await within(regiao).findByRole("button", { name: "Desfazer" })
    await waitFor(() => expect(within(regiao).getByText("Conto de Amara arquivado.")).toBeVisible())
    await expect(desfazer.getBoundingClientRect().height).toBeGreaterThanOrEqual(44)
    await waitFor(() => expect(document.activeElement).toBe(gatilho))
    toast.fechar()
  },
}
export const Tardio: Story = {
  name: "ToasterTardio (import dinâmico)",
  render: () => (
    <div className="min-h-[60vh] p-6">
      <Disparos />
      <ToasterTardio />
    </div>
  ),
}
