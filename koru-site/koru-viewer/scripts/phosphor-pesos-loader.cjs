/*
 * PERF-03: cada ícone do @phosphor-icons/react traz os 6 pesos (thin, light,
 * regular, bold, fill, duotone) no mesmo módulo, e todos entram no JS do
 * cliente. O site só usa regular, bold (editor do Arquivo) e fill. Este
 * loader tira thin, light e duotone dos módulos `dist/defs/*` na build
 * webpack (next.config.mjs). Um ícone pedido com peso removido sai vazio:
 * para usar um desses pesos, tirar o nome de REMOVIDOS.
 */
const REMOVIDOS = ["thin", "light", "duotone"]
const ENTRADA = new RegExp(`\\n  \\[\\n    "(${REMOVIDOS.join("|")})",[\\s\\S]*?\\n  \\],?`, "g")

module.exports = function phosphorPesos(fonte) {
  return fonte.replace(ENTRADA, "")
}
