-- Schéma initial pour un projet Supabase Listalya neuf. Ne pas exécuter sur un projet existant.
begin;
create table public.groups(
 id uuid primary key default gen_random_uuid(),
 name text not null,
 owner_id uuid not null default auth.uid() references auth.users,
 invite uuid not null default gen_random_uuid()
);
create table public.members(
 group_id uuid references public.groups on delete cascade,
 user_id uuid references auth.users on delete cascade,
 primary key(group_id,user_id)
);
create table public.lists(
 id uuid primary key default gen_random_uuid(),
 group_id uuid not null references public.groups on delete cascade,
 name text not null check(length(name) between 1 and 100)
);
create table public.items(
 id uuid primary key default gen_random_uuid(),
 list_id uuid not null references public.lists on delete cascade,
 name text not null check(length(name) between 1 and 100),
 qty text not null default '',
 category text not null default '',
 done boolean not null default false
);
alter table public.groups enable row level security;
alter table public.members enable row level security;
alter table public.lists enable row level security;
alter table public.items enable row level security;
revoke all on public.groups,public.members,public.lists,public.items from anon,authenticated;
grant select(id,name,owner_id) on public.groups to authenticated;
grant select on public.members to authenticated;
grant select,insert,delete on public.lists,public.items to authenticated;
grant update(name) on public.lists to authenticated;
grant update(name,qty,category,done) on public.items to authenticated;
create policy own_membership on public.members for select to authenticated using(user_id=(select auth.uid()));
create policy group_read on public.groups for select to authenticated using(id in(select group_id from public.members));
create policy list_access on public.lists for all to authenticated
 using(group_id in(select group_id from public.members))
 with check(group_id in(select group_id from public.members));
create policy item_access on public.items for all to authenticated
 using(list_id in(select id from public.lists))
 with check(list_id in(select id from public.lists));
create function public.create_group(group_name text) returns uuid language plpgsql security definer set search_path='' as $$
declare gid uuid; begin
 if auth.uid() is null or length(trim(group_name)) not between 1 and 100 then raise exception 'Invalid request'; end if;
 insert into public.groups(name,owner_id) values(trim(group_name),auth.uid()) returning id into gid;
 insert into public.members values(gid,auth.uid());
 return gid;
end $$;
create function public.join_group(code uuid) returns uuid language plpgsql security definer set search_path='' as $$
declare gid uuid; begin
 if auth.uid() is null then raise exception 'Authentication required'; end if;
 select id into gid from public.groups where invite=code;
 if gid is null then raise exception 'Invalid invitation'; end if;
 insert into public.members values(gid,auth.uid()) on conflict do nothing;
 return gid;
end $$;
create function public.invite_code(gid uuid) returns uuid language sql security definer set search_path='' as $$
 select invite from public.groups where id=gid and owner_id=auth.uid()
$$;
revoke all on function public.create_group(text),public.join_group(uuid),public.invite_code(uuid) from public,anon;
grant execute on function public.create_group(text),public.join_group(uuid),public.invite_code(uuid) to authenticated;
alter publication supabase_realtime add table public.lists,public.items;
commit;
