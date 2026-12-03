import type { Meta, StoryObj } from "@storybook/nextjs-vite"

/*
 * Página de entrada do Storybook: as decisões da autora que valem para todo
 * componente (Emenda 5, 2026-11-03, em koru-site/ux/CRITERIOS-DE-SUCESSO.md)
 * e as decisões travadas (koru-site/ux/GOAL-META-69.md).
 */

const DECISOES = [
  ["Tipografia só Inter", "font-sans, font-serif, font-display e font-mono resolvem todos para Inter (lib/fonts.ts). Sem itálico.", "TIP-01", "Fundamentos/Tipografia"],
  ["Todo botão é redondo", "Pílula (rounded-full) ou círculo. Nunca quadrado ou retangular, em nenhum estado.", "FORM-01", "UI/Botões (todos)"],
  ["Todo componente com borda ou fundo tem cantos arredondados", "Raios de token: 6, 12, 24px ou pílula. Só faixas de largura total da página ficam retas; o sheet preso à borda arredonda os cantos livres.", "FORM-02", "Fundamentos/Raios"],
  ["Movimento leve e fluido", "Curvas de token (ease-out na entrada, saída mais curta), 150/200/300ms, só transform, opacidade e cor. Sob movimento reduzido ficam só opacidade e cor.", "MOV-01..03", "Fundamentos/Movimento"],
  ["Parcimônia", "Mostrar só o que a leitora precisa em cada momento: menos cliques, menos botões, menos números.", "UX-01", ""],
  ["O Storybook é a fonte da identidade", "Mudou um componente, muda a story dele na mesma mudança (e a galeria de botões, se for botão).", "SB-01", ""],
] as const

const TRAVADAS = [
  "Home do Figma 55:150; o Mundo é o primeiro slide.",
  "Nav Bíblia · Contos · Livro; o percurso começa pelo Mundo, com as 13 regras.",
  "Grafismo série Faixas; ícones só Phosphor.",
  "Contraste ≥ 7:1, texto alinhado à esquerda, mobile primeiro.",
  "Galeria fora do site. Nenhuma obra tem narração: \"Áudio em breve\", sem áudio inventado.",
  "Azuri e Onkweri são quadrúpedes com chifres: contato pela testa ou pelo focinho, nunca mãos.",
] as const

function Introducao() {
  return (
    <article className="flex max-w-3xl flex-col gap-10 py-4">
      <header className="flex flex-col gap-2">
        <h1 className="text-title font-extrabold">Korú · identidade</h1>
        <p className="text-ui">
          Componentes do site e do admin, com os estados que importam. A barra de cima tem a alternância
          <strong> Movimento: normal / reduzido</strong>.
        </p>
      </header>

      <section className="flex flex-col gap-4">
        <h2 className="text-obra font-bold">Decisões da autora (2026-11-03)</h2>
        <ol className="flex flex-col gap-3">
          {DECISOES.map(([titulo, texto, criterio, onde], i) => (
            <li key={titulo} className="flex flex-col gap-1 rounded-md border border-ink bg-mist-50 p-4">
              <p className="text-ui font-bold">
                {i + 1}. {titulo} <span className="font-normal">· {criterio}</span>
              </p>
              <p className="text-ui">{texto}</p>
              {onde && <p className="text-caption">Ver {onde}</p>}
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-obra font-bold">Decisões travadas</h2>
        <ul className="flex list-disc flex-col gap-1 pl-5 text-ui">
          {TRAVADAS.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-obra font-bold">Verificadores</h2>
        <p className="text-ui">
          Com o Storybook aberto: <code>node scripts/storybook-cobertura.mjs</code>, <code>storybook-verificar.mjs</code>,{" "}
          <code>storybook-cantos.mjs</code> e <code>storybook-forma.mjs</code> (com <code>--rotas</code> medem o site). Detalhes em
          stories/LEIA-ME.md.
        </p>
      </section>
    </article>
  )
}

const meta = { title: "Introdução", render: () => <Introducao />, parameters: { layout: "padded" } } satisfies Meta
export default meta
type Story = StoryObj<typeof meta>

export const Decisoes: Story = { name: "Decisões" }
