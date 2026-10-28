/*
 * Rotas varridas pelas auditorias transversais da P8 (A11Y, MOB-01, HEU-05).
 * Leitor: uma de cada tipo de tela, mais as globais. Admin: as 3 portas e
 * as telas de Arquivo.
 */

export const ROTAS_LEITOR = [
  "/",
  "/livro/01",
  "/livro/epilogo",
  "/contos/amara",
  "/contos/kairo",
  "/biblia/parte-01",
  "/biblia/glossario-de-koru",
  "/mundo",
  "/personagens/temiku",
  "/personagens/oruku",
  "/galeria",
  "/perguntas-ao-mundo",
  "/perguntas-ao-mundo/exemplo-luz",
  "/entrar",
  "/manutencao",
  "/nao-existe",
] as const

export const ROTAS_ADMIN = [
  "/admin",
  "/admin/texto/novo",
  "/admin/texto/livro/01",
  "/admin/leitoras",
  "/admin/leitoras/contos/amara?periodo=7d",
  "/admin/arquivo",
  "/admin/arquivo/imagens/capa",
  "/admin/arquivo/home",
  "/admin/arquivo/conversas",
  "/admin/arquivo/cadastros",
  "/admin/arquivo/configuracoes",
] as const

export const ROTAS_LEITURA = ["/livro/01", "/livro/epilogo", "/contos/amara", "/biblia/parte-01"] as const

export const TODAS = [...ROTAS_LEITOR, ...ROTAS_ADMIN] as const
