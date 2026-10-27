-- SUP-02 (buckets × papel) e AUD-03 (áudio privado, nunca sobrescrito).
begin;
create extension if not exists pgtap with schema extensions;
select * from no_plan();

insert into auth.users (id, email, aud, role) values
  ('aaaaaaaa-0000-4000-8000-00000000000a', 'a@teste.koru', 'authenticated', 'authenticated'),
  ('adadadad-0000-4000-8000-0000000000ad', 'admin@teste.koru', 'authenticated', 'authenticated');
update public.profiles set role = 'admin' where id = 'adadadad-0000-4000-8000-0000000000ad';
insert into storage.objects (bucket_id, name) values
  ('banners', 'hero.webp'), ('card-images', 'livro.webp'), ('characters', 'amara-frente.webp'),
  ('gallery', 'arte.webp'), ('audio', 'contos/amara/1.m4a');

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

-- anon
select pg_temp.como('anon', null);
select is((select count(*)::int from storage.objects where bucket_id in ('banners', 'card-images', 'characters', 'gallery')), 4, 'anon: lista as imagens públicas');
select is((select count(*)::int from storage.objects where bucket_id = 'audio'), 0, 'anon: não vê o áudio');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('banners', 'x.webp')$$, '42501', null, 'anon: não grava em banners');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('card-images', 'x.webp')$$, '42501', null, 'anon: não grava em card-images');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('characters', 'x.webp')$$, '42501', null, 'anon: não grava em characters');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('gallery', 'x.webp')$$, '42501', null, 'anon: não grava em gallery');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('audio', 'contos/amara/9.m4a')$$, '42501', null, 'anon: não grava em audio');
select is(pg_temp.linhas($$update storage.objects set name = 'y' where bucket_id = 'banners'$$), 0, 'anon: não substitui imagem');
select is(pg_temp.linhas($$delete from storage.objects$$), 0, 'anon: não apaga arquivo');
reset role;

-- leitora
select pg_temp.como('authenticated', 'aaaaaaaa-0000-4000-8000-00000000000a');
select is((select count(*)::int from storage.objects where bucket_id = 'gallery'), 1, 'leitora: vê a galeria');
select is((select count(*)::int from storage.objects where bucket_id = 'audio'), 0, 'leitora: não lista o áudio (só signed URL)');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('banners', 'x.webp')$$, '42501', null, 'leitora: não grava em banners');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('card-images', 'x.webp')$$, '42501', null, 'leitora: não grava em card-images');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('characters', 'x.webp')$$, '42501', null, 'leitora: não grava em characters');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('gallery', 'x.webp')$$, '42501', null, 'leitora: não grava em gallery');
select throws_ok($$insert into storage.objects (bucket_id, name) values ('audio', 'contos/amara/9.m4a')$$, '42501', null, 'leitora: não grava em audio');
select is(pg_temp.linhas($$update storage.objects set name = 'y'$$), 0, 'leitora: não substitui arquivo');
select is(pg_temp.linhas($$delete from storage.objects$$), 0, 'leitora: não apaga arquivo');
reset role;

-- admin
select pg_temp.como('authenticated', 'adadadad-0000-4000-8000-0000000000ad');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('banners', 'novo.webp')$$, 'admin: envia banner');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('card-images', 'novo.webp')$$, 'admin: envia card');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('characters', 'novo.webp')$$, 'admin: envia personagem');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('gallery', 'novo.webp')$$, 'admin: envia arte');
select lives_ok($$insert into storage.objects (bucket_id, name) values ('audio', 'contos/amara/2.m4a')$$, 'admin: envia nova versão de áudio');
select is((select count(*)::int from storage.objects where bucket_id = 'audio'), 2, 'admin: vê o áudio');
select is(pg_temp.linhas($$update storage.objects set name = 'hero2.webp' where bucket_id = 'banners' and name = 'novo.webp'$$), 1, 'admin: substitui imagem');
select is(pg_temp.linhas($$update storage.objects set metadata = '{}' where bucket_id = 'audio'$$), 0, 'admin: áudio nunca é sobrescrito');
select is(pg_temp.linhas($$delete from storage.objects where bucket_id = 'audio' and name = 'contos/amara/2.m4a'$$), 1, 'admin: apaga versão de áudio');
reset role;

select * from finish();
rollback;
