-- Run in the Supabase SQL editor or with the Supabase CLI.
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  email text not null default '',
  role text not null default 'user' check (role in ('user','admin')),
  suspended boolean not null default false,
  created_at timestamptz not null default now()
);
create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''), coalesce(new.email, ''));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.create_profile();
create table public.semesters (
  id text primary key,
  name text not null,
  position integer not null
);
insert into public.semesters values ('s1','12AI Semester 1',1), ('s2','12AI Semester 2',2);
create table public.site_settings (
  id integer primary key check (id = 1),
  default_semester text not null references public.semesters(id),
  public_access boolean not null default true
);
insert into public.site_settings values (1,'s1',true);
create table public.folders (
  id text primary key,
  semester_id text not null references public.semesters(id),
  name text not null,
  position integer not null default 0,
  visible boolean not null default true,
  unique (semester_id, name),
  unique (id, semester_id)
);
create table public.quizzes (
  id text primary key,
  folder_id text references public.folders(id) on delete restrict,
  semester_id text not null references public.semesters(id),
  content jsonb not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected','draft')),
  author_id uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  foreign key (folder_id, semester_id) references public.folders(id, semester_id)
    deferrable initially deferred
);
create function public.move_folder(p_id text, p_semester text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.folders where id = p_id for update;
  update public.folders set semester_id = p_semester where id = p_id;
  update public.quizzes set semester_id = p_semester, updated_at = now() where folder_id = p_id;
end;
$$;
revoke all on function public.move_folder(text,text) from public, anon, authenticated;
grant execute on function public.move_folder(text,text) to service_role;
create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  content jsonb not null,
  created_at timestamptz not null default now()
);
create table public.audit_events (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  detail jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create table public.user_state (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  home jsonb not null default '{}',
  bookmarks jsonb not null default '{}',
  progress jsonb not null default '{}'
);
create function public.set_user_state(p_user uuid, p_kind text, p_key text, p_value jsonb)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_kind not in ('home','bookmarks','progress') then raise exception 'Invalid state kind'; end if;
  insert into public.user_state(user_id) values (p_user) on conflict do nothing;
  if p_kind = 'home' then
    update public.user_state set home = p_value where user_id = p_user;
  elsif p_kind = 'bookmarks' then
    update public.user_state set bookmarks = jsonb_set(bookmarks, array[p_key], p_value) where user_id = p_user;
  else
    update public.user_state set progress = jsonb_set(progress, array[p_key], p_value) where user_id = p_user;
  end if;
end;
$$;
revoke all on function public.set_user_state(uuid,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.set_user_state(uuid,text,text,jsonb) to service_role;
-- All access goes through the authorized server API. No browser table grants.
do $$ declare t text; begin
  foreach t in array array['profiles','semesters','site_settings','folders','quizzes','feedback','audit_events','user_state'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
