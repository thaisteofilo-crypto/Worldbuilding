-- ANL-03 (base de dados): painel "Leitoras" contra o seed-teste e contra
-- queries independentes. Só roda com supabase/seed-teste.sql aplicado.
begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

select set_config('request.jwt.claims', '{"role":"service_role"}', true);

-- Números do seed (tests/e2e/dados/seed-esperado.json).
select is((public.painel_leitoras('7d') ->> 'entraram')::int, 20, '7d: entraram');
select is((public.painel_leitoras('7d') ->> 'leram')::int, 15, '7d: leram');
select is((public.painel_leitoras('7d') ->> 'terminaram')::int, 6, '7d: terminaram');
select is((public.painel_leitoras('7d') ->> 'voltaram')::int, 20, '7d: voltaram');
select is((public.painel_leitoras('30d') ->> 'leram')::int, 18, '30d: leram');
select is((public.painel_leitoras('30d') ->> 'terminaram')::int, 8, '30d: terminaram');
select is((public.painel_leitoras('hoje') ->> 'entraram')::int, 3, 'hoje: entraram');
select is((public.painel_leitoras('hoje') ->> 'voltaram')::int, 3, 'hoje: voltaram');
select is(
  (select o from jsonb_array_elements(public.painel_leitoras('7d') -> 'obras') o where o ->> 'slug' = 'contos/amara'),
  '{"slug":"contos/amara","abriram":20,"comecaram":15,"metade":10,"terminaram":6,"ouviram":4}'::jsonb,
  '7d: funil de contos/amara');
select is(
  public.painel_leitoras('30d') -> 'origens',
  '[{"origem":"instagram","visitas":18},{"origem":"direto","visitas":15},{"origem":"google.com","visitas":10}]'::jsonb,
  '30d: origens');
select is(
  public.painel_abandono('contos/amara', '7d'),
  '[{"paragrafo":10,"pararam":2},{"paragrafo":20,"pararam":2},{"paragrafo":30,"pararam":2}]'::jsonb,
  '7d: onde param em contos/amara');

-- Mesmos números por queries independentes, direto nos eventos.
select is(
  (public.painel_leitoras('7d') ->> 'terminaram')::bigint,
  (select count(distinct leitora) from public.events where nome = 'reading_completed' and em >= now() - interval '7 days'),
  '7d: terminaram = query independente');
select is(
  (public.painel_leitoras('30d') ->> 'entraram')::bigint,
  (select count(distinct leitora) from public.events where nome = 'page_viewed' and em >= now() - interval '30 days'),
  '30d: entraram = query independente');

-- "Hoje" lê os brutos: um evento novo aparece na hora.
select public.ingest_events(('{"id":"5e55e55e-0000-4000-8000-0000000000c1","visitante":"' || repeat('c', 64) || '"}')::jsonb,
  '[{"event_id":"e0000000-0000-4000-8000-0000000000c1","nome":"page_viewed","slug":"livro/01"}]');
select is((public.painel_leitoras('hoje') ->> 'entraram')::int, 4, 'hoje: evento novo aparece sem esperar o refresh');

-- Refresh das MVs roda (o job de hora em hora).
select lives_ok('select private.atualizar_paineis()', 'refresh concorrente das MVs');

select * from finish();
rollback;
