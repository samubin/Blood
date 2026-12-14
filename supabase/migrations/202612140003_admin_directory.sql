-- This function is for the authenticated server-side admin route only.
begin;
create or replace function public.admin_directory(search_text text default '', page_number integer default 1)
returns table(
  id uuid, full_name text, phone text, blood_group text, district text, upazila text,
  is_available boolean, gender text, last_donation_date date, confirmed boolean, match_count bigint
)
language sql stable security definer set search_path = ''
as $$
  select p.id,p.full_name,p.phone,p.blood_group,p.district,p.upazila,
    p.is_available,p.gender,p.last_donation_date,u.email_confirmed_at is not null,count(*) over ()
  from public.profiles p join auth.users u on u.id = p.id
  where search_text='' or
    strpos(lower(concat_ws(' ',p.full_name,p.phone,p.blood_group,p.district,p.upazila,p.division)),
      lower(left(trim(search_text),100))) > 0
  order by p.created_at desc,p.id
  limit 20 offset (least(greatest(page_number,1),10000)-1)*20;
$$;
revoke all on function public.admin_directory(text,integer) from public, anon, authenticated;
grant execute on function public.admin_directory(text,integer) to service_role;
notify pgrst, 'reload schema';
commit;
