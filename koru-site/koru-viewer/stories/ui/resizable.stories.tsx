import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable"

const meta = {
  title: "UI/Resizable",
  component: ResizablePanelGroup,
  args: { orientation: "horizontal" },
  render: (args) => (
    <div className="h-72 max-w-2xl rounded-lg border border-mist-200 bg-paper">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="40%" minSize="20%">
          <div className="flex h-full flex-col gap-2 p-6">
            <h3 className="font-display text-title font-light text-ink">Bomi Veh</h3>
            <p className="text-ui text-ink-muted">Arraste o fio ou use as setas para mudar a largura.</p>
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel defaultSize="60%" minSize="20%">
          <div className="flex h-full items-center justify-center p-6 text-ui text-ink">Akwu</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
} satisfies Meta<typeof ResizablePanelGroup>

export default meta
type Story = StoryObj<typeof meta>

export const Horizontal: Story = {}
export const Vertical: Story = { args: { orientation: "vertical" } }
export const SemPega: Story = {
  render: (args) => (
    <div className="h-72 max-w-2xl rounded-lg border border-mist-200 bg-paper">
      <ResizablePanelGroup {...args}>
        <ResizablePanel defaultSize="50%">
          <div className="flex h-full items-center justify-center text-ui text-ink">Oru</div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize="50%">
          <div className="flex h-full items-center justify-center text-ui text-ink">Temu</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  ),
}
