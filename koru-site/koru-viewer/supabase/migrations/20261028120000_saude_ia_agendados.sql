-- Korú · 007 · Saúde: falhas da IA e publicação agendada atrasada (ADM-04)
-- A linha de saúde cobre as 4 falhas do critério: banco (Supabase), IA das
-- perguntas, áudio e publicação agendada. Esta migração só acrescenta:
--   · 'ia' como tipo aceito em private.falhas (gravado por /api/koru-chat);
--   · 'falhas_ia' e 'agendados_atrasados' no retorno de public.saude_banco().
-- Atrasado = agendado com publish_at há mais de 15 min (o cron roda a cada 5).

alter table private.falhas drop constraint if exists falhas_tipo_check;
alter table private.falhas
  add constraint falhas_tipo_check check (tipo in ('ingestao', 'audio', 'csp', 'revalidacao', 'ia'));

create or replace function public.saude_banco()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'ultimo_keepalive', (select em from private.keepalive where id = 1),
    'ultima_publicacao', (select max(publicado_em) from public.documents_catalog),
    'falhas_ingestao', (select count(*) from private.falhas where tipo = 'ingestao' and em > now() - interval '24 hours'),
    'falhas_audio', (select count(*) from public.audio_tracks where estado = 'falhou' and updated_at > now() - interval '7 days'),
    'violacoes_csp', (select count(*) from private.falhas where tipo = 'csp' and em > now() - interval '24 hours'),
    'falhas_revalidacao', (select count(*) from private.falhas where tipo = 'revalidacao' and em > now() - interval '24 hours'),
    'falhas_ia', (select count(*) from private.falhas where tipo = 'ia' and em > now() - interval '24 hours'),
    'agendados_atrasados', (select count(*) from public.documents_catalog where estado = 'agendado' and publish_at < now() - interval '15 minutes'),
    'agora', now()
  )
$$;
revoke all on function public.saude_banco() from public, anon, authenticated;
grant execute on function public.saude_banco() to service_role;
