-- Step Up - Initial Schema
-- Run this migration against your Supabase project

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─────────────────────────────────────────────
-- Tables
-- ─────────────────────────────────────────────

create table public.profiles (
  id            uuid references auth.users on delete cascade primary key,
  display_name  text not null,
  avatar_url    text,
  push_token    text,
  created_at    timestamptz default now() not null
);

create table public.groups (
  id          uuid default uuid_generate_v4() primary key,
  name        text not null,
  invite_code text unique not null default upper(substring(md5(random()::text) from 1 for 6)),
  created_by  uuid references public.profiles(id) on delete set null,
  created_at  timestamptz default now() not null
);

create table public.group_members (
  id         uuid default uuid_generate_v4() primary key,
  group_id   uuid references public.groups(id) on delete cascade not null,
  user_id    uuid references public.profiles(id) on delete cascade not null,
  hidden     boolean default false not null,
  joined_at  timestamptz default now() not null,
  unique(group_id, user_id)
);

create table public.step_records (
  id         uuid default uuid_generate_v4() primary key,
  user_id    uuid references public.profiles(id) on delete cascade not null,
  date       date not null,
  steps      integer not null default 0 check (steps >= 0),
  created_at timestamptz default now() not null,
  unique(user_id, date)
);

create table public.nudges (
  id           uuid default uuid_generate_v4() primary key,
  from_user_id uuid references public.profiles(id) on delete cascade not null,
  to_user_id   uuid references public.profiles(id) on delete cascade not null,
  group_id     uuid references public.groups(id) on delete cascade,
  type         text not null check (type in ('cheer', 'taunt')),
  created_at   timestamptz default now() not null
);

-- ─────────────────────────────────────────────
-- Indexes
-- ─────────────────────────────────────────────

create index idx_group_members_group_id    on public.group_members(group_id);
create index idx_group_members_user_id     on public.group_members(user_id);
create index idx_step_records_user_id      on public.step_records(user_id);
create index idx_step_records_date         on public.step_records(date);
create index idx_step_records_user_date    on public.step_records(user_id, date);
create index idx_nudges_to_user            on public.nudges(to_user_id);
create index idx_groups_invite_code        on public.groups(invite_code);

-- ─────────────────────────────────────────────
-- Row Level Security
-- ─────────────────────────────────────────────

alter table public.profiles      enable row level security;
alter table public.groups        enable row level security;
alter table public.group_members enable row level security;
alter table public.step_records  enable row level security;
alter table public.nudges        enable row level security;

-- profiles
create policy "profiles: any auth user can view"
  on public.profiles for select
  using (auth.role() = 'authenticated');

create policy "profiles: users insert own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles: users update own"
  on public.profiles for update
  using (auth.uid() = id);

-- groups
create policy "groups: members can view"
  on public.groups for select
  using (
    exists (
      select 1 from public.group_members gm
      where gm.group_id = groups.id
        and gm.user_id  = auth.uid()
    )
  );

create policy "groups: auth users can create"
  on public.groups for insert
  with check (auth.role() = 'authenticated');

create policy "groups: creator can update"
  on public.groups for update
  using (created_by = auth.uid());

-- group_members
create policy "group_members: co-members can view"
  on public.group_members for select
  using (
    exists (
      select 1 from public.group_members my_row
      where my_row.group_id = group_members.group_id
        and my_row.user_id  = auth.uid()
    )
  );

create policy "group_members: users can join"
  on public.group_members for insert
  with check (auth.uid() = user_id);

create policy "group_members: users update own membership"
  on public.group_members for update
  using (user_id = auth.uid());

create policy "group_members: users can leave"
  on public.group_members for delete
  using (user_id = auth.uid());

-- Allow lookup by invite_code before joining (needed for join flow)
create policy "groups: any auth user can lookup by invite_code"
  on public.groups for select
  using (auth.role() = 'authenticated');

-- step_records
create policy "step_records: visible to co-members"
  on public.step_records for select
  using (
    user_id = auth.uid()
    or exists (
      select 1
      from public.group_members gm1
      join public.group_members gm2 on gm1.group_id = gm2.group_id
      where gm1.user_id = auth.uid()
        and gm2.user_id = step_records.user_id
        and gm2.hidden  = false
    )
  );

create policy "step_records: users insert own"
  on public.step_records for insert
  with check (auth.uid() = user_id);

create policy "step_records: users update own"
  on public.step_records for update
  using (auth.uid() = user_id);

-- nudges
create policy "nudges: sender and recipient can view"
  on public.nudges for select
  using (from_user_id = auth.uid() or to_user_id = auth.uid());

create policy "nudges: auth users can send"
  on public.nudges for insert
  with check (auth.uid() = from_user_id);

-- ─────────────────────────────────────────────
-- Auto-create profile on sign-up
-- ─────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data->>'name',
      new.raw_user_meta_data->>'full_name',
      split_part(new.email, '@', 1)
    ),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────
-- Realtime publications
-- ─────────────────────────────────────────────

alter publication supabase_realtime add table public.step_records;
alter publication supabase_realtime add table public.nudges;
alter publication supabase_realtime add table public.group_members;
