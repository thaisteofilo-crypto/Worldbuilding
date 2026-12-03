# Skill: Design System Korú

O design system oficial do Korú agora vive em `design-system/` na raiz do projeto.

**Fonte autoritativa:** `design-system/CLAUDE.md` (ler antes de criar ou modificar qualquer componente).

---

## Identidade visual do SITE (koru-viewer) — atualizada 2026-11-24

Fonte autoritativa do site: `koru-site/koru-viewer/app/globals.css` (`@theme static`) e `lib/fonts.ts`. Se este resumo divergir, vale o código.

| Item | Valor |
|---|---|
| Fundo (paper) | `#F6F0E4` |
| Texto (ink) | `#2A2420` |
| Areia (mist-100, jun) | `#EADFD0`: cartões, imagens, botão secundário |
| Hover do botão principal (destaque, fev) | `#B5373A` |
| Seleção de texto (selecao, out) | `#DCD77F` |
| Paleta do calendário | jan `#9EC4BA` · fev `#B5373A` · mar `#E0563B` · abr `#B3A0C8` · mai `#1E8B45` · jun `#EADFD0` · jul `#A8977F` · ago `#0B86BF` · set `#C27F2E` · out `#DCD77F` · nov `#7D6058` · dez `#D99C97` |
| Restrição | mar, mai e ago só na faixa dos 12 meses do topo (`components/nav/faixa-meses.tsx`), nunca atrás de texto |
| Títulos | Inter Tight, peso 300 (`font-display font-light`) |
| Texto e interface | Hanken Grotesk (`font-sans` / `font-serif`) |
| Botões | sempre pílula (`rounded-full`), 3 variantes: primaria, secundaria, segmentado |
| Modo | só claro |
| Cor literal | só em `app/globals.css`; componentes usam classes de token (`bg-paper`, `text-ink`...) |

O `design-system/` descrito abaixo é um projeto paralelo (teal, light/dark) e NÃO é a identidade atual do site.

---

## Stack

React 19 · Vite 8 · TypeScript 6 · Tailwind v4 (sem config file, tokens via `@theme {}` em `src/index.css`) · shadcn/ui com `@base-ui/react` (não Radix) · Storybook 10.4 · Framer Motion 12 · Lucide React · CVA

```
cd design-system
npm run storybook   → http://localhost:6006
npm run dev         → http://localhost:5173
```

## Stage para testar no contexto Korú

Existe um `stage/` na raiz que monta páginas com conteúdo Korú usando os componentes do DS — útil pra validar a aparência antes de migrar o site.

```
cd stage
npm install
npm run dev         → http://localhost:5180
```

Hoje o stage consome o source do DS via alias (`vite.config.ts` → `design-system` aponta para `../design-system/src/index.ts`). Isso porque o `dist/index.js` do DS tem chamadas `require("react")` herdadas de dep CJS — bug do build, ainda a corrigir.

---

## O que está pronto

- 20+ componentes UI (`src/components/ui/`): Button, Badge, Card, GlassCard, Input, Select, Checkbox, Switch, Slider, Tabs, Accordion, Dialog, Sheet, Popover, Tooltip, DropdownMenu, Avatar, Table, Progress, Skeleton, Sonner, etc.
- 7 section blocks (`src/components/sections/`): Hero, Feature, Stats, Pricing, CTA, Testimonial, FAQ — todos com variantes light/dark
- Foundations no Storybook: Colors, Typography, Tokens, Icons (80+ Lucide)
- Tokens HSL para Tailwind em `src/index.css` (light em `:root`, dark em `@media (prefers-color-scheme: dark)`)

---

## Regras críticas

1. **`data-orientation` no base-ui** — usar `data-[orientation=horizontal]:*`, nunca `data-horizontal:*`. Afeta Slider, Separator, Tabs, ScrollArea, ToggleGroup.
2. **Button com `render={<a>}`** exige `nativeButton={false}`.
3. **Select** precisa de `<Label htmlFor>` para acessibilidade.
4. **Tailwind v4 sem config file** — tokens vivem em `@theme {}` dentro de `src/index.css`.
5. **Botões são sempre pill** (`rounded-full`).
6. **Não usar** `#000`, `#fff`, `bg-black`, `bg-white` — sempre tons da marca.

---

## Migração do koru-site

O site `koru-site/koru-viewer/` ainda usa o design system antigo (OKLCH dark-fixo). A migração para o novo sistema (teal + Tailwind v4 + light/dark) está pendente.

Quando migrar:
- Trocar tokens OKLCH em `koru-site/koru-viewer/app/globals.css` pelos tokens HSL do novo design system
- Substituir componentes locais pelos do `design-system/`
- Habilitar light mode (hoje é dark-only no viewer)

Detalhes completos: `design-system/CLAUDE.md`.
