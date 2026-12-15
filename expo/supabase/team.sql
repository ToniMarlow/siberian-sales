-- Apply only to the chosen Supabase project. Membership is provisioned by
-- the database owner after verifying each Google account. No public sign-up
-- can grant access to another person's customers.
begin;
create table public.siberian_teams (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(title) between 1 and 100)
);
create table public.siberian_members (
 team_id uuid references public.siberian_teams(id) on delete cascade,
 user_id uuid references auth.users(id) on delete cascade,
 primary key(team_id,user_id)
);
create index siberian_user_teams on public.siberian_members(user_id,team_id);
create table public.siberian_ledger (
 team_id uuid primary key references public.siberian_teams(id) on delete cascade,
 revision bigint not null default 0,
 snapshot jsonb not null check(jsonb_typeof(snapshot)='object'
   and snapshot ?& array['products','sales']
   and jsonb_typeof(snapshot->'products')='array'
   and jsonb_typeof(snapshot->'sales')='array'),
 editor uuid not null default auth.uid(),
 updated_at timestamptz not null default now()
);
alter table public.siberian_teams enable row level security;
alter table public.siberian_members enable row level security;
alter table public.siberian_ledger enable row level security;
revoke all on public.siberian_teams,public.siberian_members,public.siberian_ledger from public,anon,authenticated;
grant select on public.siberian_teams,public.siberian_members,public.siberian_ledger to authenticated;
create policy own_membership on public.siberian_members for select to authenticated
 using(user_id=(select auth.uid()) and (select auth.jwt())->'app_metadata'->>'provider'='google');
create policy member_team on public.siberian_teams for select to authenticated
 using(id in (select team_id from public.siberian_members));
create policy member_ledger on public.siberian_ledger for select to authenticated
 using(team_id in (select team_id from public.siberian_members));
-- Compare-and-swap: failed writes must retain the pending local change.
create function public.siberian_save(p_team uuid,p_revision bigint,p_snapshot jsonb)
returns bigint language plpgsql security definer set search_path='' as $$
declare next_revision bigint;
begin
 if (auth.jwt()->'app_metadata'->>'provider') is distinct from 'google'
 or not exists (select 1 from public.siberian_members where team_id=p_team and user_id=auth.uid())
 then raise exception 'access denied' using errcode='42501'; end if;
 if p_revision=-1 then
   insert into public.siberian_ledger(team_id,snapshot,editor)
   values(p_team,p_snapshot,auth.uid()) on conflict do nothing returning revision into next_revision;
 else
   update public.siberian_ledger set snapshot=p_snapshot,revision=revision+1,
    editor=auth.uid(),updated_at=now() where team_id=p_team and revision=p_revision
    returning revision into next_revision;
 end if;
 if next_revision is null then raise exception 'revision conflict' using errcode='40001'; end if;
 return next_revision;
end $$;
revoke all on function public.siberian_save(uuid,bigint,jsonb) from public,anon;
grant execute on function public.siberian_save(uuid,bigint,jsonb) to authenticated;
commit;
