-- JUBY CLUB : schema + RLS + storage. Safe to re-run in Supabase > SQL Editor.
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql
as $$ begin new.updated_at = now(); return new; end $$;

-- Translatable columns are jsonb: {"en": "...", "fr": "...", "ar": "..."}
create table if not exists public.branches (
  id uuid primary key default gen_random_uuid(),
  name jsonb not null default '{}', city jsonb default '{}', tagline jsonb default '{}',
  description jsonb default '{}', facilities jsonb default '{}', services jsonb default '{}',
  cover_url text, gallery jsonb not null default '[]', address jsonb default '{}', map_query text,
  phone text, whatsapp text, email text, hours jsonb default '{}', table_count int check (table_count >= 0),
  instagram text, facebook text, tiktok text, youtube text,
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.founders (
  id uuid primary key default gen_random_uuid(),
  name text not null default '', role jsonb default '{}', bio jsonb default '{}', photo_url text,
  instagram text, facebook text, linkedin text,
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.team_members (like public.founders including all);
alter table public.team_members add column if not exists branch_id uuid references public.branches(id) on delete set null;

create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  name text not null default '', description jsonb default '{}', logo_url text, photo_url text,
  website text, instagram text, facebook text,
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.tournaments (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}', description jsonb default '{}', category jsonb default '{}',
  phase text not null default 'past' check (phase in ('past','current','upcoming')),
  branch_id uuid references public.branches(id) on delete set null, location jsonb default '{}',
  start_date date, end_date date, participants int check (participants >= 0),
  winners jsonb default '{}', results jsonb default '{}', bracket jsonb,
  poster_url text, gallery jsonb not null default '[]', source_url text,
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.programs (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}', description jsonb default '{}', details jsonb default '{}',
  cover_url text, gallery jsonb not null default '[]',
  planned_date date, location jsonb default '{}',
  branch_id uuid references public.branches(id) on delete set null,
  registration_status text not null default 'not_open' check (registration_status in ('not_open','open','closed','full')),
  registration_url text,
  position int not null default 0,
  status text not null default 'draft' check (status in ('draft','announcement','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.events (like public.programs including all);
do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.events'::regclass and contype = 'f' and conname = 'events_branch_id_fkey'
  ) then
    alter table public.events add constraint events_branch_id_fkey foreign key (branch_id) references public.branches(id) on delete set null;
  end if;
end $$;

create table if not exists public.facilities (
  id uuid primary key default gen_random_uuid(),
  title jsonb not null default '{}', description jsonb default '{}', image_url text,
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  image_url text, caption jsonb default '{}',
  branch_id uuid references public.branches(id) on delete set null,
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform text not null default 'instagram', url text not null default '',
  position int not null default 0, status text not null default 'draft' check (status in ('draft','published','archived')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- Homepage / About / Settings: public reads "documents", admins edit "document_drafts" then publish.
create table if not exists public.documents (
  key text primary key, data jsonb not null default '{}', updated_at timestamptz not null default now()
);
create table if not exists public.document_drafts (like public.documents including all);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  path text not null unique, url text not null, name text not null default '',
  size int, width int, height int, created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null, email text, phone text, message text not null,
  handled boolean not null default false, created_at timestamptz not null default now()
);

-- ---------- Row Level Security ----------
do $$
declare t text; visible text;
begin
  foreach t in array array['branches','founders','team_members','partners','tournaments','programs','events','facilities','gallery_items','social_links'] loop
    visible := case when t in ('programs','events') then 'status in (''published'',''announcement'')' else 'status = ''published''' end;
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists public_read on public.%I', t);
    execute format('create policy public_read on public.%I for select using (%s)', t, visible);
    execute format('drop policy if exists admin_all on public.%I', t);
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('drop trigger if exists touch on public.%I', t);
    execute format('create trigger touch before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
  foreach t in array array['documents','document_drafts','media','contact_messages','admins'] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;
  foreach t in array array['documents','document_drafts','media','contact_messages'] loop
    execute format('drop policy if exists admin_all on public.%I', t);
    execute format('create policy admin_all on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
drop policy if exists public_read on public.documents;
create policy public_read on public.documents for select using (true);
-- Admin list is managed only from the SQL editor; a user can only see his own row.
drop policy if exists own_row on public.admins;
create policy own_row on public.admins for select to authenticated using (user_id = auth.uid());
-- contact_messages has no public insert: the Express API inserts with the service_role key.

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
revoke all on public.document_drafts, public.media, public.contact_messages, public.admins from anon;
revoke insert, update, delete on public.admins from authenticated;

-- ---------- Admin functions ----------
create or replace function public.publish_document(doc_key text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  insert into documents(key, data, updated_at)
    select key, data, now() from document_drafts where key = doc_key
  on conflict (key) do update set data = excluded.data, updated_at = now();
end $$;

-- Counts where an image URL is used, and can swap it everywhere (image replacement).
create or replace function public.media_refs(old_url text, new_url text default null) returns int
language plpgsql security definer set search_path = public as $$
declare c record; n int; total int := 0;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if coalesce(old_url, '') = '' then return 0; end if;
  for c in select table_name, column_name, data_type from information_schema.columns
    where table_schema = 'public' and table_name <> 'media' and data_type in ('text','jsonb')
      and table_name in ('branches','founders','team_members','partners','tournaments','programs','events','facilities','gallery_items','documents','document_drafts')
  loop
    if new_url is null then
      execute format('select count(*) from public.%I where position($1 in %I::text) > 0', c.table_name, c.column_name) into n using old_url;
    else
      execute format('update public.%I set %I = replace(%I::text, $1, $2)::%s where position($1 in %I::text) > 0',
        c.table_name, c.column_name, c.column_name, c.data_type, c.column_name) using old_url, new_url;
      get diagnostics n = row_count;
    end if;
    total := total + n;
  end loop;
  return total;
end $$;
revoke execute on function public.publish_document(text), public.media_refs(text, text) from public, anon;
grant execute on function public.publish_document(text), public.media_refs(text, text) to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- Storage ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
drop policy if exists media_admin_select on storage.objects;
create policy media_admin_select on storage.objects for select to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_insert on storage.objects;
create policy media_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update on storage.objects for update to authenticated using (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'media' and public.is_admin());

-- ---------- Realtime ----------
do $$
declare t text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach t in array array['branches','founders','team_members','partners','tournaments','programs','events','facilities','gallery_items','social_links','documents'] loop
      if not exists (
        select 1 from pg_publication_tables
        where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t
      ) then
        execute format('alter publication supabase_realtime add table public.%I', t);
      end if;
    end loop;
  end if;
end $$;
