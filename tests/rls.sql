\set ON_ERROR_STOP on
insert into auth.users values ('00000000-0000-0000-0000-000000000001','admin@test.local'),('00000000-0000-0000-0000-000000000002','visitor@test.local');
insert into public.admins values ('00000000-0000-0000-0000-000000000001');
create schema t;
create function t.ok(c boolean, m text) returns void language plpgsql as $$ begin if c then raise notice 'PASS %', m; else raise exception 'FAIL %', m; end if; end $$;
grant usage on schema t to anon, authenticated;

set role anon; set request.jwt.claims = '{}';
select t.ok((select count(*) from tournaments where status='draft') = 0 and (select count(*) from tournaments) = 4, 'anon sees only published tournaments');
select t.ok((select count(*) from branches) = 2, 'anon sees published branches');
do $$ begin begin insert into team_members(name,status) values('x','published'); raise exception 'FAIL'; exception when insufficient_privilege then raise notice 'PASS anon cannot insert'; end; end $$;
do $$ begin begin perform 1 from document_drafts; raise exception 'FAIL'; exception when insufficient_privilege then raise notice 'PASS anon cannot read drafts'; end; end $$;

set role authenticated; set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000002"}';
select t.ok((select count(*) from document_drafts) = 0, 'non-admin user sees no drafts');
with u as (update branches set phone='hack' returning 1) select t.ok((select count(*) from u)=0, 'non-admin cannot update');
do $$ begin begin insert into admins values ('00000000-0000-0000-0000-000000000002'); raise exception 'FAIL'; exception when insufficient_privilege then raise notice 'PASS cannot self-promote'; end; end $$;
do $$ begin begin perform publish_document('homepage'); raise exception 'FAILED_OPEN'; exception when others then if sqlerrm='FAILED_OPEN' then raise; end if; raise notice 'PASS non-admin cannot publish'; end; end $$;

set request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001"}';
select t.ok((select count(*) from tournaments) = 5, 'admin sees drafts');
update document_drafts set data = jsonb_set(data,'{x}','"http://img/a.webp"') where key='homepage';
select t.ok((select data->>'x' from documents where key='homepage') is null, 'draft edit not public yet');
select publish_document('homepage');
select t.ok((select data->>'x' from documents where key='homepage') = 'http://img/a.webp', 'publish works');
insert into partners(name,logo_url) values ('P','http://img/a.webp');
select t.ok(media_refs('http://img/a.webp') = 3, 'media usage counted');
select media_refs('http://img/a.webp','http://img/b.webp');
select t.ok((select logo_url from partners) = 'http://img/b.webp' and (select data->>'x' from documents where key='homepage')='http://img/b.webp', 'media replaced everywhere');
update tournaments set branch_id = (select id from branches order by position limit 1);
delete from branches where position = 1;
select t.ok((select count(*) from tournaments) = 5, 'deleting a branch keeps tournaments');
