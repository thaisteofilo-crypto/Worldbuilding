import Link from "next/link"
import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr"

import { DETALHES_SUAVE } from "@/components/koru/detalhes"
import { cn } from "@/lib/utils"

/*
 * Conexões (R6, ADM-14, tarefa A5): os canais por onde o Korú sai do site,
 * com o estado de cada um à vista na primeira tela (1 toque a partir do
 * painel). Cada linha abre o que a conexão faz, o que a autora precisa ter,
 * o passo a passo em linguagem simples e, separado, o que seria preciso para
 * a parte automática, que HOJE NÃO EXISTE (nada aqui promete o que o código
 * não faz). Termos técnicos aparecem só com explicação ao lado.
 * Tamanhos: título, 24 (h2) e 16 (o resto, inclusive o estado de cada
 * canal, em texto): 3 níveis (HIE-01). Blocos de texto ≤ 60ch (ADM-11).
 */

export type EstadoConexao = "ligado" | "nao_ligado" | "manual"

export const NOME_ESTADO: Record<EstadoConexao, string> = {
  ligado: "Ligado",
  nao_ligado: "Não ligado",
  manual: "Manual",
}

export interface Canal {
  id: string
  nome: string
  estado: EstadoConexao
  /** Uma linha: o que dá para fazer hoje. */
  hoje: string
  oQueFaz: string
  precisaTer: { item: string; ok?: boolean }[]
  passos: string[]
  /** Ação possível agora (link para a ferramenta na mesma tela). */
  acao?: { rotulo: string; href: string }
  automatico: { titulo: string; texto: string; precisaria: string[] }
  /** Campo para informar o endereço do canal (Instagram, Substack), montado pela página. */
  campo?: React.ReactNode
}

export interface ConfigCanais {
  instagramUrl: string | null
  substackUrl: string | null
}

/** Os 4 canais com o estado calculado a partir do que o site sabe hoje. */
export function canaisConexao({ instagramUrl, substackUrl }: ConfigCanais): Canal[] {
  return [
    {
      id: "instagram",
      nome: "Instagram",
      estado: "manual",
      hoje: "Você posta; o site gera a peça pronta e o link marcado.",
      oQueFaz:
        "Gera a imagem de cada obra em três tamanhos (post do feed, story em tela cheia e prévia de link), com a frase do texto, e uma legenda com link marcado. O link marcado é o endereço da obra com uma etiqueta no fim que diz “veio do Instagram”: é assim que Leitoras sabe quantas pessoas chegaram por lá.",
      precisaTer: [
        { item: "Uma conta no Instagram. Para postar à mão, a conta pessoal já serve." },
        {
          item: instagramUrl
            ? "Endereço do seu perfil configurado: o link aparece no rodapé do site."
            : "Endereço do seu perfil no site (falta): sem ele, o link do rodapé fica escondido.",
          ok: Boolean(instagramUrl),
        },
      ],
      passos: [
        "Em “Divulgar uma obra”, nesta tela, escolha a obra.",
        "Toque em “Baixar imagem e copiar legenda”: a imagem vai para os seus arquivos (no celular, salve na galeria) e a legenda fica copiada.",
        "No Instagram, crie o post e escolha a imagem na galeria.",
        "No campo de legenda, cole só a legenda.",
        "Para o story: baixe os 3 tamanhos, poste a imagem de story e cole o link na figurinha “Link” (o adesivo do story que vira um botão para o site).",
      ],
      acao: { rotulo: "Gerar a peça de uma obra", href: "#divulgar" },
      automatico: {
        titulo: "Postar sozinho no Instagram: não disponível",
        texto: "O site não posta no Instagram por você. Para isso seria preciso:",
        precisaria: [
          "Conta profissional no Instagram. Existem dois tipos, “Criador” (para artistas) e “Comercial” (para empresas); a troca é gratuita, em Configurações do app → Tipo de conta. Story automático só funciona na Comercial.",
          "Registrar um aplicativo no painel da Meta (empresa dona do Instagram) e pedir a permissão de publicar conteúdo.",
          "Uma chave de acesso guardada só no servidor. Chave de acesso é a senha que deixa um programa falar com outro; esse caminho entre programas se chama API.",
          "Desenvolvimento no site para enviar a imagem e a legenda. O Instagram limita a cerca de 50 posts por dia.",
        ],
      },
    },
    {
      id: "substack",
      nome: "Substack",
      estado: "manual",
      hoje: "Você cola; o site prepara o texto limpo e o link marcado.",
      oQueFaz:
        "Copia o texto inteiro de uma obra sem a marcação do site, com um link no fim marcado como “veio do Substack”. O endereço da publicação, salvo aqui, é o que o site usa no convite “Acompanhe no Substack” para as leitoras.",
      precisaTer: [
        { item: "Uma publicação no Substack (é gratuita)." },
        {
          item: substackUrl
            ? "Endereço da publicação configurado: é o endereço do convite para o Substack no site."
            : "Endereço da publicação no site (falta): sem ele, o convite para o Substack fica escondido.",
          ok: Boolean(substackUrl),
        },
      ],
      passos: [
        "Em “Divulgar uma obra”, escolha a obra.",
        "Toque em “Copiar para o Substack”.",
        "No Substack, abra um post novo, escreva o título e cole o texto no corpo.",
        "Publique ou agende por lá.",
      ],
      acao: { rotulo: "Copiar uma obra para o Substack", href: "#substack-obra" },
      automatico: {
        titulo: "Publicar sozinho no Substack: não disponível",
        texto:
          "O Substack não oferece um jeito oficial de outro site publicar por você. Ferramentas não oficiais pedem a sua senha e podem bloquear a conta, por isso não usamos. O que daria para fazer no futuro:",
        precisaria: [
          "Ler o feed da sua publicação (a lista pública dos últimos posts, que o Substack mantém em seu-endereço/feed) para mostrar aqui o que já saiu lá.",
          "Pôr no site o formulário de inscrição do próprio Substack.",
        ],
      },
    },
    {
      id: "newsletter",
      nome: "Newsletter própria",
      estado: "nao_ligado",
      hoje: "Não existe hoje. O Substack já faz o papel de newsletter.",
      oQueFaz:
        "Mandaria e-mails do próprio site para quem pedisse para receber. Hoje o site não manda e-mail nenhum para as leitoras.",
      precisaTer: [
        { item: "Um serviço de envio de e-mails (por exemplo Buttondown ou Kit)." },
        { item: "A autorização de cada leitora: uma caixa “quero receber” com a explicação do que ela vai receber." },
      ],
      passos: [
        "Por enquanto, use o Substack como newsletter.",
        "As contas criadas no site não servem de lista de e-mails: essas leitoras não autorizaram receber mensagens.",
      ],
      automatico: {
        titulo: "Para ligar: o que seria preciso",
        texto: "Ligar uma newsletter própria pede desenvolvimento no site:",
        precisaria: [
          "Formulário de inscrição com a autorização explícita da leitora e um jeito fácil de sair da lista.",
          "Conectar o formulário ao serviço de e-mails escolhido, com a chave de acesso guardada só no servidor.",
        ],
      },
    },
    {
      id: "links",
      nome: "WhatsApp e outros links",
      estado: "manual",
      hoje: "Você compartilha; a prévia com a capa aparece sozinha.",
      oQueFaz:
        "Qualquer link do site colado no WhatsApp, no Threads ou no X mostra uma prévia com a capa da obra (isso é automático). Com o link marcado, Leitoras mostra em “De onde vieram” uma linha para cada uma dessas redes: WhatsApp, Threads e X.",
      precisaTer: [{ item: "Nada além do app onde você vai compartilhar." }],
      passos: [
        "Em “Divulgar uma obra”, escolha a obra.",
        "Abra “Link para outra rede, legenda e texto alternativo” e escolha a rede em “Rede do link”.",
        "Toque em “Copiar link” e cole na conversa ou no post.",
      ],
      acao: { rotulo: "Copiar o link de uma obra", href: "#divulgar" },
      automatico: {
        titulo: "Mandar sozinho: não disponível",
        texto: "O site não envia mensagens. O compartilhamento é sempre feito por você, no app.",
        precisaria: [],
      },
    },
  ]
}

/* Estado em texto de 16px (não selo de 13px): mesmo nível do resto da linha (HIE-01). */
function SeloEstado({ estado }: { estado: EstadoConexao }) {
  return (
    <span data-estado={estado} className={cn("text-ui", estado === "nao_ligado" ? "text-ink-muted" : "font-bold")}>
      {NOME_ESTADO[estado]}
    </span>
  )
}

/** Lista dos canais: estado de todos à vista; cada um abre o passo a passo. */
export function CanaisConexao({ canais }: { canais: readonly Canal[] }) {
  return (
    <section aria-labelledby="canais" data-slot="canais" className="flex flex-col gap-3">
      <h2 id="canais" className="font-serif text-obra font-bold">
        Estado dos canais
      </h2>
      <p className="max-w-[60ch] text-ui text-ink-muted">
        Ligado: funciona sozinho. Manual: o site prepara, você posta. Não ligado: ainda não existe. Toque num canal para ver
        o passo a passo.
      </p>
      <ul className="flex flex-col">
        {canais.map((c) => (
          <li key={c.id} id={`canal-${c.id}`} className="border-b border-mist-200">
            <details className={cn("group/canal", DETALHES_SUAVE)}>
              <summary className="grid min-h-16 cursor-pointer list-none grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-x-3 gap-y-1 rounded-md px-2 py-3 hover:bg-mist-50 [&::-webkit-details-marker]:hidden">
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-ui font-bold">{c.nome}</span>
                  <span className="text-ui text-ink-muted">{c.hoje}</span>
                </span>
                <SeloEstado estado={c.estado} />
                <CaretDownIcon
                  aria-hidden="true"
                  size={16}
                  className="transition-transform duration-150 group-open/canal:rotate-180"
                />
              </summary>
              <DetalheCanal canal={c} />
            </details>
          </li>
        ))}
      </ul>
    </section>
  )
}

function DetalheCanal({ canal: c }: { canal: Canal }) {
  return (
    <div className="flex max-w-[60ch] flex-col gap-5 px-2 pb-6 pt-2">
      <div className="flex flex-col gap-1">
        <h3 className="text-ui font-bold">O que faz</h3>
        <p className="text-ui">{c.oQueFaz}</p>
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-ui font-bold">O que você precisa ter</h3>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-ui">
          {c.precisaTer.map((p) => (
            <li key={p.item}>{p.item}</li>
          ))}
        </ul>
        {c.campo && <div className="mt-2">{c.campo}</div>}
      </div>
      <div className="flex flex-col gap-1">
        <h3 className="text-ui font-bold">Passo a passo</h3>
        <ol className="flex list-decimal flex-col gap-1 pl-5 text-ui">
          {c.passos.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ol>
        {c.acao && (
          <Link href={c.acao.href} className="mt-1 inline-flex min-h-12 items-center self-start text-ui underline underline-offset-4">
            {c.acao.rotulo}
          </Link>
        )}
      </div>
      <div className="flex flex-col gap-1 rounded-md border border-dashed border-ink p-3" data-slot="automatico">
        <h3 className="text-ui font-bold">{c.automatico.titulo}</h3>
        <p className="text-ui">{c.automatico.texto}</p>
        {c.automatico.precisaria.length > 0 && (
          <ul className="flex list-disc flex-col gap-1 pl-5 text-ui">
            {c.automatico.precisaria.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

export interface ObraDivulgavel {
  slug: string
  titulo: string
}

export const GRUPOS_DIVULGAR = [
  { prefixo: "biblia/", nome: "Bíblia do Mundo" },
  { prefixo: "contos/", nome: "Contos" },
  { prefixo: "livro/", nome: "Livro" },
] as const

/** "Instagram, Substack e WhatsApp e outros links" — lista em português. */
function emLista(nomes: string[]): string {
  return nomes.length <= 1 ? (nomes[0] ?? "") : `${nomes.slice(0, -1).join(", ")} e ${nomes[nomes.length - 1]}`
}

/*
 * Resumo do estado dos canais numa frase, logo abaixo do título (A5 à
 * vista sem rolar), para a seção de divulgar (a tarefa frequente, com a
 * ação primária) caber no 1º viewport (HIE-03). Sem interativos.
 */
export function ResumoCanais({ canais }: { canais: readonly Canal[] }) {
  const por = (e: EstadoConexao) => canais.filter((c) => c.estado === e).map((c) => c.nome)
  const partes = [
    por("ligado").length ? `${emLista(por("ligado"))}: ${por("ligado").length > 1 ? "ligados" : "ligado"}` : null,
    por("manual").length ? `${emLista(por("manual"))}: manual (o site prepara, você posta)` : null,
    por("nao_ligado").length ? `${emLista(por("nao_ligado"))}: não ligado` : null,
  ].filter(Boolean)
  return (
    <p data-slot="resumo-canais" className="max-w-[60ch] text-ui text-ink-muted">
      {partes.join(". ")}. O passo a passo de cada canal está em “Estado dos canais”, no fim da tela.
    </p>
  )
}
