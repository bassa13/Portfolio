-- Run in Supabase > SQL Editor to set the cover photo for Juby Club Laayoune.
update public.branches
set cover_url = '/branches/juby-club-laayoune.jpg'
where name->>'en' = 'Juby Club Laayoune'
   or map_query = 'Laayoune, Morocco';
