-- Runs only in a transaction. Both fixtures and their histories are rolled back.
begin;
select set_config('roktodan.test_id', gen_random_uuid()::text, true);
select set_config('roktodan.second_id', gen_random_uuid()::text, true);
insert into auth.users (id, raw_user_meta_data, email_confirmed_at)
values (
 current_setting('roktodan.test_id')::uuid,
 jsonb_build_object('full_name','Directory test','phone','01700000000','district',current_setting('roktodan.test_id'),
                     'blood_group','O-','gender','female','last_donation_date','2020-04-20'),now()
),(
 current_setting('roktodan.second_id')::uuid,
 jsonb_build_object('full_name','Unconfirmed','phone','01700000001','district',current_setting('roktodan.test_id'),
                     'blood_group','O-'),null
);
set local role anon;
do $$
begin
  if (select count(*) from public.search_donors('O-','',current_setting('roktodan.test_id'))) <> 1 then
    raise exception 'Only confirmed and available donors should match';
  end if;
  if exists(select from public.profiles) or exists(select from public.donation_history) then
    raise exception 'Public table reads are not private';
  end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', current_setting('roktodan.test_id'), true);
do $$
declare
  donor uuid := auth.uid();
  today date := (now() at time zone 'Asia/Dhaka')::date;
begin
  if (select count(*) from public.profiles) <> 1 then raise exception 'Owner read failed'; end if;
  insert into public.donation_history (user_id,donation_date,note) values (donor,today,'test');
  if (select last_donation_date from public.profiles where id=donor) is distinct from today
    or exists(select from public.search_donors('O-','',donor::text)) then
    raise exception 'Cooldown failed';
  end if;
  begin
    insert into public.donation_history (user_id,donation_date) values (donor,today);
    raise exception 'Duplicate was accepted';
  exception when unique_violation then null;
  end;
  begin
    insert into public.donation_history (user_id,donation_date) values (donor,today+1);
    raise exception 'Future date was accepted';
  exception when check_violation then null;
  end;
  update public.profiles set is_available=false where id=donor;
  delete from public.donation_history where user_id=donor;
  if (select last_donation_date from public.profiles where id=donor) is distinct from date '2020-04-20'
    or exists(select from public.search_donors('O-','',donor::text)) then
    raise exception 'Prior date or manual visibility was lost';
  end if;
  update public.profiles set is_available=true where id=donor;
  insert into public.donation_history (user_id,donation_date) values (donor,today-120);
  if (select donation_count from public.search_donors('O-','',donor::text)) is distinct from 1::bigint then
    raise exception 'Listing did not resume or count failed';
  end if;
end $$;
select set_config('request.jwt.claim.sub', current_setting('roktodan.second_id'), true);
do $$
begin
  if exists(select from public.donation_history) then raise exception 'History exposed to another user'; end if;
end $$;
reset role;
rollback;
