-- Save student information from signup metadata into profiles.

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_full_name text;
  v_student_id text;
  v_faculty text;
  v_academic_year text;
begin
  v_full_name := coalesce(
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(pg_catalog.split_part(coalesce(new.email, ''), '@', 1), ''),
    'New member'
  );

  v_student_id := nullif(
    pg_catalog.btrim(new.raw_user_meta_data ->> 'student_id'), ''
  );

  v_faculty := nullif(
    pg_catalog.btrim(new.raw_user_meta_data ->> 'faculty'), ''
  );

  v_academic_year := nullif(
    pg_catalog.btrim(new.raw_user_meta_data ->> 'academic_year'), ''
  );

  if v_student_id is null
     or v_faculty is null
     or v_academic_year is null then
    raise exception 'Student ID, faculty, and academic year are required'
      using errcode = '23514';
  end if;

  insert into public.profiles (
    id,
    full_name,
    university_email,
    student_id,
    faculty,
    academic_year,
    membership_status
  )
  values (
    new.id,
    v_full_name,
    new.email,
    v_student_id,
    v_faculty,
    v_academic_year,
    'pending'
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_auth_user()
from public, anon, authenticated;
