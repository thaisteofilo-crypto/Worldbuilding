import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { SiteFooter } from "@/components/nav/site-footer"

/* O link do Instagram só aparece com NEXT_PUBLIC_KORU_INSTAGRAM_URL definido. */
const meta = {
  title: "Nav/SiteFooter",
  component: SiteFooter,
  parameters: { layout: "fullscreen" },
  decorators: [(Story) => <div style={{ ["--player-h" as string]: "0px" }}>{Story()}</div>],
} satisfies Meta<typeof SiteFooter>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = {}
