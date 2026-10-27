-- ════════════════════════════════════════════════════════════════════
-- Korú · 005 · Buckets e policies de Storage (SUP-02, AUD-03)
-- Imagens: leitura pública, escrita só admin. Áudio: privado, só admin
-- envia e apaga; leitoras ouvem por signed URL gerada no servidor.
-- Nenhum arquivo de áudio é sobrescrito (sem policy de update em audio).
-- ════════════════════════════════════════════════════════════════════

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('banners', 'banners', true, 52428800,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']),
  ('card-images', 'card-images', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('characters', 'characters', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('gallery', 'gallery', true, 20971520,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/json']),
  ('audio', 'audio', false, 209715200,
    array['audio/mp4', 'audio/x-m4a', 'audio/m4a', 'audio/aac', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/wave'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- ─── Imagens (banners, card-images, characters, gallery) ──────────────
create policy "arquivos: imagens públicas, áudio só admin"
  on storage.objects for select to anon, authenticated
  using (bucket_id in ('banners', 'card-images', 'characters', 'gallery')
         or (bucket_id = 'audio' and (select private.is_admin())));

create policy "imagens e áudio: admin envia"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('banners', 'card-images', 'characters', 'gallery', 'audio')
              and (select private.is_admin()));

-- Áudio fica fora do update: caminho versionado, nunca sobrescrito.
create policy "imagens: admin substitui"
  on storage.objects for update to authenticated
  using (bucket_id in ('banners', 'card-images', 'characters', 'gallery') and (select private.is_admin()))
  with check (bucket_id in ('banners', 'card-images', 'characters', 'gallery') and (select private.is_admin()));

create policy "imagens e áudio: admin apaga"
  on storage.objects for delete to authenticated
  using (bucket_id in ('banners', 'card-images', 'characters', 'gallery', 'audio')
         and (select private.is_admin()));
