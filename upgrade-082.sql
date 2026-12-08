begin;
create function public.list_history(target_list uuid) returns table(kind text,created_at timestamptz)
 language sql security definer set search_path='' as $$
 select o.kind,o.created_at from public.item_ops o
 where o.list_id=target_list and exists(
  select 1 from public.lists l join public.members m on m.group_id=l.group_id
  where l.id=target_list and m.user_id=auth.uid()
 )
 order by o.created_at desc limit 100
$$;
revoke all on function public.list_history(uuid) from public,anon;
grant execute on function public.list_history(uuid) to authenticated;
commit;
