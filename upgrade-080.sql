begin;
create or replace function public.rotate_invite(gid uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 update public.groups set invite=gen_random_uuid() where id=gid and owner_id=auth.uid() returning invite into result;
 if result is null then raise exception 'Forbidden'; end if;
 return result;
end $$;
revoke all on function public.rotate_invite(uuid) from public,anon;
grant execute on function public.rotate_invite(uuid) to authenticated;
commit;
