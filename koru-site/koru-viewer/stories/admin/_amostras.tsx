import type { Decorator } from "@storybook/nextjs-vite"

import type { Conversa } from "@/app/admin/_lib/conversas"
import type { ProximoPasso } from "@/app/admin/_lib/passos"
import { Toaster } from "@/components/ui/toast"
import type { EstadoSaude, ResumoLeitoras } from "@/lib/contracts"

/* Amostras compartilhadas pelas stories do admin (não é uma story). */

/** Monta o Toaster: as ações do admin avisam por toast. */
export const comToaster: Decorator = (Story) => (
  <>
    <Story />
    <Toaster />
  </>
)

/** No-op assíncrono para ações recebidas por props. */
export const semAcao = async () => true

const agora = Date.now()
const dias = (n: number) => new Date(agora - n * 86_400_000).toISOString()

export const SAUDE_OK: EstadoSaude = {
  ok: true,
  mensagem: "Tudo no ar",
  acao: null,
  problemas: [],
  ultimaPublicacao: dias(2),
  ultimoKeepalive: dias(0),
  verificadoEm: dias(0),
}

export const SAUDE_PROBLEMA: EstadoSaude = {
  ok: false,
  mensagem: "O banco de dados não respondeu na última verificação. As leitoras ainda veem os textos guardados.",
  acao: { rotulo: "Ver o painel do banco", href: "https://supabase.com/dashboard" },
  problemas: ["banco_fora"],
  ultimaPublicacao: dias(2),
  ultimoKeepalive: dias(3),
  verificadoEm: dias(0),
}

export const CONVERSAS: Conversa[] = [
  {
    id: "c1",
    pergunta: "Por que a luz do Akwu vem do teto e não do chão?",
    resposta:
      "Porque o teto interno do Akwu guarda a memória do dia. Os Ariku filtram essa luz e a espalham para os lados, e o chão só devolve o eco.",
    em: dias(0),
    oculta: true,
  },
  {
    id: "c2",
    pergunta: "O que acontece com o Bomi Veh quando fica cinza?",
    resposta: "Cinza permanente é o Jobi-Koro: o ciclo foi violado e o Bomi Veh deixa de processar memória.",
    em: dias(1),
    oculta: false,
  },
  {
    id: "c3",
    pergunta: "Temiku sente frio?",
    resposta: "Com luz baixa, a parte Onkweri dela endurece. Não é frio: é o corpo se fechando para não se perder.",
    em: dias(4),
    oculta: true,
  },
]


/* Próximo passo do painel (R6): publicar o próximo rascunho do plano, esperar um agendado ou gravar o áudio. */
export const PASSO_PUBLICAR: ProximoPasso = {
  titulo: "Publicar “Parte 03 · Ecologia da memória”",
  ajuda: "É o próximo da etapa 1, Bíblia do Mundo. Abra, revise e toque em Publicar; depois leve para o Substack.",
  acao: { href: "/admin/texto/biblia/parte-03", rotulo: "Abrir para publicar" },
}
export const PASSO_AGENDADO: ProximoPasso = {
  titulo: "“Amara, o azul que ficou” entra no ar amanhã às 9h",
  ajuda: "Nada a fazer: ele entra sozinho no horário. Para mudar, abra o texto no plano abaixo.",
}
export const PASSO_AUDIO: ProximoPasso = {
  titulo: "Gravar o primeiro áudio",
  ajuda: "Abra um texto no plano abaixo e use a aba Áudio. A leitora passa a poder ouvir.",
}

export const RESUMO: ResumoLeitoras = {
  periodo: "7d",
  entraram: 1284,
  leram: 612,
  terminaram: 203,
  voltaram: 148,
  obras: [
    { slug: "conto-amara", titulo: "Amara, o azul que ficou", personagem: "amara", abriram: 420, comecaram: 310, metade: 180, terminaram: 96, ouviram: 41 },
    { slug: "conto-oruku", titulo: "Oruku, passagem presa", personagem: "oruku", abriram: 260, comecaram: 190, metade: 88, terminaram: 40, ouviram: 12 },
    { slug: "capitulo-01", titulo: "Capítulo 1 · O teto que lembra", personagem: null, abriram: 512, comecaram: 470, metade: 300, terminaram: 210, ouviram: 77 },
    { slug: "conto-beku", titulo: "Beku e a luz dourada", personagem: "beku", abriram: 95, comecaram: 40, metade: 12, terminaram: 3, ouviram: 0 },
  ],
  origens: [
    { origem: "Instagram", visitas: 640 },
    { origem: "Direto", visitas: 380 },
    { origem: "Google", visitas: 160 },
    { origem: "Newsletter", visitas: 74 },
    { origem: "WhatsApp", visitas: 30 },
  ],
  atualizadoEm: dias(0),
}

export const CORPO_MD = `# Amara, o azul que ficou

A luz desceu do teto do Akwu como desce todo fim de Oru: devagar, filtrada pelos Ariku, espalhada para os lados até tocar o chão sem pressa.

Amara encostou a testa no Bomi Veh. Lilás. Vivo. Ainda processando o que ela tinha esquecido de esquecer.

## O campo

O campo. O céu. Os chifres dela pesavam mais do que de manhã (ou era a memória que pesava, e os chifres só carregavam).

- Oru: teto dourado
- Temu: teto lilás-frio

> Nenhum acordo é punição. É só o mundo respondendo.
`

/** Imagem de exemplo (gradiente em SVG) para os estados "com imagem". */
export function imagemExemplo(de: string, para: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${de}"/><stop offset="1" stop-color="${para}"/></linearGradient></defs><rect width="160" height="90" fill="url(#g)"/></svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
