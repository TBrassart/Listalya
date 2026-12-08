begin;
create table public.item_ops(
 id uuid primary key,
 actor uuid not null references auth.users,
 list_id uuid not null,
 kind text not null,
 created_at timestamptz not null default now()
);
alter table public.item_ops enable row level security;
revoke all on public.item_ops from public,anon,authenticated;
create function public.apply_item_op(op_id uuid,kind text,item_id uuid,target_list uuid,patch jsonb) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or not exists(select 1 from public.lists l join public.members m on m.group_id=l.group_id where l.id=target_list and m.user_id=auth.uid()) then
  raise exception 'Forbidden';
 end if;
 if kind not in ('insert','update','delete') then raise exception 'Invalid operation'; end if;
 insert into public.item_ops(id,actor,list_id,kind) values(op_id,auth.uid(),target_list,kind) on conflict do nothing;
 if not found then return; end if;
 if kind='insert' then
  insert into public.items(id,list_id,name,qty,category,done)
  values(item_id,target_list,patch->>'name',coalesce(patch->>'qty',''),coalesce(patch->>'category',''),coalesce((patch->>'done')::boolean,false));
 elsif kind='update' then
  update public.items set done=coalesce((patch->>'done')::boolean,done) where id=item_id and list_id=target_list;
 else delete from public.items where id=item_id and list_id=target_list;
 end if;
end $$;
create function public.group_members(gid uuid) returns uuid[] language sql security definer set search_path='' as $$
 select coalesce(array_agg(m.user_id),'{}') from public.members m join public.groups g on g.id=m.group_id where g.id=gid and g.owner_id=auth.uid()
$$;
create function public.remove_member(gid uuid,member_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is null or member_id=auth.uid() or not exists(select 1 from public.groups where id=gid and owner_id=auth.uid()) then
  raise exception 'Forbidden';
 end if;
 delete from public.members where group_id=gid and user_id=member_id;
end $$;
revoke all on function public.apply_item_op(uuid,text,uuid,uuid,jsonb),public.group_members(uuid),public.remove_member(uuid,uuid) from public,anon;
grant execute on function public.apply_item_op(uuid,text,uuid,uuid,jsonb),public.group_members(uuid),public.remove_member(uuid,uuid) to authenticated;
commit;
