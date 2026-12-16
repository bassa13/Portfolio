-- 1) Supabase > Authentication > Users > Add user (email + password, "Auto confirm").
-- 2) Replace the email below and run this file.
insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('admin@example.com')
on conflict do nothing;

-- Verify current admins:
select u.email, a.created_at
from public.admins a
join auth.users u on u.id = a.user_id
order by a.created_at desc;
