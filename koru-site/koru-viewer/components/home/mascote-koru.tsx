/*
 * Mascote de Korú (dez/26, pedido da autora; esboço). Forma: bonecos de
 * massinha arredondados, olhos de ponto, pés curtos (Downloads/93a32740…jpg),
 * com chifres ramificados de Azuri. Sem braços nem mãos (Azuri e Onkweri não
 * têm mãos, regra do mundo); só os pés aparecem embaixo do corpo.
 *
 * Matéria: meio translúcida e luminosa (refs cc354768, de56becb, 4c8c0e2e):
 * halo de luz em volta, núcleo claro que acende por dentro, borda que brilha,
 * contorno levemente desfocado, grão fino e bochechas pêssego difusas.
 *
 * Sem moldura: a criatura fica solta sobre o fundo (círculo removido a
 * pedido da autora, dez/26).
 *
 * Cor em degradê nas luzes de Korú: corpo lilás (Temu) descendo para o
 * azul-frio, chifres de Oru para Bomi Veh. Luz vinda de cima (o teto do
 * Akwu). Balança devagar (.mascote-respira, globals.css).
 */

import type * as React from "react"

import { cn } from "@/lib/utils"

const cor = (v: string, o = 1) => ({ stopColor: `var(${v})`, stopOpacity: o })

const CORPO =
  "M100 62 C140 62 162 98 164 146 C166 192 140 214 100 214 C60 214 34 192 36 146 C38 98 60 62 100 62Z"

const CHIFRES = [
  "M80 74 C74 54 70 38 62 18",
  "M70 44 C60 40 50 34 44 24",
  "M66 30 C68 22 72 16 78 12",
  "M120 74 C126 54 130 38 138 18",
  "M130 44 C140 40 150 34 156 24",
  "M134 30 C132 22 128 16 122 12",
]

export function MascoteKoru({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      {...props}
      viewBox="0 -30 200 290"
      role="img"
      aria-label="Mascote de Korú: uma criatura arredondada e translúcida, de chifres ramificados"
      className={cn("h-44 w-auto overflow-visible md:h-56", className)}
    >
      <defs>
        {/* Corpo: lilás em cima, azul-frio embaixo, meio transparente. */}
        <linearGradient id="mascote-corpo" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" style={cor("--color-temu", 0.78)} />
          <stop offset="100%" style={cor("--color-azulfrio", 0.82)} />
        </linearGradient>
        {/* Núcleo que acende por dentro. */}
        <radialGradient id="mascote-nucleo" cx="46%" cy="52%" r="55%">
          <stop offset="0%" stopColor="#fffdf6" stopOpacity="0.55" />
          <stop offset="45%" stopColor="#fbf6ff" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fbf6ff" stopOpacity="0" />
        </radialGradient>
        {/* Halo em volta, nas duas cores. */}
        <radialGradient id="mascote-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style={cor("--color-temu", 0.55)} />
          <stop offset="60%" style={cor("--color-azulfrio", 0.3)} />
          <stop offset="100%" style={cor("--color-azulfrio", 0)} />
        </radialGradient>
        <linearGradient id="mascote-chifre" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" style={cor("--color-oru", 0.8)} />
          <stop offset="100%" style={cor("--color-bomi", 0.7)} />
        </linearGradient>

        {/* Desfoque leve de contorno (a criatura não tem borda dura). */}
        <filter id="mascote-macio" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <filter id="mascote-brilho" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <filter id="mascote-difuso" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        {/* Grão fino só dentro da forma. */}
        <filter id="mascote-grao" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="7" result="ruido" />
          <feColorMatrix
            in="ruido"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.55 -0.18"
            result="pontos"
          />
          <feComposite in="pontos" in2="SourceGraphic" operator="in" />
        </filter>
        <clipPath id="mascote-recorte">
          <path d={CORPO} />
        </clipPath>
      </defs>

      {/* Halo de luz em volta e sombra difusa no chão. */}
      <ellipse cx="100" cy="150" rx="104" ry="104" fill="url(#mascote-halo)" filter="url(#mascote-brilho)" />
      <ellipse cx="100" cy="232" rx="56" ry="7" style={{ fill: "var(--color-azulfrio)" }} fillOpacity="0.25" filter="url(#mascote-difuso)" />

      {/* A criatura. Balança devagar. */}
      <g>
        <g className="mascote-respira">

          {/* Chifres: brilho difuso atrás, traço translúcido na frente. */}
          <g fill="none" strokeLinecap="round">
            <g stroke="url(#mascote-chifre)" strokeWidth="16" filter="url(#mascote-brilho)" strokeOpacity="0.6">
              {CHIFRES.map((d) => (
                <path key={`b${d}`} d={d} />
              ))}
            </g>
            <g stroke="url(#mascote-chifre)" strokeWidth="9" filter="url(#mascote-macio)">
              {CHIFRES.map((d) => (
                <path key={d} d={d} />
              ))}
            </g>
          </g>

          {/* Pés translúcidos. */}
          <g filter="url(#mascote-macio)" style={{ fill: "var(--color-azulfrio)" }} fillOpacity="0.7">
            <ellipse cx="74" cy="214" rx="20" ry="11" />
            <ellipse cx="126" cy="214" rx="20" ry="11" />
          </g>

          {/* Corpo: brilho difuso, matéria translúcida, núcleo aceso, borda clara, grão. */}
          <path d={CORPO} fill="url(#mascote-corpo)" filter="url(#mascote-brilho)" fillOpacity="0.9" />
          <g filter="url(#mascote-macio)">
            <path d={CORPO} fill="url(#mascote-corpo)" />
            <g clipPath="url(#mascote-recorte)">
              <ellipse cx="94" cy="150" rx="62" ry="64" fill="url(#mascote-nucleo)" />
              {/* Borda que brilha: traço claro desfocado preso por dentro. */}
              <path d={CORPO} fill="none" stroke="#fffdf6" strokeWidth="10" strokeOpacity="0.4" filter="url(#mascote-difuso)" />
            </g>
          </g>
          <rect x="30" y="56" width="140" height="164" clipPath="url(#mascote-recorte)" filter="url(#mascote-grao)" fill="#fff" />

          {/* Bochechas pêssego, difusas. */}
          <g filter="url(#mascote-difuso)" style={{ fill: "var(--color-bomi)" }} fillOpacity="0.7">
            <ellipse cx="68" cy="134" rx="11" ry="8" />
            <ellipse cx="132" cy="134" rx="11" ry="8" />
          </g>

          {/* Olhos de ponto, com brilho. */}
          <circle cx="84" cy="118" r="6" fill="#2a2320" />
          <circle cx="116" cy="118" r="6" fill="#2a2320" />
          <circle cx="86" cy="116" r="1.8" fill="#fff" />
          <circle cx="118" cy="116" r="1.8" fill="#fff" />
        </g>
      </g>
    </svg>
  )
}
