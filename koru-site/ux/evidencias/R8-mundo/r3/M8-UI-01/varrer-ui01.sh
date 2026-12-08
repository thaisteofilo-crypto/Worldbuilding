#!/bin/sh
# R8 r3 · M8-UI-01: cores literais, valores arbitrários novos, modo escuro e imagens novas no diff contra c9ad642.
cd "$(dirname "$0")/../../../../../koru-viewer"
echo "== data: $(date -Iseconds) · rodada R8-revisao-r3"
echo "== cores literais adicionadas fora do globals.css:"; git diff c9ad642 -U0 -- app components lib ':!app/globals.css' 2>/dev/null | grep '^+' | grep -E '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(|oklch\(' | grep -vE '^\+\s*(//|\*)' || echo "0"
echo "== text-[..px] adicionados:"; git diff c9ad642 -U0 -- app components lib 2>/dev/null | grep '^+' | grep -E 'text-\[[0-9.]+px\]' || echo "0"
echo "== dark: / prefers-color-scheme adicionados:"; git diff c9ad642 -U0 -- app components lib 2>/dev/null | grep '^+' | grep -cE 'dark:|prefers-color-scheme'
echo "== shadow/gradient adicionados (fora globals):"; git diff c9ad642 -U0 -- app components lib ':!app/globals.css' 2>/dev/null | grep '^+' | grep -E 'shadow-|gradient' || echo "0"
echo "== imagens novas (fora ux/evidencias):"; git status --porcelain --untracked-files=all -- . | grep -iE '\.(png|jpe?g|webp|avif|gif)$' || echo "0"
echo "== biblia-cards.tsx no disco:"; ls components/mundo/biblia-cards.tsx
echo "== imports de BibliaCards na /mundo:"; grep -c "BibliaCards" "app/(viewer)/mundo/page.tsx"
