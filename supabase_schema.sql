-- Base tables for a new Supabase project. Then apply supabase/migrations/*.sql in order.
-- Existing installations should only apply pending migrations.
begin;
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text not null,
  blood_group text not null,
  phone text not null,
  division text not null,
  district text not null,
  upazila text not null,
  last_donation_date date,
  is_available boolean default true not null,
  initial_donation_count integer default 0 not null,
  gender text default 'male' not null,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);
create table if not exists public.donation_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  donation_date date not null,
  note text,
  created_at timestamptz default now() not null
);
alter table public.profiles enable row level security;
alter table public.donation_history enable row level security;
grant select, update on public.profiles to authenticated;
grant select, insert, delete on public.donation_history to authenticated;
grant all on public.profiles, public.donation_history to service_role;
drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
drop policy if exists "Users can insert their own donation history" on public.donation_history;
create policy "Users can insert their own donation history" on public.donation_history
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Users can delete their own donation history" on public.donation_history;
create policy "Users can delete their own donation history" on public.donation_history
  for delete to authenticated using ((select auth.uid()) = user_id);
commit;
