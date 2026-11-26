-- BUC Debate Club: Initial membership and security schema

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  university_email text,
  student_id text unique,
  faculty text,
  academic_year text,
  phone text,
  avatar_url text,
  membership_status text not null default 'pending'
    check (membership_status in ('pending', 'active', 'rejected', 'suspended')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.membership_applications (
  id uuid primary key default gen_random_uuid(),
  applicant_user_id uuid references auth.users(id) on delete set null,
  full_name text not null,
  email text not null,
  phone text,
  student_id text,
  faculty text,
  academic_year text,
  motivation text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references auth.users(id) on delete set null,
  review_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null
    check (role in ('super_admin', 'admin', 'team_leader', 'member')),
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

-- Indexes
create index if not exists idx_membership_applications_status
  on public.membership_applications(status);

create index if not exists idx_membership_applications_email
  on public.membership_applications(lower(email));

create index if not exists idx_user_roles_user_id
  on public.user_roles(user_id);

-- Security helper functions
create or replace function public.is_club_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('super_admin', 'admin')
  );
$$;

create or replace function public.is_club_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role = 'super_admin'
  );
$$;

revoke all on function public.is_club_admin() from public;
revoke all on function public.is_club_super_admin() from public;
grant execute on function public.is_club_admin() to authenticated;
grant execute on function public.is_club_super_admin() to authenticated;

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.membership_applications enable row level security;
alter table public.user_roles enable row level security;

-- Profiles policies
drop policy if exists "Profiles readable by owner or admins" on public.profiles;
create policy "Profiles readable by owner or admins"
on public.profiles for select
to authenticated
using (id = (select auth.uid()) or (select public.is_club_admin()));

drop policy if exists "Admins update profiles" on public.profiles;
create policy "Admins update profiles"
on public.profiles for update
to authenticated
using ((select public.is_club_admin()))
with check ((select public.is_club_admin()));

-- Membership applications policies
drop policy if exists "Public can submit pending applications" on public.membership_applications;
create policy "Public can submit pending applications"
on public.membership_applications for insert
to anon, authenticated
with check (
  status = 'pending'
  and reviewed_by is null
  and reviewed_at is null
  and (applicant_user_id is null or applicant_user_id = (select auth.uid()))
);

drop policy if exists "Applicants and admins can read applications" on public.membership_applications;
create policy "Applicants and admins can read applications"
on public.membership_applications for select
to authenticated
using (
  applicant_user_id = (select auth.uid())
  or (select public.is_club_admin())
);

drop policy if exists "Admins review applications" on public.membership_applications;
create policy "Admins review applications"
on public.membership_applications for update
to authenticated
using ((select public.is_club_admin()))
with check ((select public.is_club_admin()));

-- Roles: users can read their own roles; admins can read all roles.
-- No client-side INSERT, UPDATE, or DELETE policies are intentionally created.
drop policy if exists "Users and admins read roles" on public.user_roles;
create policy "Users and admins read roles"
on public.user_roles for select
to authenticated
using (
  user_id = (select auth.uid())
  or (select public.is_club_admin())
);

-- Table privileges
grant select on public.profiles to authenticated;
grant update on public.profiles to authenticated;

grant insert on public.membership_applications to anon, authenticated;
grant select, update on public.membership_applications to authenticated;

grant select on public.user_roles to authenticated;


-- Explicit privilege hardening: remove inherited/default table grants
revoke all on table public.profiles
  from public, anon, authenticated;

revoke all on table public.membership_applications
  from public, anon, authenticated;

revoke all on table public.user_roles
  from public, anon, authenticated;

-- Grant only the required privileges
grant select, update on table public.profiles to authenticated;

grant insert on table public.membership_applications to anon, authenticated;
grant select, update on table public.membership_applications to authenticated;

grant select on table public.user_roles to authenticated;
