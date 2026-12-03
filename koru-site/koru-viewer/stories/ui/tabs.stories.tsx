import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

/* Abas em pílula (aba ativa em mist-200 com fio interno) ou com fio sob a aba (`underline`). */
const meta: Meta = {
  title: "UI/Tabs",
  component: Tabs,
}
export default meta
type Story = StoryObj

function Conteudo() {
  return (
    <>
      <TabsContent value="ficha" className="text-ui">Quem é, de onde veio e o que carrega.</TabsContent>
      <TabsContent value="contos" className="text-ui">Os contos em que aparece.</TabsContent>
      <TabsContent value="mapa" className="text-ui">Os lugares por onde passa.</TabsContent>
    </>
  )
}

export const Pilula: Story = {
  render: () => (
    <Tabs defaultValue="ficha">
      <TabsList aria-label="Seções">
        <TabsTrigger value="ficha">Ficha</TabsTrigger>
        <TabsTrigger value="contos">Contos</TabsTrigger>
        <TabsTrigger value="mapa" disabled>Mapa</TabsTrigger>
      </TabsList>
      <Conteudo />
    </Tabs>
  ),
}

export const ComFio: Story = {
  render: () => (
    <Tabs defaultValue="contos">
      <TabsList underline aria-label="Seções">
        <TabsTrigger value="ficha">Ficha</TabsTrigger>
        <TabsTrigger value="contos">Contos</TabsTrigger>
        <TabsTrigger value="mapa">Mapa</TabsTrigger>
      </TabsList>
      <Conteudo />
    </Tabs>
  ),
}

export const Vertical: Story = {
  render: () => (
    <Tabs defaultValue="ficha" orientation="vertical" className="w-80 flex-row">
      <TabsList aria-label="Seções" className="w-36">
        <TabsTrigger value="ficha">Ficha</TabsTrigger>
        <TabsTrigger value="contos">Contos</TabsTrigger>
        <TabsTrigger value="mapa">Mapa</TabsTrigger>
      </TabsList>
      <Conteudo />
    </Tabs>
  ),
}
