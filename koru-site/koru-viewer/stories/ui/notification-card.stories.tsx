import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Button } from "@/components/ui/button"
import { NotificationBar } from "@/components/ui/notification-bar"
import {
  NotificationCard,
  NotificationCardActions,
  NotificationCardCover,
  NotificationCardDescription,
  NotificationCardHeader,
  NotificationCardIcon,
  NotificationCardStatus,
  NotificationCardTime,
  NotificationCardTitle,
  type NotificationCardVariant,
} from "@/components/ui/notification-card"

/*
 * Cartão de notificação (precisa estar dentro de NotificationBar). Não
 * lida = fio de tinta + texto "Não lida"; lida = fio mist-200 e horário.
 * O ponteiro (ou o foco) marca como lida.
 */
const VARIANTES: NotificationCardVariant[] = ["follow", "comment", "post", "like", "mention", "achievement", "system"]

const meta = {
  title: "UI/NotificationCard",
  component: NotificationCard,
  decorators: [
    (Story) => (
      <NotificationBar>
        <div className="w-80">
          <Story />
        </div>
      </NotificationBar>
    ),
  ],
} satisfies Meta<typeof NotificationCard>
export default meta
type Story = StoryObj<typeof meta>

export const NaoLida: Story = {
  render: () => (
    <NotificationCard unread variant="comment">
      <NotificationCardHeader>
        <NotificationCardTitle>
          <NotificationCardIcon />
          Novo comentário
        </NotificationCardTitle>
        <NotificationCardStatus date={new Date()} />
      </NotificationCardHeader>
      <NotificationCardDescription>Amara respondeu ao seu comentário no capítulo 1.</NotificationCardDescription>
    </NotificationCard>
  ),
}

export const Lida: Story = {
  render: () => (
    <NotificationCard variant="system">
      <NotificationCardHeader>
        <NotificationCardTitle>
          <NotificationCardIcon />
          Aviso do sistema
        </NotificationCardTitle>
        <NotificationCardTime date={new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)} />
      </NotificationCardHeader>
      <NotificationCardDescription>Sua leitura foi salva neste aparelho.</NotificationCardDescription>
    </NotificationCard>
  ),
}

export const ComCapaEAcoes: Story = {
  render: () => (
    <NotificationCard unread variant="post">
      <NotificationCardCover style={{ backgroundColor: "var(--color-abr)" }} />
      <NotificationCardHeader>
        <NotificationCardTitle>
          <NotificationCardIcon />
          Capítulo novo
        </NotificationCardTitle>
        <NotificationCardStatus />
      </NotificationCardHeader>
      <NotificationCardDescription>O capítulo 3 foi publicado e já está disponível para leitura.</NotificationCardDescription>
      <NotificationCardActions>
        <Button size="compacto">Ler agora</Button>
        <Button size="compacto" variant="secundaria">
          Depois
        </Button>
      </NotificationCardActions>
    </NotificationCard>
  ),
}

export const Variantes: Story = {
  render: () => (
    <div className="flex flex-col gap-2">
      {VARIANTES.map((v) => (
        <NotificationCard key={v} variant={v}>
          <NotificationCardHeader>
            <NotificationCardTitle>
              <NotificationCardIcon />
              {v}
            </NotificationCardTitle>
            <NotificationCardTime>08:32</NotificationCardTime>
          </NotificationCardHeader>
        </NotificationCard>
      ))}
    </div>
  ),
}
