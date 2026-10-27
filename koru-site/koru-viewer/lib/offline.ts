/*
 * Modo de desenvolvimento sem Supabase (KORU_OFFLINE=1).
 *
 * O projeto Supabase antigo foi apagado e o novo ainda não tem chaves. Com
 * KORU_OFFLINE=1 o site roda só com o conteúdo local de content/:
 * - o proxy de login libera todas as rotas (leitor e admin);
 * - todo texto de content/ conta como publicado;
 * - chamadas ao Supabase devolvem dados vazios (ver lib/supabase/offline.ts).
 *
 * Guarda dura: NUNCA ativo em produção. `next build` e `next start` rodam com
 * NODE_ENV=production, então o modo só existe em `next dev`.
 * Só lido no servidor (a variável não tem prefixo NEXT_PUBLIC_).
 */
export function isOffline(): boolean {
  return process.env.NODE_ENV !== "production" && process.env.KORU_OFFLINE === "1"
}
