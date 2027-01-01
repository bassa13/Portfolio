-- Run in Supabase > SQL Editor to add official sponsors to the partners slideshow.
do $sponsors$ begin
  if not exists (select 1 from public.partners where name = 'NEXT PHONE') then
    insert into public.partners (name, logo_url, position, status)
    values ('NEXT PHONE', '/partners/next-phone.png', 1, 'published');
  end if;

  if not exists (select 1 from public.partners where name = 'CPP') then
    insert into public.partners (name, logo_url, position, status)
    values ('CPP', '/partners/cpp.png', 2, 'published');
  end if;

  if not exists (select 1 from public.partners where name = 'STE BRIKMAI CONSTRUCTION') then
    insert into public.partners (name, logo_url, position, status)
    values ('STE BRIKMAI CONSTRUCTION', '/partners/brikmai-construction.png', 3, 'published');
  end if;
end $sponsors$;
