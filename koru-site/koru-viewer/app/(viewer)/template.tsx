/*
 * Transição de página do leitor (P0): o template remonta a cada navegação e
 * aplica um fade de opacidade de 200ms (.page-fade em app/globals.css).
 * Sob prefers-reduced-motion a animação é zerada. Sem View Transitions API.
 */
export default function ViewerTemplate({ children }: { children: React.ReactNode }) {
  return <div className="page-fade">{children}</div>
}
