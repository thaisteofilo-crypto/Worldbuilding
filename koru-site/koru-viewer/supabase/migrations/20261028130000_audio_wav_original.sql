-- AUD-04 (ciclo 2): navegador sem codificador AAC envia o original.
-- WAV passa a ser aceito em audio_tracks (o bucket já aceita audio/wav).
alter table public.audio_tracks drop constraint if exists audio_tracks_mime_check;
alter table public.audio_tracks
  add constraint audio_tracks_mime_check
  check (mime in ('audio/mp4', 'audio/mpeg', 'audio/aac', 'audio/wav'));
alter table public.audio_tracks drop constraint if exists audio_tracks_caminho_check;
alter table public.audio_tracks
  add constraint audio_tracks_caminho_check
  check (caminho ~ '^(livro|contos|biblia)/[a-z0-9-]+/[0-9]+\.(m4a|mp3|aac|wav)$');
