-- Run in Supabase > SQL Editor to set the poster for Juby Club Ramadan League.
update public.tournaments
set poster_url = '/posters/ramadan-league-2026.png'
where title->>'en' = 'Juby Club Ramadan League';
