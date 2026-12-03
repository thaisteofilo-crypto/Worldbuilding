import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { BellIcon } from "@phosphor-icons/react"

import { Button } from "@/components/ui/button"
import {
  NotificationBar,
  NotificationBarBody,
  NotificationBarClearAll,
  NotificationBarContent,
  NotificationBarFooter,
  NotificationBarHeader,
  NotificationBarReadAll,
  NotificationBarTabContent,
  NotificationBarTabs,
  NotificationBarTitle,
  NotificationBarTrigger,
} from "@/components/ui/notification-bar"
import {
  NotificationCard,
  NotificationCardActions,
  NotificationCardDescription,
  NotificationCardHeader,
  NotificationCardIcon,
  NotificationCardStatus,
  NotificationCardTitle,
} from "@/components/ui/notification-card"

/*
 * Barra de notificações: popover no desktop, tela cheia (Sheet) no celular.
 * "Não lida" aparece em texto no cartão, não só em cor. Marcar como lidas
 * e Concluir todas são círculos de 44px com dica.
 */
const AGORA = new Date()
const ONTEM = new Date(AGORA.getTime() - 24 * 60 * 60 * 1000)

function Lista() {
  return (
    <>
      <NotificationCard unread variant="comment">
        <NotificationCardHeader>
          <NotificationCardTitle>
            <NotificationCardIcon />
            Novo comentário
          </NotificationCardTitle>
          <NotificationCardStatus date={AGORA} />
        </NotificationCardHeader>
        <NotificationCardDescription>Amara respondeu ao seu comentário no capítulo 1.</NotificationCardDescription>
        <NotificationCardActions>
          <Button size="compacto">Ver</Button>
        </NotificationCardActions>
      </NotificationCard>
      <NotificationCard unread variant="post">
        <NotificationCardHeader>
          <NotificationCardTitle>
            <NotificationCardIcon />
            Capítulo novo
          </NotificationCardTitle>
          <NotificationCardStatus date={AGORA} />
        </NotificationCardHeader>
        <NotificationCardDescription>O capítulo 3 foi publicado.</NotificationCardDescription>
      </NotificationCard>
      <NotificationCard variant="system">
        <NotificationCardHeader>
          <NotificationCardTitle>
            <NotificationCardIcon />
            Aviso do sistema
          </NotificationCardTitle>
          <NotificationCardStatus date={ONTEM} />
        </NotificationCardHeader>
        <NotificationCardDescription>Sua leitura foi salva neste aparelho.</NotificationCardDescription>
      </NotificationCard>
    </>
  )
}

function Exemplo({ defaultOpen }: { defaultOpen?: boolean }) {
  return (
    <div className="flex min-h-[560px] justify-end p-4">
      <NotificationBar defaultOpen={defaultOpen}>
        <NotificationBarTrigger>
          <Button variant="secundaria" size="icone" aria-label="Notificações">
            <BellIcon aria-hidden="true" />
          </Button>
        </NotificationBarTrigger>
        <NotificationBarContent>
          <NotificationBarHeader>
            <NotificationBarTitle>Notificações</NotificationBarTitle>
            <div className="flex gap-1">
              <NotificationBarReadAll />
              <NotificationBarClearAll />
            </div>
          </NotificationBarHeader>
          <NotificationBarTabs>
            <NotificationBarTabContent value="general">
              <NotificationBarBody emptyState={<p className="text-ui text-ink-muted">Tudo em dia.</p>}>
                <Lista />
              </NotificationBarBody>
            </NotificationBarTabContent>
            <NotificationBarTabContent value="inbox">
              <NotificationBarBody>
                <p className="px-2 text-ui text-ink-muted">Nada de amigos por aqui.</p>
              </NotificationBarBody>
            </NotificationBarTabContent>
          </NotificationBarTabs>
          <NotificationBarFooter />
        </NotificationBarContent>
      </NotificationBar>
    </div>
  )
}

const meta = {
  title: "UI/NotificationBar",
  component: NotificationBar,
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NotificationBar>
export default meta
type Story = StoryObj<typeof meta>

export const Fechada: Story = { render: () => <Exemplo /> }
export const Aberta: Story = { render: () => <Exemplo defaultOpen /> }
