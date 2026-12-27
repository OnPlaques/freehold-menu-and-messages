create or replace function public.grant_staff_role()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.email_confirmed_at is not null
     and exists (select 1 from public.staff_emails s where s.email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  else
    delete from public.user_roles where user_id = new.id and role = 'admin';
  end if;
  return new;
end $$;