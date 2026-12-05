"use client"

import * as React from "react"

import { enLabels } from "@/lib/labels-en"

/*
 * Textos que os componentes geram sozinhos (rótulos acessíveis, estados).
 * Prioridade: prop do componente (closeLabel, loadingLabel...) >
 * LabelsProvider > ptBR.
 *
 * Para acrescentar uma chave: escreva no bloco da sua família, sem reordenar
 * os outros. O tipo Labels é derivado de ptBR, então outra língua precisa
 * trazer as mesmas chaves (ver labels-en.ts).
 *
 * Idioma: `<LabelsProvider locale="en">` ou `<LabelsProvider labels={enLabels}>`.
 * Sem nada, vale pt-BR.
 */
export const ptBR = {
  /** Locale de datas e números (calendar, chart, formatação). */
  locale: "pt-BR",

  // base
  close: "Fechar",
  remove: "Remover",
  loading: "Carregando",
  previous: "Anterior",
  next: "Próximo",
  more: "Mais",
  search: "Buscar",
  empty: "Nada por aqui",
  currentPage: "Página atual",
  menu: "Menu",
  open: "Abrir",
  back: "Voltar",
  required: "Obrigatório",
  optional: "Opcional",
  error: "Algo deu errado",

  // actions-forms
  openOptions: "Abrir opções",
  clearSelection: "Limpar seleção",
  previousMonth: "Mês anterior",
  nextMonth: "Próximo mês",
  uploadFiles: "Carregar arquivos",
  uploadedFiles: "Arquivos carregados",
  viewAllFiles: "Ver todos",
  sliderValue: "Valor",
  sliderHandle: "alça",
  commentPlaceholder: "Deixe seu comentário",
  sendComment: "Enviar comentário",
  moreOptions: "Mais opções",
  uploadFile: "Fazer upload de arquivo",
  askAI: "Pedir ajuda para IA",
  emoji: "Emoji",

  // overlays
  closeSearch: "Fechar busca",
  noResults: "Nenhum resultado encontrado.",
  searchDescription: "Buscar páginas e comandos.",

  // navigation-layout
  breadcrumb: "Trilha de navegação",
  breadcrumbFull: "Trilha completa",
  showFullTrail: "Mostrar a trilha completa",
  showHiddenLevels: "Mostrar os níveis ocultos",
  pagination: "Paginação",
  previousPage: "Ir para a página anterior",
  nextPage: "Ir para a próxima página",
  nextPageShort: "Próxima",
  morePages: "Mais páginas",
  openMenu: "Abrir menu",
  mainNavigation: "Navegação principal.",
  toggleSidebar: "Alternar barra lateral",

  // data-display
  shortWords: "ou|e|a|o|à|é|se|de|do|da|no|na|em|um|por|que|os|as|ao|às|dos|das|nos|nas|uns|com",
  previousSlide: "Slide anterior",
  nextSlide: "Próximo slide",
  slides: "Slides",
  goToSlide: "Ir para o slide",
  carousel: "carrossel",
  slide: "slide",
  table: "Tabela",
  progress: "Progresso",
  tableView: "Exibição",
  tableColumns: "Colunas",
  tableDensity: "Densidade",
  tableComfortable: "Confortável",
  tableCompact: "Compacta",
  tableSelectAll: "Selecionar todas as linhas da página",
  tableSelectRow: "Selecionar linha",
  /** "{count}" vira o número de linhas marcadas. */
  tableSelected: "{count} selecionadas",
  tableRowsPerPage: "Linhas por página",
  /** "{from}", "{to}" e "{total}" viram números. */
  tableRange: "{from}–{to} de {total}",
  tableAll: "Todos",
  tableClearFilters: "Limpar filtros",

  // feedback
  undo: "Desfazer",
  retry: "Tentar de novo",
  notices: "Avisos",
  unread: "Não lida",
  unreadCount: "{count} não lidas",
  /** Contador numa aba (TabsCount), lido pelo leitor de tela. */
  tabsCount: "{count} itens",
  yesterday: "Ontem",
  markAllRead: "Marcar como lidas",
  clearAll: "Concluir todas",
  viewAll: "Ver tudo",
  notificationsGeneral: "Geral",
  notificationsInbox: "Amigos",

  // forms
  steps: "Etapas",
  stepOf: "Etapa {current} de {total}",
  stepDone: "concluída",
  stepPending: "tem pendência",
  pickDate: "Escolher data",
  pickDateRange: "Escolher período",
  dropFiles: "Arraste para cá ou",
  chooseFiles: "Escolher arquivos",
  fileSizeLimit: "até {max} cada",
  fileTooLarge: "{name} passa de {max}.",
  scaleMiddle: "No meio",
  scaleLevels: "Um pouco|Bem|Totalmente",
  scaleHint: "Toque no ponto mais perto da marca",
  rankOrder: "Sua ordem",
  rankLimit: "Escolha até {count}. Desmarque uma para trocar.",
  moveUp: "Subir",
  moveDown: "Descer",
  wordN: "Palavra {index}",
  addLink: "Adicionar link",
  linkNote: "O que chama atenção aqui?",
  removeItem: "Remover {index}",
  like: "Gostei",
  dislike: "Não combina",
  avoid: "Evitar",
  liked: "Gostou",
  other: "Outro",
  otherWhich: "Qual?",
  chosenOf: "{count} de {max} escolhidas",
  chooseMax: "Escolha no máximo {count}. Desmarque uma para trocar.",
  examplePrefix: "Ex.: {text}",

  // questionnaire
  unknown: "Ainda não sei",
  unknownAnswer: "Ainda não sabe",
  unknownNote: "Marcada como “ainda não sei”. A gente considera isso na proposta.",
  answered: "Respondida",
  noAnswer: "Sem resposta",
  requiredAnswer: "Responda esta para seguir. Se ainda não souber, escreva o que imagina.",
  invalidEmail: "Confira o e-mail. Falta algo no endereço.",
  invalidUrl: "Confira o link. Ele precisa começar com http.",
  missingOne: "Falta 1 resposta obrigatória nesta etapa.",
  missingMany: "Faltam {count} respostas obrigatórias nesta etapa.",
  saving: "Salvando…",
  savedAt: "Salvo às {time}",
  saveFailed: "Não salvou. Tentar de novo",
  autosaves: "Salva sozinho",
  continue: "Continuar",
  review: "Revisão",
  reviewAndSend: "Revisar e enviar",
  stepMinutes: "Etapa {step} · cerca de {minutes} min",
  answeredOf: "{count} de {total} respondidas",
  edit: "Editar",
  answer: "Responder",
  submit: "Enviar",
  answersProgress: "Respostas",
  jumpToStep: "Pule para qualquer etapa. Nada se perde.",
  requiredMissing: "{count} obrigatória(s) sem resposta",
  requiredQuestion: "Obrigatória",
  aboutMinutes: "Cerca de {minutes} minutos",
  stepCount: "{count} etapas",
  stepCountOne: "1 etapa",
  autosavesNote: "As respostas ficam guardadas a cada mudança.",
  whatWeAsk: "O que vamos perguntar",
  missingTitle: "Ainda faltam respostas obrigatórias",
  sendAnswers: "Enviar respostas",
  sendLocked: "O envio libera quando as obrigatórias estiverem respondidas.",
  received: "Respostas recebidas",
  resumeHere: "Continuar de onde parei",
  resumeNote: "Você já começou neste aparelho.",
  start: "Começar",
  lastStep: "Última etapa",
  reviewTitle: "Revise antes de enviar",
  allGood: "Tudo certo?",
}

export type Labels = { [K in keyof typeof ptBR]: string }
export type LabelKey = keyof Labels

/** Idiomas prontos. Para outro idioma, passe um objeto Labels em `labels`. */
export type LabelsLocale = "pt-BR" | "en"

export const labelsByLocale: Record<LabelsLocale, Labels> = {
  "pt-BR": ptBR,
  en: enLabels,
}

export { enLabels }

const LabelsContext = React.createContext<Labels>(ptBR)

export type LabelsProviderProps = {
  /** Idioma pronto ("pt-BR" ou "en"). Sem ele, herda do provider acima (padrão ptBR). */
  locale?: LabelsLocale
  /** Sobrescreve só as chaves informadas; o resto vem do locale (ou do provider acima). */
  labels?: Partial<Labels>
  children: React.ReactNode
}

export function LabelsProvider({ locale, labels, children }: LabelsProviderProps) {
  const parent = React.useContext(LabelsContext)
  const value = React.useMemo(
    () => ({ ...(locale ? labelsByLocale[locale] : parent), ...labels }),
    [parent, locale, labels]
  )
  return <LabelsContext.Provider value={value}>{children}</LabelsContext.Provider>
}

/** Textos ativos (LabelsProvider mais próximo, ou ptBR). */
export function useLabels(): Labels {
  return React.useContext(LabelsContext)
}
