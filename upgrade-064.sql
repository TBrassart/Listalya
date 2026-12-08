begin;
alter table public.lists add column color text not null default '#ff354f' check(color ~ '^#[0-9a-fA-F]{6}$'), add column icon text not null default '' check(char_length(icon)<=16);
grant update(color,icon) on public.lists to authenticated;
create or replace function public.apply_item_op(op_id uuid,kind text,item_id uuid,target_list uuid,patch jsonb) returns void language plpgsql security definer set search_path='' as $$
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
  update public.items set name=coalesce(patch->>'name',name),qty=coalesce(patch->>'qty',qty),category=coalesce(patch->>'category',category),done=coalesce((patch->>'done')::boolean,done) where id=item_id and list_id=target_list;
 else delete from public.items where id=item_id and list_id=target_list;
 end if;
end $$;

commit;
