-- Switch direct reads to owner-only after the frontend uses search_donors.
begin;
alter table public.profiles enable row level security;
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Donors read their own profile" on public.profiles;
create policy "Donors read their own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
commit;
