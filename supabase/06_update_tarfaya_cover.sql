-- Run in Supabase > SQL Editor to set the cover photo for Juby Club Tarfaya.
update public.branches
set cover_url = '/branches/juby-club-tarfaya.jpg'
where name->>'en' = 'Juby Club Tarfaya'
   or map_query = 'Tarfaya, Morocco';
