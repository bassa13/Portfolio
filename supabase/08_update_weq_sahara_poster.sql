-- Run in Supabase > SQL Editor to set the poster for WEQ Sahara Region – Juby Club.
update public.tournaments
set poster_url = '/posters/weq-sahara-region.jpg'
where title->>'en' = 'WEQ Sahara Region – Juby Club';
