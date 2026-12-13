-- Slimvos: database-opzet voor Supabase
-- Plak dit hele bestand in Supabase > SQL Editor > New query en klik op Run.
-- Er worden alleen bijnamen, een gehashte pincode en spelvoortgang opgeslagen.
-- Leerlingen kunnen niet rechtstreeks in de tabellen kijken: alles gaat via
-- de functies onderaan, die steeds controleren wie er vraagt.

create extension if not exists pgcrypto with schema extensions;

-- ---------- tabellen ----------
create table if not exists public.klassen (
  id uuid primary key default gen_random_uuid(),
  leraar uuid not null default auth.uid() references auth.users(id) on delete cascade,
  naam text not null check (char_length(naam) between 1 and 40),
  code text not null unique,
  gemaakt timestamptz not null default now()
);

create table if not exists public.leerlingen (
  id uuid primary key default gen_random_uuid(),
  klas uuid not null references public.klassen(id) on delete cascade,
  bijnaam text not null check (char_length(bijnaam) between 1 and 16),
  pin_hash text not null,
  data jsonb not null default '{}'::jsonb,
  karakter text not null default 'vos' check (char_length(karakter) <= 20),
  week_start date,
  week_xp int not null default 0,
  pogingen int not null default 0,
  geblokkeerd_tot timestamptz,
  bijgewerkt timestamptz not null default now(),
  unique (klas, bijnaam)
);

create table if not exists public.sessies (
  token uuid primary key default gen_random_uuid(),
  leerling uuid not null references public.leerlingen(id) on delete cascade,
  verloopt timestamptz not null default now() + interval '60 days'
);

alter table public.klassen enable row level security;
alter table public.leerlingen enable row level security;
alter table public.sessies enable row level security;

-- De leraar ziet en beheert alleen zijn eigen klassen en leerlingen.
drop policy if exists "eigen klassen" on public.klassen;
create policy "eigen klassen" on public.klassen for all to authenticated
  using (leraar = (select auth.uid())) with check (leraar = (select auth.uid()));

drop policy if exists "eigen leerlingen" on public.leerlingen;
create policy "eigen leerlingen" on public.leerlingen for all to authenticated
  using (exists (select 1 from public.klassen k where k.id = klas and k.leraar = (select auth.uid())))
  with check (exists (select 1 from public.klassen k where k.id = klas and k.leraar = (select auth.uid())));
-- sessies: geen policies, dus niemand kan er rechtstreeks bij.

revoke all on public.klassen, public.leerlingen, public.sessies from anon, authenticated;
grant select, insert, update, delete on public.klassen to authenticated;
grant select (id, klas, bijnaam, data, karakter, week_start, week_xp, bijgewerkt), delete on public.leerlingen to authenticated;

-- ---------- hulpfuncties ----------
create or replace function public._maandag() returns date
language sql stable set search_path = '' as $$
  select (date_trunc('week', (now() at time zone 'Europe/Amsterdam')))::date
$$;

create or replace function public._pin() returns text
language sql volatile set search_path = '' as $$
  select lpad(((('x' || encode(extensions.gen_random_bytes(4), 'hex'))::bit(32)::bigint) % 1000000)::text, 6, '0')
$$;

create or replace function public._sessie(p_token uuid) returns uuid
language sql stable security definer set search_path = '' as $$
  select s.leerling from public.sessies s where s.token = p_token and s.verloopt > now()
$$;

-- ---------- leraar ----------
create or replace function public.leraar_klas_maken(p_naam text) returns public.klassen
language plpgsql security definer set search_path = '' as $$
declare k public.klassen; c text;
begin
  if auth.uid() is null then raise exception 'niet ingelogd'; end if;
  loop
    c := upper(substr(translate(encode(extensions.gen_random_bytes(6), 'base64'), '+/=0O1Il', ''), 1, 5));
    exit when char_length(c) = 5 and not exists (select 1 from public.klassen where code = c);
  end loop;
  insert into public.klassen (leraar, naam, code) values (auth.uid(), trim(p_naam), c) returning * into k;
  return k;
end $$;

create or replace function public.leraar_leerling_maken(p_klas uuid, p_bijnaam text) returns text
language plpgsql security definer set search_path = '' as $$
declare pin text := public._pin();
begin
  if not exists (select 1 from public.klassen where id = p_klas and leraar = auth.uid()) then
    raise exception 'geen toegang';
  end if;
  insert into public.leerlingen (klas, bijnaam, pin_hash)
    values (p_klas, trim(p_bijnaam), extensions.crypt(pin, extensions.gen_salt('bf')));
  return pin;
end $$;

create or replace function public.leraar_nieuwe_pin(p_leerling uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare pin text := public._pin();
begin
  update public.leerlingen l set pin_hash = extensions.crypt(pin, extensions.gen_salt('bf')), pogingen = 0, geblokkeerd_tot = null
   where l.id = p_leerling and exists (select 1 from public.klassen k where k.id = l.klas and k.leraar = auth.uid());
  if not found then raise exception 'geen toegang'; end if;
  delete from public.sessies where leerling = p_leerling;
  return pin;
end $$;

-- ---------- leerling ----------
create or replace function public.leerling_login(p_code text, p_bijnaam text, p_pin text) returns json
language plpgsql security definer set search_path = '' as $$
declare l public.leerlingen; t uuid; kn text;
begin
  select le.* into l from public.leerlingen le join public.klassen k on k.id = le.klas
   where k.code = upper(trim(p_code)) and lower(le.bijnaam) = lower(trim(p_bijnaam));
  if not found then return json_build_object('fout', 'onbekend'); end if;
  if l.geblokkeerd_tot is not null and l.geblokkeerd_tot > now() then
    return json_build_object('fout', 'geblokkeerd');
  end if;
  if l.pin_hash <> extensions.crypt(trim(p_pin), l.pin_hash) then
    update public.leerlingen le2 set
      geblokkeerd_tot = case when le2.pogingen + 1 >= 8 then now() + interval '15 minutes' else null end,
      pogingen = case when le2.pogingen + 1 >= 8 then 0 else le2.pogingen + 1 end
     where le2.id = l.id;
    return json_build_object('fout', 'onbekend');
  end if;
  update public.leerlingen set pogingen = 0, geblokkeerd_tot = null where id = l.id;
  delete from public.sessies where verloopt < now();
  insert into public.sessies (leerling) values (l.id) returning token into t;
  select naam into kn from public.klassen where id = l.klas;
  return json_build_object('token', t, 'bijnaam', l.bijnaam, 'klas', kn, 'data', l.data);
end $$;

create or replace function public.leerling_opslaan(p_token uuid, p_data jsonb, p_week_xp int, p_karakter text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_id uuid := public._sessie(p_token);
begin
  if v_id is null then return false; end if;
  if pg_column_size(p_data) > 150000 then raise exception 'te groot'; end if;
  update public.leerlingen set data = p_data,
    week_xp = greatest(0, least(p_week_xp, 100000)),
    week_start = public._maandag(),
    karakter = left(coalesce(p_karakter, 'vos'), 20),
    bijgewerkt = now()
   where leerlingen.id = v_id;
  return true;
end $$;

create or replace function public.leerling_klas(p_token uuid)
returns table (bijnaam text, karakter text, week_xp int, bezit jsonb, ik boolean)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
declare me uuid := public._sessie(p_token); k uuid;
begin
  if me is null then return; end if;
  select le.klas into k from public.leerlingen le where le.id = me;
  return query
    select l.bijnaam, l.karakter,
      case when l.week_start = public._maandag() then l.week_xp else 0 end,
      coalesce(l.data -> 'owned', '[]'::jsonb), l.id = me
    from public.leerlingen l where l.klas = k;
end $$;

create or replace function public.leerling_uitloggen(p_token uuid) returns void
language sql security definer set search_path = '' as $$
  delete from public.sessies where token = p_token
$$;

-- ---------- rechten op functies ----------
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.leerling_login(text, text, text) to anon, authenticated;
grant execute on function public.leerling_opslaan(uuid, jsonb, int, text) to anon, authenticated;
grant execute on function public.leerling_klas(uuid) to anon, authenticated;
grant execute on function public.leerling_uitloggen(uuid) to anon, authenticated;
grant execute on function public.leraar_klas_maken(text) to authenticated;
grant execute on function public.leraar_leerling_maken(uuid, text) to authenticated;
grant execute on function public.leraar_nieuwe_pin(uuid) to authenticated;
grant execute on function public._maandag() to anon, authenticated;

create or replace function public.leerling_data(p_token uuid) returns json
language plpgsql stable security definer set search_path = '' as $$
declare me uuid := public._sessie(p_token); r json;
begin
  if me is null then return json_build_object('fout', 'sessie'); end if;
  select json_build_object('bijnaam', l.bijnaam, 'klas', k.naam, 'data', l.data) into r
    from public.leerlingen l join public.klassen k on k.id = l.klas where l.id = me;
  return r;
end $$;
revoke execute on function public.leerling_data(uuid) from public;
grant execute on function public.leerling_data(uuid) to anon, authenticated;
