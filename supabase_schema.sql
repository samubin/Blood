-- ==============================================================================
-- ROKTODAN.ONLINE · SUPABASE DATABASE SCHEMA & RLS POLICIES
-- ==============================================================================

-- 1. Create PROFILES table in public schema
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

-- Migration safety for existing projects:
alter table public.profiles add column if not exists initial_donation_count integer default 0 not null;
alter table public.profiles add column if not exists gender text default 'male' not null;
alter table public.profiles add column if not exists is_available boolean default true not null;

-- 2. Enable Row Level Security (RLS) on PROFILES
alter table public.profiles enable row level security;

-- Drop existing policies if re-running
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;

-- RLS Policies for PROFILES:
-- A. Publicly viewable so recipients can find and contact blood donors without logging in
create policy "Profiles are viewable by everyone" 
  on public.profiles for select 
  using (true);

-- B. Donors can update only their own profile
create policy "Users can update their own profile" 
  on public.profiles for update 
  using (auth.uid() = id);

-- C. Donors can insert their own profile (in case client fallback is used)
create policy "Users can insert their own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- 3. Automatic Trigger Function on Auth Sign-Up
-- Extracts all metadata (full_name, blood_group, phone, division, district, upazila, gender, last_donation_date)
create or replace function public.handle_new_user()
returns trigger as $$
declare
  raw_last_date text;
  parsed_date date;
begin
  raw_last_date := new.raw_user_meta_data->>'last_donation_date';
  if raw_last_date is not null and raw_last_date <> '' then
    begin
      parsed_date := raw_last_date::date;
    exception when others then
      parsed_date := null;
    end;
  else
    parsed_date := null;
  end if;

  insert into public.profiles (
    id,
    full_name,
    blood_group,
    phone,
    division,
    district,
    upazila,
    last_donation_date,
    is_available,
    initial_donation_count,
    gender
  )
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'blood_group', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    coalesce(new.raw_user_meta_data->>'division', ''),
    coalesce(new.raw_user_meta_data->>'district', ''),
    coalesce(new.raw_user_meta_data->>'upazila', ''),
    parsed_date,
    true,
    coalesce((new.raw_user_meta_data->>'initial_donation_count')::integer, 0),
    coalesce(new.raw_user_meta_data->>'gender', 'male')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger execution on auth.users insertion
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 4. Create DONATION_HISTORY table
create table if not exists public.donation_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  donation_date date not null,
  note text,
  created_at timestamptz default now() not null
);

-- Enable RLS on DONATION_HISTORY
alter table public.donation_history enable row level security;

-- Drop existing policies if re-running
drop policy if exists "Donation history viewable by everyone" on public.donation_history;
drop policy if exists "Users can insert their own donation history" on public.donation_history;
drop policy if exists "Users can delete their own donation history" on public.donation_history;

-- RLS Policies for DONATION_HISTORY:
create policy "Donation history viewable by everyone"
  on public.donation_history for select
  using (true);

create policy "Users can insert their own donation history"
  on public.donation_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own donation history"
  on public.donation_history for delete
  using (auth.uid() = user_id);
