/*
 * Cores das peças sociais (P7, SOC-01).
 *
 * GERADO por scripts/gerar-cores.mjs a partir do @theme de app/globals.css
 * (fonte única de cor, IDV-08). Não editar à mão: mude o @theme e rode
 * `npm run cores`. `next/og` (Satori + resvg) não resolve var(--color-*).
 *
 * EXCEÇÃO UI-02 (aceita na revisão R6): é o único arquivo fora de
 * app/globals.css com cor literal. Não é cor nova: é a cópia gerada dos
 * tokens do @theme para o renderizador de imagens, que não lê CSS. Nenhum
 * componente da interface pinta com estes valores: servem a quem não lê
 * CSS (imagens do /og, grafismos em SVG gerados no servidor, theme-color).
 */

export const HEX = {
  jan: "#9ec4ba",
  fev: "#b5373a",
  mar: "#e0563b",
  abr: "#b3a0c8",
  mai: "#1e8b45",
  jun: "#eadfd0",
  jul: "#a8977f",
  ago: "#0b86bf",
  set: "#c27f2e",
  out: "#dcd77f",
  nov: "#7d6058",
  dez: "#d99c97",
  paper: "#f6f0e4",
  ink: "#2a2420",
  "ink-soft": "#2a2420",
  "sobre-imagem": "#fff",
  "mist-50": "#f0e8da",
  "mist-100": "#eadfd0",
  "mist-200": "#dccdb9",
  destaque: "#b5373a",
  selecao: "#dcd77f",
  "ink-muted": "#7d6058",
  coral: "#b5373a",
  pinho: "#9ec4ba",
  amarelo: "#dcd77f",
  "rosa-palido": "#eadfd0",
  petroleo: "#9ec4ba",
  azul: "#a8977f",
  oru: "#c27f2e",
  temu: "#b3a0c8",
  bomi: "#d99c97",
  solido: "#7d6058",
  azulfrio: "#9ec4ba",
} as const
