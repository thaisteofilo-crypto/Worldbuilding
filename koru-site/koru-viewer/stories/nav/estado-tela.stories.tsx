import type { Meta, StoryObj } from "@storybook/nextjs-vite"
import { BotaoLink } from "@/components/ui/botao-link"
import { Button } from "@/components/ui/button"
import { EstadoTela } from "@/components/nav/estado-tela"
import { EstadoTelaTardio } from "@/components/nav/estado-tela-tardio"
import { BotaoBuscar } from "@/components/busca/botao-buscar"

const meta = {
  title: "Nav/EstadoTela",
  component: EstadoTela,
  parameters: { layout: "fullscreen" },
  args: {
    ilustracao: "nao-encontrado",
    frase: "Este caminho não existe no Korú.",
    apoio: "O endereço pode ter mudado. A Bíblia do Mundo é a porta de entrada do Korú.",
    acao: (
      <BotaoLink href="/mundo" className="w-full md:w-auto">
        Começar pela Bíblia
      </BotaoLink>
    ),
  },
  argTypes: {
    ilustracao: {
      control: "select",
      options: ["inicio", "livro", "contos", "mundo", "vazio", "nao-encontrado", "manutencao", "entrar"],
    },
  },
} satisfies Meta<typeof EstadoTela>
export default meta
type Story = StoryObj<typeof meta>

/* R6 (HIE-01): título, apoio e ação primeiro; a imagem fica ao lado (desktop) ou por último (celular).
 * PAR-04: o 404 da raiz leva à Bíblia (o início já é a marca); o 404 de dentro do leitor, à busca. */
export const NaoEncontrado: Story = {}
export const NaoEncontradoNoLeitor: Story = {
  name: "404 de dentro do leitor (ação: busca)",
  args: {
    apoio: "O endereço pode ter mudado. Busque pelo nome do texto, da personagem ou de um lugar.",
    acao: <BotaoBuscar className="w-full md:w-auto" />,
  },
}
export const NaoEncontradoCelular: Story = { parameters: { viewport: { defaultViewport: "mobile1" } } }
export const Manutencao: Story = {
  args: {
    ilustracao: "manutencao",
    frase: "O Korú está em manutenção por alguns minutos.",
    apoio: "Enquanto isso, estes textos continuam abertos para leitura.",
    acao: undefined,
    children: <p className="mt-6 text-ui">Bíblia do Mundo · Contos · Livro</p>,
  },
}
export const Tardio: Story = {
  name: "EstadoTelaTardio (erro)",
  render: () => (
    <EstadoTelaTardio
      ilustracao="vazio"
      frase="Esta página não abriu agora."
      apoio="Pode ser a conexão. Tente de novo; se continuar, volte daqui a pouco."
      acao={<Button variant="secundaria">Tentar de novo</Button>}
    />
  ),
}
