-- ════════════════════════════════════════════════════════════════════
-- R6 · ADM-13 · painel_origens: TODAS as origens do período (sem o corte
-- de 5 do painel_leitoras), para o admin juntar por rede (Instagram,
-- Substack, Google, Direto, Outros) em app/admin/_lib/leitoras.ts.
--
-- NÃO TESTADA NO BANCO (escrita em 2026-11-24 sem acesso ao Supabase).
-- Só leitura: reaproveita private.calc_origens (hoje) e private.mv_origens
-- (7d/30d) da migração 20261027120300_analytics.sql; não cria tabela nem
-- muda coleta. Se esta função não existir, o site cai nas 5 origens do
-- painel_leitoras (lib/data/audience.ts → getOrigensBrutas devolve null).
-- ════════════════════════════════════════════════════════════════════

create or replace function public.painel_origens(p_periodo text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_desde timestamptz;
begin
  if not private.pode_ler_painel() then
    raise exception 'acesso negado' using errcode = '42501';
  end if;
  v_desde := private.inicio_periodo(p_periodo);
  if v_desde is null then
    raise exception 'período inválido' using errcode = '22023';
  end if;

  if p_periodo = 'hoje' then
    return coalesce((
      select jsonb_agg(jsonb_build_object('origem', o.origem, 'visitas', o.visitas) order by o.visitas desc, o.origem)
      from private.calc_origens(v_desde) o
    ), '[]'::jsonb);
  end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('origem', o.origem, 'visitas', o.visitas) order by o.visitas desc, o.origem)
    from private.mv_origens o
    where o.periodo = p_periodo
  ), '[]'::jsonb);
end
$$;

-- Como painel_leitoras depois de 20261028140000_advisors.sql: só o servidor.
revoke all on function public.painel_origens(text) from public, anon, authenticated;
grant execute on function public.painel_origens(text) to service_role;
