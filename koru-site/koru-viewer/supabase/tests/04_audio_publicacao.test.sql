-- AUD-03 (uma faixa publicada por documento), publicação agendada e limite do chat.
begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

insert into public.audio_tracks (slug, versao, caminho, estado, duracao)
  values ('contos/oruku', 1, 'contos/oruku/1.m4a', 'publicada', 120);
select throws_ok(
  $$insert into public.audio_tracks (slug, versao, caminho, estado, duracao)
    values ('contos/oruku', 2, 'contos/oruku/2.m4a', 'publicada', 121)$$,
  '23505', null, 'duas faixas publicadas para o mesmo documento violam a constraint');
select throws_ok(
  $$insert into public.audio_tracks (slug, versao, caminho) values ('contos/oruku', 3, 'public/media/x.mp3')$$,
  '23514', null, 'caminho de áudio sempre versionado <secao>/<doc>/<versao>.m4a');
select throws_ok(
  $$insert into public.audio_tracks (slug, versao, caminho, estado) values ('contos/oruku', 4, 'contos/oruku/4.m4a', 'publicada')$$,
  '23514', null, 'faixa publicada exige duração');

-- Publicação agendada: o que passou da hora entra no ar.
update public.documents_catalog set estado = 'agendado', publish_at = now() - interval '1 minute' where slug = 'contos/kairo';
update public.documents_catalog set estado = 'agendado', publish_at = now() + interval '1 day' where slug = 'contos/temiku';
select is(private.publicar_agendados(), 1, 'publica só o que passou da hora');
select is((select estado::text from public.documents_catalog where slug = 'contos/kairo'), 'no_ar', 'kairo entrou no ar');
select ok((select publicado_em is not null and publish_at is null from public.documents_catalog where slug = 'contos/kairo'), 'publicado_em marcado');
select is((select estado::text from public.documents_catalog where slug = 'contos/temiku'), 'agendado', 'temiku continua agendado');

-- Limite do chat: 20 chamadas em 10 min, a 21ª é barrada.
select is(
  (select count(*)::int from generate_series(1, 20) g where public.consumir_limite('teste:chat', 20, 600)),
  20, '20 chamadas passam');
select is(public.consumir_limite('teste:chat', 20, 600), false, 'a 21ª chamada é barrada');

-- Keep-alive.
select ok(public.registrar_keepalive() is not null, 'keep-alive registra');
select ok((public.saude_banco() ->> 'ultimo_keepalive') is not null, 'saúde lê o keep-alive');

select * from finish();
rollback;
