-- Server-only hosted quiz storage. Apply after 001_platform.sql.
create table public.hosted_sessions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[0-9]{6}$'),
  host_id uuid not null references public.profiles(id) on delete cascade,
  expires_at timestamptz not null,
  version integer not null default 0,
  state jsonb not null,
  created_at timestamptz not null default now()
);
create index hosted_sessions_host_idx on public.hosted_sessions(host_id, created_at desc);
create table public.hosted_players (
  id uuid primary key,
  session_id uuid not null references public.hosted_sessions(id) on delete cascade,
  data jsonb not null
);
create index hosted_players_session_idx on public.hosted_players(session_id);
create table public.hosted_responses (
  session_id uuid not null references public.hosted_sessions(id) on delete cascade,
  player_id uuid not null references public.hosted_players(id) on delete cascade,
  question_index integer not null check (question_index >= 0),
  data jsonb not null,
  primary key(session_id, player_id, question_index)
);
create table public.hosted_limits (
  bucket text primary key,
  window_start timestamptz not null,
  hits integer not null
);
alter table public.hosted_sessions enable row level security;
alter table public.hosted_players enable row level security;
alter table public.hosted_responses enable row level security;
alter table public.hosted_limits enable row level security;
revoke all on public.hosted_sessions, public.hosted_players, public.hosted_responses, public.hosted_limits from anon, authenticated;
grant all on public.hosted_sessions, public.hosted_players, public.hosted_responses, public.hosted_limits to service_role;

create function public.hosted_read(p_id uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
 select jsonb_build_object('session', to_jsonb(s),
   'players', coalesce((select jsonb_agg(to_jsonb(p)) from public.hosted_players p where p.session_id=s.id),'[]'::jsonb),
   'responses', coalesce((select jsonb_agg(to_jsonb(r)) from public.hosted_responses r where r.session_id=s.id),'[]'::jsonb))
 from public.hosted_sessions s where s.id=p_id
$$;

create function public.hosted_commit(p_id uuid, p_version integer, p_state jsonb, p_players jsonb, p_responses jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
 update public.hosted_sessions set state=p_state, version=version+1 where id=p_id and version=p_version;
 get diagnostics n = row_count;
 if n=0 then return false; end if;
 insert into public.hosted_players(id,session_id,data)
 select (x->>'id')::uuid,p_id,x->'data' from jsonb_array_elements(p_players) x
 on conflict(id) do update set data=excluded.data where hosted_players.session_id=p_id;
 insert into public.hosted_responses(session_id,player_id,question_index,data)
 select p_id,(x->>'player_id')::uuid,(x->>'question_index')::integer,x->'data' from jsonb_array_elements(p_responses) x
 on conflict(session_id,player_id,question_index) do update set data=excluded.data;
 return true;
end $$;

create function public.hosted_rate(p_bucket text, p_limit integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
 insert into public.hosted_limits(bucket,window_start,hits) values(p_bucket,now(),1)
 on conflict(bucket) do update set
 window_start=case when hosted_limits.window_start < now()-interval '1 minute' then now() else hosted_limits.window_start end,
 hits=case when hosted_limits.window_start < now()-interval '1 minute' then 1 else hosted_limits.hits+1 end
 returning hits into n;
 return n <= p_limit;
end $$;
revoke all on function public.hosted_read(uuid), public.hosted_commit(uuid,integer,jsonb,jsonb,jsonb), public.hosted_rate(text,integer) from public, anon, authenticated;
grant execute on function public.hosted_read(uuid), public.hosted_commit(uuid,integer,jsonb,jsonb,jsonb), public.hosted_rate(text,integer) to service_role;
