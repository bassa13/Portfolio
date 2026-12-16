-- 1) Supabase > Authentication > Users > Add user (email + password, "Auto confirm").
-- 2) Replace the email below and run this file.
insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('admin@example.com')
on conflict do nothing;
