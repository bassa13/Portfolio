-- Run in Supabase > SQL Editor to set the posters for WEQ Sahara Region and UPA Region 8.3.
update public.tournaments
set poster_url = '/posters/weq-sahara-region.jpg'
where title->>'en' = 'WEQ Sahara Region – Juby Club';

update public.tournaments
set poster_url = '/posters/upa-region-8-3.jpg'
where title->>'en' = 'UPA Region 8.3 – Juby Club';
