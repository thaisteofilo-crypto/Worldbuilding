-- Tabela de controle das migrations aplicadas (mesmo formato do supabase CLI).
-- Lida por scripts/supabase-setup.mjs.
create schema if not exists supabase_migrations;
create table if not exists supabase_migrations.schema_migrations (
  version text primary key, statements text[], name text
);
