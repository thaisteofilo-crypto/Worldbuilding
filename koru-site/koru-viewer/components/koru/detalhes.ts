/*
 * `<details>` com abertura suave (MOV-02, receita 4.4 de 09-movimento.md).
 * O conteúdo (`::details-content`) anima a altura de 0 a `auto` com
 * `interpolate-size: allow-keywords`: abre em 200ms ease-in-out e fecha em
 * 150ms ease-out (saída mais curta). `content-visibility` com
 * `allow-discrete` segura o conteúdo visível até o fim do fechamento.
 * Navegador sem `::details-content` abre num salto (queda limpa).
 * Sob reduced-motion o globals.css limita as transições a opacidade e cor
 * em 150ms: a altura não anima, o conteúdo só aparece.
 */
export const DETALHES_SUAVE = [
  "[interpolate-size:allow-keywords]",
  "details-content:h-0 details-content:overflow-clip details-content:opacity-0",
  "details-content:transition-[height,opacity,content-visibility] details-content:[transition-behavior:allow-discrete]",
  "details-content:duration-150 details-content:ease-out",
  "open:details-content:h-auto open:details-content:opacity-100",
  "open:details-content:duration-200 open:details-content:ease-in-out",
].join(" ")
