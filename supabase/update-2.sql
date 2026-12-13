-- Slimvos update 2: collega's per klas en live meekijken
-- Plak dit hele bestand in Supabase > SQL Editor > New query en klik op Run.
-- Antwoorden worden 30 dagen bewaard en daarna automatisch gewist.

-- ---------- collega's ----------
create table if not exists public.klas_leraren (
  klas uuid not null references public.klassen(id) on delete cascade,
  leraar uuid not null references auth.users(id) on delete cascade,
  primary key (klas, leraar)
);
alter table public.klas_leraren enable row level security;
revoke all on public.klas_leraren from anon, authenticated;

create or replace function public._mag(p_klas uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.klassen k where k.id = p_klas and k.leraar = auth.uid())
      or exists (select 1 from public.klas_leraren kl where kl.klas = p_klas and kl.leraar = auth.uid())
$$;
grant execute on function public._mag(uuid) to authenticated;

drop policy if exists "eigen klassen" on public.klassen;
drop policy if exists "klassen zien" on public.klassen;
drop policy if exists "klassen beheren" on public.klassen;
drop policy if exists "klassen wijzigen" on public.klassen;
drop policy if exists "klassen wissen" on public.klassen;
create policy "klassen zien" on public.klassen for select to authenticated using (public._mag(id));
create policy "klassen beheren" on public.klassen for insert to authenticated with check (leraar = (select auth.uid()));
create policy "klassen wijzigen" on public.klassen for update to authenticated using (leraar = (select auth.uid())) with check (leraar = (select auth.uid()));
create policy "klassen wissen" on public.klassen for delete to authenticated using (leraar = (select auth.uid()));

drop policy if exists "eigen leerlingen" on public.leerlingen;
create policy "eigen leerlingen" on public.leerlingen for all to authenticated
  using (public._mag(klas)) with check (public._mag(klas));

create or replace function public.leraar_leerling_maken(p_klas uuid, p_bijnaam text) returns text
language plpgsql security definer set search_path = '' as $$
declare pin text := public._pin();
begin
  if not public._mag(p_klas) then raise exception 'geen toegang'; end if;
  insert into public.leerlingen (klas, bijnaam, pin_hash)
    values (p_klas, trim(p_bijnaam), extensions.crypt(pin, extensions.gen_salt('bf')));
  return pin;
end $$;

create or replace function public.leraar_nieuwe_pin(p_leerling uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare pin text := public._pin(); k uuid;
begin
  select klas into k from public.leerlingen where id = p_leerling;
  if k is null or not public._mag(k) then raise exception 'geen toegang'; end if;
  update public.leerlingen set pin_hash = extensions.crypt(pin, extensions.gen_salt('bf')), pogingen = 0, geblokkeerd_tot = null
   where id = p_leerling;
  delete from public.sessies where leerling = p_leerling;
  return pin;
end $$;

create or replace function public.leraar_collega_toevoegen(p_klas uuid, p_email text) returns text
language plpgsql security definer set search_path = '' as $$
declare u uuid;
begin
  if not exists (select 1 from public.klassen where id = p_klas and leraar = auth.uid()) then
    raise exception 'Alleen wie de klas heeft gemaakt, kan collega''s toevoegen';
  end if;
  select id into u from auth.users where lower(email) = lower(trim(p_email));
  if u is null then raise exception 'Er is geen leraar-account met dit e-mailadres. Maak het eerst aan in Supabase.'; end if;
  if u = auth.uid() then return 'zelf'; end if;
  insert into public.klas_leraren (klas, leraar) values (p_klas, u) on conflict do nothing;
  return 'ok';
end $$;

create or replace function public.leraar_collegas(p_klas uuid) returns table (id uuid, email text, maker boolean)
language plpgsql stable security definer set search_path = '' as $$
#variable_conflict use_column
begin
  if not public._mag(p_klas) then return; end if;
  return query
    select u.id, u.email::text, true from public.klassen k join auth.users u on u.id = k.leraar where k.id = p_klas
    union all
    select u.id, u.email::text, false from public.klas_leraren kl join auth.users u on u.id = kl.leraar where kl.klas = p_klas;
end $$;

create or replace function public.leraar_collega_weg(p_klas uuid, p_leraar uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.klassen where id = p_klas and leraar = auth.uid()) and p_leraar <> auth.uid() then
    raise exception 'geen toegang';
  end if;
  delete from public.klas_leraren where klas = p_klas and leraar = p_leraar;
end $$;

-- ---------- live meekijken ----------
create table if not exists public.lessen (
  id uuid primary key,
  leerling uuid not null references public.leerlingen(id) on delete cascade,
  klas uuid not null references public.klassen(id) on delete cascade,
  vak text not null check (char_length(vak) <= 20),
  unit text not null check (char_length(unit) <= 80),
  les text not null check (char_length(les) <= 40),
  gestart timestamptz not null default now(),
  status text not null default 'bezig' check (status in ('bezig', 'klaar', 'gestopt')),
  einde timestamptz,
  xp int
);
create index if not exists lessen_klas_tijd on public.lessen (klas, gestart desc);

create table if not exists public.antwoorden (
  les uuid not null references public.lessen(id) on delete cascade,
  nr int not null check (nr between 0 and 200),
  vraag text not null check (char_length(vraag) <= 400),
  gegeven text not null check (char_length(gegeven) <= 120),
  juist text not null check (char_length(juist) <= 120),
  goed boolean not null,
  tijd timestamptz not null default now(),
  primary key (les, nr)
);

alter table public.lessen enable row level security;
alter table public.antwoorden enable row level security;
revoke all on public.lessen, public.antwoorden from anon, authenticated;
grant select on public.lessen, public.antwoorden to authenticated;
drop policy if exists "lessen zien" on public.lessen;
create policy "lessen zien" on public.lessen for select to authenticated using (public._mag(klas));
drop policy if exists "antwoorden zien" on public.antwoorden;
create policy "antwoorden zien" on public.antwoorden for select to authenticated
  using (exists (select 1 from public.lessen l where l.id = antwoorden.les and public._mag(l.klas)));

create or replace function public.leerling_les_start(p_token uuid, p_les uuid, p_vak text, p_unit text, p_les_naam text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public._sessie(p_token); k uuid;
begin
  if me is null then return false; end if;
  select klas into k from public.leerlingen where id = me;
  delete from public.lessen where klas = k and gestart < now() - interval '30 days';
  update public.lessen set status = 'gestopt', einde = now() where leerling = me and status = 'bezig';
  insert into public.lessen (id, leerling, klas, vak, unit, les)
    values (p_les, me, k, left(p_vak, 20), left(p_unit, 80), left(p_les_naam, 40)) on conflict (id) do nothing;
  return true;
end $$;

create or replace function public.leerling_antwoord(p_token uuid, p_les uuid, p_nr int, p_vraag text, p_gegeven text, p_juist text, p_goed boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public._sessie(p_token);
begin
  if me is null then return false; end if;
  if not exists (select 1 from public.lessen where id = p_les and leerling = me) then return false; end if;
  insert into public.antwoorden (les, nr, vraag, gegeven, juist, goed)
    values (p_les, p_nr, left(coalesce(p_vraag, ''), 400), left(coalesce(p_gegeven, ''), 120), left(coalesce(p_juist, ''), 120), p_goed)
    on conflict (les, nr) do nothing;
  return true;
end $$;

create or replace function public.leerling_les_einde(p_token uuid, p_les uuid, p_status text, p_xp int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := public._sessie(p_token);
begin
  if me is null then return false; end if;
  update public.lessen set status = case when p_status = 'klaar' then 'klaar' else 'gestopt' end, einde = now(),
    xp = greatest(0, least(coalesce(p_xp, 0), 100))
   where id = p_les and leerling = me and status = 'bezig';
  return true;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.leerling_login(text, text, text) to anon, authenticated;
grant execute on function public.leerling_opslaan(uuid, jsonb, int, text) to anon, authenticated;
grant execute on function public.leerling_klas(uuid) to anon, authenticated;
grant execute on function public.leerling_uitloggen(uuid) to anon, authenticated;
grant execute on function public.leerling_data(uuid) to anon, authenticated;
grant execute on function public.leerling_les_start(uuid, uuid, text, text, text) to anon, authenticated;
grant execute on function public.leerling_antwoord(uuid, uuid, int, text, text, text, boolean) to anon, authenticated;
grant execute on function public.leerling_les_einde(uuid, uuid, text, int) to anon, authenticated;
grant execute on function public.leraar_klas_maken(text) to authenticated;
grant execute on function public.leraar_leerling_maken(uuid, text) to authenticated;
grant execute on function public.leraar_nieuwe_pin(uuid) to authenticated;
grant execute on function public.leraar_collega_toevoegen(uuid, text) to authenticated;
grant execute on function public.leraar_collegas(uuid) to authenticated;
grant execute on function public.leraar_collega_weg(uuid, uuid) to authenticated;
revoke execute on function public._pin() from authenticated;
revoke execute on function public._sessie(uuid) from authenticated;

-- klascodes zonder letters die op cijfers lijken (O/0, I/1/L)
create or replace function public.leraar_klas_maken(p_naam text) returns public.klassen
language plpgsql security definer set search_path = '' as $$
declare k public.klassen; c text;
begin
  if auth.uid() is null then raise exception 'niet ingelogd'; end if;
  loop
    c := substr(translate(upper(encode(extensions.gen_random_bytes(8), 'base64')), '+/=0O1IL', ''), 1, 5);
    exit when char_length(c) = 5 and not exists (select 1 from public.klassen where code = c);
  end loop;
  insert into public.klassen (leraar, naam, code) values (auth.uid(), trim(p_naam), c) returning * into k;
  return k;
end $$;
grant execute on function public.leraar_klas_maken(text) to authenticated;
