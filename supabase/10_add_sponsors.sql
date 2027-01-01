-- Run in Supabase > SQL Editor to add official sponsors to the partners slideshow (safe to re-run).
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

  if not exists (select 1 from public.partners where name = 'Association Les Amis de Tarfaya') then
    insert into public.partners (name, logo_url, position, status)
    values ('Association Les Amis de Tarfaya', '/partners/les-amis-de-tarfaya.png', 4, 'published');
  end if;

  if not exists (select 1 from public.partners where name = 'RACK N DISH') then
    insert into public.partners (name, logo_url, position, status)
    values ('RACK N DISH', '/partners/rack-n-dish.png', 5, 'published');
  end if;

  if not exists (select 1 from public.partners where name = 'U.P.A – Ultimate Pool Association') then
    insert into public.partners (name, logo_url, position, status)
    values ('U.P.A – Ultimate Pool Association', '/partners/upa-morocco.jpg', 6, 'published');
  end if;

  if not exists (select 1 from public.partners where name = 'StreamAD') then
    insert into public.partners (name, logo_url, position, status)
    values ('StreamAD', '/partners/streamad.png', 7, 'published');
  end if;
end $sponsors$;
