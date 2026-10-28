-- ANL-03: as views materializadas do painel "Leitoras" e as funções que as
-- leem são negadas para anon e para leitora autenticada sem papel de admin.
-- Só a admin (e o service_role do servidor) lê os números.
begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

insert into auth.users (id, email, aud, role) values
  ('cccccccc-0000-4000-8000-00000000000c', 'leitora-anl03@teste.koru', 'authenticated', 'authenticated'),
  ('dddddddd-0000-4000-8000-0000000000dd', 'admin-anl03@teste.koru', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'dddddddd-0000-4000-8000-0000000000dd';

create function pg_temp.como(p_papel text, p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    case when p_uid is null then json_build_object('role', p_papel)::text
         else json_build_object('sub', p_uid, 'role', p_papel)::text end, true);
  execute format('set local role %I', p_papel);
end $$;

-- ─── anon ────────────────────────────────────────────────────────────
select pg_temp.como('anon', null);
select throws_ok($$select * from private.mv_resumo$$, '42501', null, 'anon: mv_resumo negada');
select throws_ok($$select * from private.mv_funil$$, '42501', null, 'anon: mv_funil negada');
select throws_ok($$select * from private.mv_origens$$, '42501', null, 'anon: mv_origens negada');
select throws_ok($$select * from private.mv_abandono$$, '42501', null, 'anon: mv_abandono negada');
select throws_ok($$select public.painel_leitoras('7d')$$, '42501', null, 'anon: painel_leitoras negado');
select throws_ok($$select public.painel_abandono('contos/amara', '7d')$$, '42501', null, 'anon: painel_abandono negado');
reset role;

-- ─── leitora autenticada, sem papel de admin ─────────────────────────
select pg_temp.como('authenticated', 'cccccccc-0000-4000-8000-00000000000c');
select throws_ok($$select * from private.mv_resumo$$, '42501', null, 'leitora: mv_resumo negada');
select throws_ok($$select * from private.mv_funil$$, '42501', null, 'leitora: mv_funil negada');
select throws_ok($$select * from private.mv_origens$$, '42501', null, 'leitora: mv_origens negada');
select throws_ok($$select * from private.mv_abandono$$, '42501', null, 'leitora: mv_abandono negada');
select throws_ok($$select public.painel_leitoras('7d')$$, '42501', null, 'leitora: painel_leitoras negado');
select throws_ok($$select public.painel_abandono('contos/amara', '7d')$$, '42501', null, 'leitora: painel_abandono negado');
reset role;

-- ─── admin logada no navegador: também negada (desde 20261028140000_advisors)
-- O painel só é lido pelo servidor, com service_role, depois de requireAdmin().
select pg_temp.como('authenticated', 'dddddddd-0000-4000-8000-0000000000dd');
select throws_ok($$select public.painel_leitoras('7d')$$, '42501', null, 'admin no navegador: painel_leitoras negado (só servidor)');
select throws_ok($$select * from private.mv_resumo$$, '42501', null, 'admin no navegador: MV direta negada');
reset role;

-- ─── servidor (service_role, depois de requireAdmin): lê ─────────────
select pg_temp.como('service_role', null);
select lives_ok($$select public.painel_leitoras('7d')$$, 'service_role: painel_leitoras liberado');
select lives_ok($$select public.painel_abandono('contos/amara', '7d')$$, 'service_role: painel_abandono liberado');
reset role;

select * from finish();
rollback;
