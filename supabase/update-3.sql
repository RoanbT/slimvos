-- Slimvos update 3: levens per les zichtbaar in Live meekijken
-- Plak dit hele bestand in Supabase > SQL Editor > New query en klik op Run.
-- Er worden geen nieuwe persoonsgegevens opgeslagen: alleen per les hoeveel levens
-- er over waren en wat de leerling koos toen de levens op waren.

alter table public.lessen add column if not exists levens int check (levens between 0 and 5);
alter table public.lessen add column if not exists keuze text check (keuze in ('opnieuw', 'herhaald'));

do $$
declare c record;
begin
  for c in select conname from pg_constraint
   where conrelid = 'public.lessen'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%status%'
  loop
    execute format('alter table public.lessen drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.lessen add constraint lessen_status_check
  check (status in ('bezig', 'klaar', 'gestopt', 'levens_op'));

create or replace function public.leerling_les_einde(p_token uuid, p_les uuid, p_status text, p_xp int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public._sessie(p_token);
begin
  if me is null then return false; end if;
  update public.lessen set status = case when p_status in ('klaar', 'levens_op') then p_status else 'gestopt' end, einde = now(),
    xp = greatest(0, least(coalesce(p_xp, 0), 100))
   where id = p_les and leerling = me and status = 'bezig';
  return true;
end $$;

create or replace function public.leerling_les_levens(p_token uuid, p_les uuid, p_levens int, p_keuze text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public._sessie(p_token);
begin
  if me is null then return false; end if;
  update public.lessen set
    levens = case when p_levens between 0 and 5 then p_levens else levens end,
    keuze = case when p_keuze in ('opnieuw', 'herhaald') then p_keuze else keuze end
   where id = p_les and leerling = me;
  return true;
end $$;

revoke execute on function public.leerling_les_levens(uuid, uuid, int, text) from public, anon;
grant execute on function public.leerling_les_einde(uuid, uuid, text, int) to anon, authenticated;
grant execute on function public.leerling_les_levens(uuid, uuid, int, text) to anon, authenticated;
