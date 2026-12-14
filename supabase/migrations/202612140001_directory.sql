-- Run before deploying the client. Preserves the existing availability switches.
begin;

create unique index if not exists donation_history_user_date_idx
  on public.donation_history (user_id, donation_date desc);
create index if not exists profiles_directory_idx
  on public.profiles (blood_group, district, created_at desc) where is_available;

-- Dates entered manually are distinct from donations logged on the site.
-- Deleting the latest log must not erase a date entered at registration.
alter table public.profiles add column if not exists prior_donation_date date;
update public.profiles p set prior_donation_date = last_donation_date
where p.prior_donation_date is null and p.last_donation_date is not null
  and not exists (
    select from public.donation_history h
    where h.user_id = p.id and h.donation_date = p.last_donation_date
  );

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  details jsonb := new.raw_user_meta_data;
  prior date := nullif(details->>'last_donation_date','')::date;
begin
  insert into public.profiles (
    id, full_name, blood_group, phone, division, district, upazila,
    last_donation_date, prior_donation_date, is_available, initial_donation_count, gender
  ) values (
    new.id, trim(coalesce(details->>'full_name','')), coalesce(details->>'blood_group',''),
    trim(coalesce(details->>'phone','')), coalesce(details->>'division',''),
    coalesce(details->>'district',''), coalesce(details->>'upazila',''),
    prior, prior, coalesce(details->>'is_available','true') = 'true', 0,
    case when details->>'gender' = 'female' then 'female' else 'male' end
  );
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.refresh_profile_date()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if new.prior_donation_date > (now() at time zone 'Asia/Dhaka')::date then
    raise exception 'Future donation date' using errcode = '23514';
  end if;
  new.last_donation_date := greatest(new.prior_donation_date, (
    select max(h.donation_date) from public.donation_history h where h.user_id = new.id
  ));
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.refresh_profile_date() from public, anon, authenticated;
drop trigger if exists refresh_profile_date on public.profiles;
create trigger refresh_profile_date before insert or update on public.profiles
for each row execute function public.refresh_profile_date();

create or replace function public.sync_donation_history()
returns trigger language plpgsql set search_path = ''
as $$
begin
  if tg_op = 'INSERT' and new.donation_date > (now() at time zone 'Asia/Dhaka')::date then
    raise exception 'Future donation date' using errcode = '23514';
  end if;
  -- Updating the parent locks that row and recomputes the latest date in this transaction.
  update public.profiles set updated_at = now() where id = coalesce(new.user_id, old.user_id);
  return null;
end;
$$;
revoke all on function public.sync_donation_history() from public, anon, authenticated;
drop trigger if exists sync_donation_history on public.donation_history;
create trigger sync_donation_history after insert or delete on public.donation_history
for each row execute function public.sync_donation_history();

alter table public.donation_history enable row level security;
drop policy if exists "Donation history viewable by everyone" on public.donation_history;
drop policy if exists "Donors read their own history" on public.donation_history;
create policy "Donors read their own history" on public.donation_history
  for select to authenticated using ((select auth.uid()) = user_id);

-- The public directory exposes no notes, account IDs, email addresses or donation dates.
create or replace function public.search_donors(
  wanted_group text default '', wanted_division text default '', wanted_district text default '',
  wanted_upazila text default '', page_number integer default 1
) returns table (
  full_name text, blood_group text, phone text, division text, district text,
  upazila text, donation_count bigint, match_count bigint
)
language sql stable security definer set search_path = ''
as $$
  select p.full_name, p.blood_group, p.phone, p.division, p.district, p.upazila,
    p.initial_donation_count + (select count(*) from public.donation_history h where h.user_id = p.id),
    count(*) over ()
  from public.profiles p
  join auth.users u on u.id = p.id
  where p.is_available and u.email_confirmed_at is not null and u.deleted_at is null
    and (u.banned_until is null or u.banned_until <= now())
    and p.phone ~ '^(\+?88)?01[3-9][0-9]{8}$'
    and trim(p.full_name) <> '' and p.district <> ''
    and p.blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')
    and (p.last_donation_date is null or
      p.last_donation_date <= (now() at time zone 'Asia/Dhaka')::date
        - case when p.gender = 'female' then 120 else 90 end)
    and (wanted_group = '' or p.blood_group = wanted_group)
    and (wanted_division = '' or p.division = wanted_division)
    and (wanted_district = '' or p.district = wanted_district)
    and (wanted_upazila = '' or p.upazila = wanted_upazila)
  order by p.created_at desc, p.id
  limit 9 offset (least(greatest(page_number,1),10000) - 1) * 9;
$$;
revoke all on function public.search_donors(text,text,text,text,integer) from public;
grant execute on function public.search_donors(text,text,text,text,integer) to anon, authenticated, service_role;

notify pgrst, 'reload schema';
commit;
