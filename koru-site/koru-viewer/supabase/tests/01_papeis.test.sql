-- SUP-02 check 3: cada tabela × papel (anon, leitora A, leitora B, admin)
-- para SELECT, INSERT, UPDATE e DELETE. `npx supabase test db`
begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

-- ─── Preparação ──────────────────────────────────────────────────────
insert into auth.users (id, email, aud, role) values
  ('aaaaaaaa-0000-4000-8000-00000000000a', 'a@teste.koru', 'authenticated', 'authenticated'),
  ('bbbbbbbb-0000-4000-8000-00000000000b', 'b@teste.koru', 'authenticated', 'authenticated'),
  ('adadadad-0000-4000-8000-0000000000ad', 'admin@teste.koru', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'adadadad-0000-4000-8000-0000000000ad';
update public.documents_catalog set estado = 'rascunho' where slug = 'contos/kairo';
insert into public.reading_progress (user_id, slug, paragrafo, pct, atualizado_em) values
  ('aaaaaaaa-0000-4000-8000-00000000000a', 'contos/amara', 'p-3', 0.1, now() - interval '1 hour'),
  ('bbbbbbbb-0000-4000-8000-00000000000b', 'contos/amara', 'p-9', 0.4, now() - interval '1 hour');
insert into public.tasks (title) values ('tarefa de teste');
insert into public.admin_settings (key, value) values ('editor.teste', '1');
insert into public.koru_chat_conversations (session_id, messages, is_hidden) values ('s-teste', '[]', false);
insert into public.audio_tracks (slug, versao, caminho, estado, duracao) values
  ('contos/amara', 1, 'contos/amara/1.m4a', 'publicada', 60),
  ('contos/amara', 2, 'contos/amara/2.m4a', 'pronto', 61);
insert into public.sessions (id) values ('5e55e55e-0000-4000-8000-000000000001');

-- Executa SQL e devolve quantas linhas foram afetadas (0 = barrado pela RLS).
create function pg_temp.linhas(p_sql text) returns integer language plpgsql as $$
declare n integer;
begin
  execute p_sql;
  get diagnostics n = row_count;
  return n;
end $$;

create function pg_temp.como(p_papel text, p_uid uuid) returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claims',
    case when p_uid is null then json_build_object('role', p_papel)::text
         else json_build_object('sub', p_uid, 'role', p_papel)::text end, true);
  execute format('set local role %I', p_papel);
end $$;

-- ─── anon ────────────────────────────────────────────────────────────
select pg_temp.como('anon', null);
select is((select count(*)::int from public.documents_catalog where slug = 'contos/kairo'), 0, 'anon: não vê rascunho no catálogo');
select is((select count(*)::int from public.documents_catalog where slug = 'contos/amara'), 1, 'anon: vê texto no ar');
select throws_ok($$insert into public.documents_catalog (slug, secao, tipo, titulo, href, caminho, ordem, cor_a, cor_b)
  values ('contos/x', 'contos', 'conto', 'X', '/contos/x', 'contos/conto-x.md', 99, 'oru', 'temu')$$, '42501', null, 'anon: não cria no catálogo');
select is(pg_temp.linhas($$update public.documents_catalog set titulo = 'hack' where slug = 'contos/amara'$$), 0, 'anon: não altera catálogo');
select is(pg_temp.linhas($$delete from public.documents_catalog where slug = 'contos/amara'$$), 0, 'anon: não apaga catálogo');
select isnt((select count(*)::int from public.site_content), 0, 'anon: lê textos da home');
select throws_ok($$insert into public.site_content (key, value) values ('hero.hack', 'x')$$, '42501', null, 'anon: não grava na home');
select is(pg_temp.linhas($$update public.site_content set value = 'hack'$$), 0, 'anon: não altera a home');
select is(pg_temp.linhas($$delete from public.site_content$$), 0, 'anon: não apaga a home');
select isnt((select count(*)::int from public.characters), 0, 'anon: lê personagens');
select throws_ok($$insert into public.characters (slug, name) values ('hack', 'Hack')$$, '42501', null, 'anon: não cria personagem');
select is(pg_temp.linhas($$update public.characters set name = 'hack'$$), 0, 'anon: não altera personagem');
select is(pg_temp.linhas($$delete from public.characters$$), 0, 'anon: não apaga personagem');
select throws_ok($$insert into public.image_positions (key) values ('hack')$$, '42501', null, 'anon: não grava enquadramento');
select is(pg_temp.linhas($$update public.image_positions set x = 1$$), 0, 'anon: não altera enquadramento');
select is((select count(*)::int from public.tasks), 0, 'anon: não vê tarefas');
select throws_ok($$insert into public.tasks (title) values ('hack')$$, '42501', null, 'anon: não cria tarefa');
select is((select count(*)::int from public.admin_settings), 0, 'anon: não vê configurações');
select is((select count(*)::int from public.koru_chat_conversations), 0, 'anon: não lê conversas pela API');
select throws_ok($$insert into public.koru_chat_conversations (session_id) values ('x')$$, '42501', null, 'anon: não grava conversa pela API');
select is((select count(*)::int from public.audio_tracks where estado = 'publicada'), 1, 'anon: vê só a faixa publicada');
select is((select count(*)::int from public.audio_tracks where estado <> 'publicada'), 0, 'anon: não vê faixa não publicada');
select throws_ok($$insert into public.audio_tracks (slug, versao, caminho) values ('contos/amara', 9, 'contos/amara/9.m4a')$$, '42501', null, 'anon: não cria faixa');
select throws_ok($$select count(*) from public.reading_progress$$, '42501', null, 'anon: sem acesso a progresso');
select throws_ok($$select count(*) from public.profiles$$, '42501', null, 'anon: sem acesso a perfis');
select throws_ok($$select count(*) from public.sessions$$, '42501', null, 'anon: sem acesso a sessões');
select throws_ok($$select count(*) from public.events$$, '42501', null, 'anon: sem acesso a eventos');
select throws_ok($$select count(*) from private.mv_funil$$, '42501', null, 'anon: MV fora de alcance');
select throws_ok($$select public.painel_leitoras('7d')$$, '42501', null, 'anon: painel negado');
select lives_ok($$select public.registrar_keepalive()$$, 'anon: keep-alive funciona sem SECURITY DEFINER');
select throws_ok($$select count(*) from private.falhas$$, '42501', null, 'anon: keep-alive não abre o resto do schema private');
select throws_ok($$delete from private.keepalive$$, '42501', null, 'anon: não apaga o keep-alive');
reset role;

-- ─── leitora A ───────────────────────────────────────────────────────
select pg_temp.como('authenticated', 'aaaaaaaa-0000-4000-8000-00000000000a');
select is((select count(*)::int from public.reading_progress), 1, 'A: vê só o próprio progresso');
select is((select count(*)::int from public.reading_progress where user_id = 'bbbbbbbb-0000-4000-8000-00000000000b'), 0, 'A: não lê o progresso de B');
select lives_ok($$select public.salvar_progresso('contos/oruku', 'p-2', 0.05, now())$$, 'A: grava o próprio progresso');
select throws_ok($$insert into public.reading_progress (user_id, slug, paragrafo, atualizado_em)
  values ('bbbbbbbb-0000-4000-8000-00000000000b', 'contos/oruku', 'p-1', now())$$, '42501', null, 'A: não grava progresso em nome de B');
select is(pg_temp.linhas($$update public.reading_progress set pct = 1 where user_id = 'bbbbbbbb-0000-4000-8000-00000000000b'$$), 0, 'A: não altera progresso de B');
select is(pg_temp.linhas($$delete from public.reading_progress where user_id = 'bbbbbbbb-0000-4000-8000-00000000000b'$$), 0, 'A: não apaga progresso de B');
select is(pg_temp.linhas($$delete from public.reading_progress where user_id = 'aaaaaaaa-0000-4000-8000-00000000000a' and slug = 'contos/oruku'$$), 1, 'A: apaga o próprio progresso');
select is((select count(*)::int from public.profiles), 1, 'A: vê só o próprio perfil');
select is(pg_temp.linhas($$update public.profiles set analytics_opt_out = true where id = 'aaaaaaaa-0000-4000-8000-00000000000a'$$), 1, 'A: liga o próprio opt-out');
select throws_ok($$update public.profiles set role = 'admin' where id = 'aaaaaaaa-0000-4000-8000-00000000000a'$$, '42501', null, 'A: não se promove a admin');
select is(pg_temp.linhas($$update public.profiles set nome = 'hack' where id = 'bbbbbbbb-0000-4000-8000-00000000000b'$$), 0, 'A: não altera perfil de B');
select throws_ok($$delete from public.profiles where id = 'aaaaaaaa-0000-4000-8000-00000000000a'$$, '42501', null, 'A: não apaga perfil pela API');
select is((select count(*)::int from public.documents_catalog where slug = 'contos/kairo'), 0, 'A: não vê rascunho');
select is(pg_temp.linhas($$update public.documents_catalog set estado = 'no_ar' where slug = 'contos/kairo'$$), 0, 'A: não publica');
select throws_ok($$insert into public.site_content (key, value) values ('hero.hack', 'x')$$, '42501', null, 'A: não grava na home');
select throws_ok($$insert into public.characters (slug, name) values ('hack', 'Hack')$$, '42501', null, 'A: não cria personagem');
select is(pg_temp.linhas($$delete from public.characters$$), 0, 'A: não apaga personagem');
select is((select count(*)::int from public.tasks), 0, 'A: não vê tarefas');
select is(pg_temp.linhas($$update public.tasks set title = 'hack'$$), 0, 'A: não altera tarefas');
select is((select count(*)::int from public.admin_settings), 0, 'A: não vê configurações');
select is((select count(*)::int from public.koru_chat_conversations), 0, 'A: não lê conversas');
select is(pg_temp.linhas($$update public.koru_chat_conversations set is_hidden = false$$), 0, 'A: não modera conversas');
select is((select count(*)::int from public.audio_tracks where estado <> 'publicada'), 0, 'A: não vê faixa não publicada');
select is(pg_temp.linhas($$update public.audio_tracks set estado = 'publicada' where versao = 2$$), 0, 'A: não publica áudio');
select is((select count(*)::int from public.sessions), 0, 'A: não lê sessões');
select is((select count(*)::int from public.events), 0, 'A: não lê eventos');
select throws_ok($$insert into public.events (event_id, em, session_id, leitora, nome) values (gen_random_uuid(), now(), gen_random_uuid(), 'x', 'page_viewed')$$, '42501', null, 'A: não grava evento direto');
select throws_ok($$select count(*) from private.mv_resumo$$, '42501', null, 'A: MV fora de alcance');
select throws_ok($$select public.painel_leitoras('7d')$$, '42501', null, 'A: painel negado');
reset role;

-- ─── leitora B ───────────────────────────────────────────────────────
select pg_temp.como('authenticated', 'bbbbbbbb-0000-4000-8000-00000000000b');
select is((select count(*)::int from public.reading_progress where user_id = 'aaaaaaaa-0000-4000-8000-00000000000a'), 0, 'B: não lê o progresso da leitora A');
select is((select paragrafo from public.reading_progress where slug = 'contos/amara'), 'p-9', 'B: lê o próprio progresso');
select lives_ok($$select public.salvar_progresso('contos/amara', 'p-1', 0.01, now() - interval '2 hours')$$, 'B: grava progresso antigo');
select is((select paragrafo from public.reading_progress where slug = 'contos/amara'), 'p-9', 'B: o mais recente vence (antigo não sobrescreve)');
select lives_ok($$select public.salvar_progresso('contos/amara', 'p-12', 0.5, now(), 30)$$, 'B: grava progresso novo');
select is((select paragrafo from public.reading_progress where slug = 'contos/amara'), 'p-12', 'B: o novo substitui');
select is((select count(*)::int from public.profiles where id = 'aaaaaaaa-0000-4000-8000-00000000000a'), 0, 'B: não vê perfil de A');
select is(pg_temp.linhas($$delete from public.audio_tracks$$), 0, 'B: não apaga áudio');
select is(pg_temp.linhas($$delete from public.image_positions$$), 0, 'B: não apaga enquadramento');
select is(pg_temp.linhas($$delete from public.site_content$$), 0, 'B: não apaga a home');
select is(pg_temp.linhas($$delete from public.admin_settings$$), 0, 'B: não apaga configurações');
select is(pg_temp.linhas($$delete from public.koru_chat_conversations$$), 0, 'B: não apaga conversas');
select is(pg_temp.linhas($$delete from public.tasks$$), 0, 'B: não apaga tarefas');
reset role;

-- ─── admin ───────────────────────────────────────────────────────────
select pg_temp.como('authenticated', 'adadadad-0000-4000-8000-0000000000ad');
select is((select count(*)::int from public.documents_catalog), 34, 'admin: vê todo o catálogo, inclusive rascunho');
select is(pg_temp.linhas($$update public.documents_catalog set estado = 'agendado', publish_at = now() + interval '1 day' where slug = 'contos/kairo'$$), 1, 'admin: agenda');
select lives_ok($$insert into public.site_content (key, value) values ('home.teste', 'x')$$, 'admin: grava na home');
select is(pg_temp.linhas($$update public.site_content set value = 'y' where key = 'home.teste'$$), 1, 'admin: altera a home');
select is(pg_temp.linhas($$delete from public.site_content where key = 'home.teste'$$), 1, 'admin: apaga da home');
select lives_ok($$insert into public.characters (slug, name) values ('teste-admin', 'Teste')$$, 'admin: cria personagem');
select is(pg_temp.linhas($$delete from public.characters where slug = 'teste-admin'$$), 1, 'admin: apaga personagem');
select lives_ok($$insert into public.image_positions (key) values ('teste')$$, 'admin: grava enquadramento');
select is((select count(*)::int from public.tasks), 1, 'admin: lê tarefas');
select is(pg_temp.linhas($$update public.tasks set status = 'done'$$), 1, 'admin: altera tarefa');
select is((select count(*)::int from public.admin_settings), 1, 'admin: lê configurações');
select is((select count(*)::int from public.koru_chat_conversations where session_id = 's-teste'), 1, 'admin: lê conversas');
select is(pg_temp.linhas($$update public.koru_chat_conversations set is_hidden = true where session_id = 's-teste'$$), 1, 'admin: modera');
select is((select count(*)::int from public.audio_tracks), 2, 'admin: vê todas as faixas');
select lives_ok($$select public.publicar_audio((select id from public.audio_tracks where versao = 2))$$, 'admin: publica nova versão');
select is((select versao from public.audio_tracks where estado = 'publicada'), 2, 'admin: a nova versão substitui a anterior');
select is((select count(*)::int from public.reading_progress), 0, 'admin: progresso das leitoras não aparece pela API');
select isnt((select count(*)::int from public.profiles), 1, 'admin: lê os perfis');
select isnt((select count(*)::int from public.sessions), 0, 'admin: lê sessões');
select throws_ok($$select public.painel_leitoras('7d')$$, '42501', null, 'admin: painel só pelo servidor (service role), nunca pela API');
select throws_ok($$update public.profiles set role = 'leitora' where id = 'aaaaaaaa-0000-4000-8000-00000000000a'$$, '42501', null, 'admin: papel só muda pelo banco, nunca pela API');
reset role;

select * from finish();
rollback;
