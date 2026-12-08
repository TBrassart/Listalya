begin;
create function public.create_list_with_items(gid uuid,title text,entries jsonb,list_color text,list_icon text) returns uuid language plpgsql security invoker set search_path='' as $$
declare lid uuid;
begin
 if auth.uid() is null or not exists(select 1 from public.members where group_id=gid and user_id=auth.uid()) then raise exception 'Forbidden'; end if;
 if jsonb_typeof(entries) is distinct from 'array' or jsonb_array_length(entries)>5000 then raise exception 'Invalid entries'; end if;
 insert into public.lists(group_id,name,color,icon) values(gid,title,list_color,list_icon) returning id into lid;
 insert into public.items(list_id,name,qty,category,done) select lid,e->>'name',coalesce(e->>'qty',''),coalesce(e->>'category',''),false from jsonb_array_elements(entries) e;
 return lid;
end $$;
revoke all on function public.create_list_with_items(uuid,text,jsonb,text,text) from public,anon;
grant execute on function public.create_list_with_items(uuid,text,jsonb,text,text) to authenticated;
commit;
