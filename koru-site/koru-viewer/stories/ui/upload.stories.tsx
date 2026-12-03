import type { Meta, StoryObj } from "@storybook/nextjs-vite"

import { Upload, UploadFile, UploadFileList, UploadMessage, UploadSummary, UploadTrigger } from "@/components/ui/upload"

/* Envio de arquivos: gatilho é o botão secundário; lista em painel areia. */
const meta: Meta = {
  title: "UI/Upload",
  component: Upload,
  decorators: [(Story) => <div className="w-96"><Story /></div>],
}
export default meta
type Story = StoryObj

export const Padrao: Story = {
  render: () => (
    <Upload>
      <UploadTrigger accept="image/*" multiple />
    </Upload>
  ),
}

export const ComArquivos: Story = {
  render: () => (
    <Upload>
      <UploadTrigger multiple>Enviar imagens</UploadTrigger>
      <UploadFileList>
        <UploadFile name="capa-do-capitulo-1.png" onRemove={() => {}} />
        <UploadFile name="mapa-do-akwu.png" onRemove={() => {}} />
      </UploadFileList>
    </Upload>
  ),
}

export const Resumo: Story = {
  render: () => (
    <Upload>
      <UploadTrigger multiple />
      <UploadSummary count={3} defaultOpen>
        <UploadFile name="ficha-temiku.pdf" onRemove={() => {}} />
        <UploadFile name="ficha-amara.pdf" onRemove={() => {}} />
        <UploadFile name="ficha-oruku.pdf" onRemove={() => {}} />
      </UploadSummary>
    </Upload>
  ),
}

export const Erro: Story = {
  render: () => (
    <Upload>
      <UploadTrigger aria-invalid />
      <UploadMessage>O arquivo passa de 5 MB.</UploadMessage>
    </Upload>
  ),
}

export const Aviso: Story = {
  render: () => (
    <Upload>
      <UploadTrigger />
      <UploadMessage variant="warning">Arquivos acima de 2 MB demoram mais para carregar.</UploadMessage>
    </Upload>
  ),
}

export const Desabilitado: Story = {
  render: () => (
    <Upload>
      <UploadTrigger disabled />
    </Upload>
  ),
}
