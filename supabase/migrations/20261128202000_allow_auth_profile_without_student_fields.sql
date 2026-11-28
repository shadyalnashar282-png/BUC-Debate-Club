CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_full_name text;
  v_student_id text;
  v_faculty text;
  v_academic_year text;
BEGIN
  v_full_name := coalesce(
    nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(pg_catalog.split_part(coalesce(new.email, ''), '@', 1), ''),
    'New member'
  );

  v_student_id := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'student_id'), '');
  v_faculty := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'faculty'), '');
  v_academic_year := nullif(pg_catalog.btrim(new.raw_user_meta_data ->> 'academic_year'), '');

  INSERT INTO public.profiles (
    id, full_name, university_email, student_id,
    faculty, academic_year, membership_status
  )
  VALUES (
    new.id, v_full_name, new.email, v_student_id,
    v_faculty, v_academic_year, 'pending'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN new;
END;
$function$;
