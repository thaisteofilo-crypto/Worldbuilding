import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  navigationMenuTriggerStyle,
} from "@/components/ui/navigation-menu"

const meta = {
  title: "UI/NavigationMenu",
  component: NavigationMenu,
  parameters: { layout: "centered" },
  render: (args) => (
    <div className="min-h-64 w-[520px]">
      <NavigationMenu {...args}>
        <NavigationMenuList>
          <NavigationMenuItem value="mundo">
            <NavigationMenuTrigger>Mundo</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul className="grid w-72 gap-1">
                <li>
                  <NavigationMenuLink href="#luz">Luz e Akwu</NavigationMenuLink>
                </li>
                <li>
                  <NavigationMenuLink href="#bomi" data-active="true">
                    Bomi Veh
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#contos" className={navigationMenuTriggerStyle()}>
              Contos
            </NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
      </NavigationMenu>
    </div>
  ),
} satisfies Meta<typeof NavigationMenu>
export default meta
type Story = StoryObj<typeof meta>

export const Padrao: Story = { args: { defaultValue: "mundo" } }
export const SemViewport: Story = { args: { defaultValue: "mundo", viewport: false } }
