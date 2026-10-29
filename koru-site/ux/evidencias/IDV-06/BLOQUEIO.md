# IDV-06: o que falta para a nota 9 (ciclo 4, frente admin, 2026-10-28)

## Feito sem Supabase vivo

- Troca de ponta a ponta no `next dev` com `KORU_OFFLINE=1`: o admin envia a imagem do espaço em 3 toques (Arquivo → Banners → "Enviar imagem" → arquivo), escreve o alt, e o site mostra a imagem nova no espaço `slot-entrar` de `/entrar`. O `alt` é o que a autora escreveu, a proporção fica fixa em 2/1 e o CLS é 0. Depois o teste tira a imagem e o espaço volta ao placeholder.
  - Teste: `koru-viewer/tests/e2e/identidade/slots-admin.spec.ts`, caso "a troca no admin aparece no site".
  - Evidência: `ciclo4-chromium-390_ponta-a-ponta.json`, `ciclo4-chromium-1440_ponta-a-ponta.json` e os recortes `ciclo4-*_entrar-com-imagem.png`.
  - Como funciona: `lib/data/imagens-offline.ts` guarda os bytes enviados na memória do servidor. `app/api/admin/imagens` grava ali, e tanto `getImagem()` (leitor) quanto a prévia do admin leem dali. Em produção `isOffline()` é sempre falso, então esse caminho nunca roda.
- Continuam valendo os ciclos anteriores: 8 espaços com alt editável, alt que persiste depois de recarregar e CLS 0 nas aberturas.

## Ainda bloqueado: Supabase Storage real

O 9 pede que a troca passe pelo Storage, e isso precisa de:

1. Um projeto Supabase ativo (o gratuito pausa depois de cerca de 7 dias parado e só volta pelo dashboard), com o bucket público `banners` criado.
2. Uma sessão de admin: um usuário de teste com papel `admin`, criado com a service role e apagado no fim (`exigirAdmin` barra quem não é admin).
3. Rodar contra `next start` (produção) com as chaves em `.env.local`:
   `E2E_BASE_URL=http://localhost:<porta> npx playwright test slots-admin --project=chromium-390 --workers=1`
   usando o `storageState` da sessão de teste. O teste precisa usar uma chave descartável ou devolver a imagem original no fim (o "Desfazer" faz isso), porque o bucket `banners` é o do site público.
4. Conferir no Storage que a imagem anterior foi para `.arquivo/` e que `revalidatePublicSite()` atualizou `/entrar` (a imagem chega com `?v=<updated_at>`).

Esta frente não pode fazer isso: o Supabase não está vivo para ela e a regra proíbe mexer nos dados do site público sem a autora. Nota provável sem o Storage: 8,5 a 9, conforme o revisor aceite a memória do servidor como substituto do Storage.

## Atualização 2026-10-29 (frente admin, ciclo 3)

- Caminho reduzido para 3 toques a partir da entrada (`/admin` → Arquivo → Trocar → arquivo), medido nos 8 espaços: ver `admin-c3-notas.md`.
- Nova tentativa de Supabase vivo: DNS do host de `NEXT_PUBLIC_SUPABASE_URL` = ENOTFOUND. Storage real segue sem verificação.
