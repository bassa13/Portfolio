-- Run in Supabase > SQL Editor to set the poster for Juby Club Tournament – Laâyoune.
update public.tournaments
set poster_url = '/posters/juby-tournament-laayoune-2026.jpg'
where title->>'en' = 'Juby Club Tournament – Laâyoune';
