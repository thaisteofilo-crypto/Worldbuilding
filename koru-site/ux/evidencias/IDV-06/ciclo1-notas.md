# IDV-06 · ciclo 1 (visual-home, 2026-10-28)

- Troca pelo admin: `tests/e2e/identidade/slots-admin.spec.ts` reescrito para a tela atual
  (Arquivo → Banners → "Trocar/Enviar imagem" do espaço → arquivo). Resultado em
  `chromium-390_admin-slot.json`: **3 toques**, 8 espaços com alt editável, alt persiste após recarregar.
  Roda no `next dev` com KORU_OFFLINE=1 (sem sessão, grava na memória): não precisa de usuário do Supabase.
  Log: `ciclo1-e2e-slots-admin.txt`; tela: `ciclo1-chromium-390_admin-banners.png`.
- Slots e CLS (build de produção `.next/visual-home`, `nucleo.spec.ts -g IDV-06`):
  `/` e `/personagens/temiku` com CLS < 0,001 e alt em 100% das `<img>` nos dois projetos.
- **Pendente fora da área visual-home:** `/livro/01`, `/contos/amara` e `/mundo` têm CLS 0,009–0,053
  porque `components/mundo/dica-mundo.tsx` (frente mundo-heuristicas) monta no cliente, na 1ª visita,
  um parágrafo de 63px acima do título da leitura (`<p data-slot="dica-mundo">`), empurrando título e corpo.
  Não é o espaço de imagem (a capa `capa-leitura` tem altura fixa e não se move). Correção sugerida à frente
  dona: reservar a altura da dica no HTML do servidor ou mostrá-la abaixo da primeira dobra/sem empurrar.
  Em `/mundo` a 1440 há ainda um deslocamento de 23px do `site-container` ligado ao `CorpoAdiado`
  (PERF-02, trabalho da frente desempenho ainda não commitado).
