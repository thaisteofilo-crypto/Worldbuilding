import * as React from "react"
import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Badge } from "@/components/ui/badge"
import {
  MediaCard,
  MediaCardBadge,
  MediaCardCheck,
  MediaCardContent,
  MediaCardDescription,
  MediaCardGrid,
  MediaCardImage,
  MediaCardMeta,
  MediaCardMetaAction,
  MediaCardMetaItem,
  MediaCardTitle,
  type MediaCardSkeletonMode,
} from "@/components/ui/media-card"

/*
 * Cartão de mídia. Imagem em areia com `color` da paleta (sem imagem de
 * rede nas stories). Título, autora e categoria têm alvo de 44px; o check
 * redondo também. `active` = fio de tinta.
 */
const meta = {
  title: "UI/MediaCard",
  component: MediaCard,
  args: { variant: "default", orientation: "vertical" },
  argTypes: {
    variant: { control: "inline-radio", options: ["default", "compact"] },
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
  },
  render: (args) => (
    <div className="max-w-sm">
      <MediaCard {...(args as object)}>
        <MediaCardImage color="var(--color-jan)">
          <MediaCardBadge>
            <Badge>Conto</Badge>
          </MediaCardBadge>
        </MediaCardImage>
        <MediaCardContent>
          <MediaCardTitle>Amara e o teto lilás</MediaCardTitle>
          <MediaCardMeta>
            <MediaCardMetaAction>Contos</MediaCardMetaAction>
            <MediaCardMetaItem>12 min</MediaCardMetaItem>
          </MediaCardMeta>
        </MediaCardContent>
      </MediaCard>
    </div>
  ),
} satisfies Meta<typeof MediaCard>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
export const Compacto: Story = { args: { variant: "compact" } }

export const Horizontal: Story = {
  args: { orientation: "horizontal" },
  render: (args) => (
    <div className="max-w-md">
      <MediaCard {...(args as object)}>
        <MediaCardImage color="var(--color-abr)" />
        <MediaCardContent>
          <MediaCardMeta>
            <MediaCardMetaItem>Capítulo 2</MediaCardMetaItem>
            <MediaCardMetaItem>9 min</MediaCardMetaItem>
          </MediaCardMeta>
          <MediaCardTitle>Bomi Veh saturado</MediaCardTitle>
          <MediaCardDescription>A fosforescência sobe pelas paredes.</MediaCardDescription>
        </MediaCardContent>
      </MediaCard>
    </div>
  ),
}

export const Ativo: Story = {
  args: { orientation: "horizontal", active: true },
  render: (args) => (
    <div className="max-w-md">
      <MediaCard {...(args as object)}>
        <MediaCardImage color="var(--color-set)" />
        <MediaCardContent>
          <MediaCardTitle>Capítulo atual</MediaCardTitle>
        </MediaCardContent>
      </MediaCard>
    </div>
  ),
}

function ComCheckExemplo() {
  const [marcado, setMarcado] = React.useState(true)
  return (
    <div className="max-w-sm">
      <MediaCard>
        <MediaCardImage color="var(--color-dez)">
          <MediaCardCheck checked={marcado} onCheckedChange={setMarcado} />
        </MediaCardImage>
        <MediaCardContent>
          <MediaCardTitle>Escolher este conto</MediaCardTitle>
        </MediaCardContent>
      </MediaCard>
    </div>
  )
}
export const ComCheck: Story = { render: () => <ComCheckExemplo /> }

export const Grade: Story = {
  render: () => (
    <MediaCardGrid style={{ "--media-card-grid-min": "200px" } as React.CSSProperties}>
      {["var(--color-jan)", "var(--color-abr)", "var(--color-set)", "var(--color-nov)"].map((cor, i) => (
        <MediaCard key={cor}>
          <MediaCardImage color={cor} />
          <MediaCardContent>
            <MediaCardTitle>Conto {i + 1}</MediaCardTitle>
          </MediaCardContent>
        </MediaCard>
      ))}
    </MediaCardGrid>
  ),
}

const MODOS: MediaCardSkeletonMode[] = ["vertical-default", "vertical-portrait", "vertical-compact", "horizontal"]
export const Carregando: Story = {
  render: () => (
    <div className="grid max-w-3xl grid-cols-2 gap-6">
      {MODOS.map((m) => (
        <MediaCard key={m} skeleton mode={m} hasDescription={m === "horizontal"} />
      ))}
    </div>
  ),
}
