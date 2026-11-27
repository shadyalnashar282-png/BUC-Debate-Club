CREATE OR REPLACE FUNCTION public.submit_membership_application(
  p_full_name text,
  p_phone text DEFAULT NULL,
  p_student_id text DEFAULT NULL,
  p_faculty text DEFAULT NULL,
  p_academic_year text DEFAULT NULL,
  p_motivation text DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_email text;
  v_email_confirmed_at timestamptz;
  v_profile_status text;
  v_application_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Authentication required'
      USING ERRCODE = '42501';
  END IF;

  SELECT u.email, u.email_confirmed_at
  INTO v_email, v_email_confirmed_at
  FROM auth.users AS u
  WHERE u.id = v_user_id;

  IF v_email IS NULL OR v_email_confirmed_at IS NULL THEN
    RAISE EXCEPTION 'A confirmed email address is required'
      USING ERRCODE = '42501';
  END IF;

  IF p_full_name IS NULL
     OR pg_catalog.length(pg_catalog.btrim(p_full_name)) NOT BETWEEN 2 AND 120 THEN
    RAISE EXCEPTION 'Invalid full name'
      USING ERRCODE = '22023';
  END IF;

  IF p_student_id IS NULL OR pg_catalog.btrim(p_student_id) = ''
     OR p_faculty IS NULL OR pg_catalog.btrim(p_faculty) = ''
     OR p_academic_year IS NULL OR pg_catalog.btrim(p_academic_year) = '' THEN
    RAISE EXCEPTION 'Student ID, faculty, and academic year are required'
      USING ERRCODE = '22023';
  END IF;

  IF (p_phone IS NOT NULL AND pg_catalog.length(p_phone) > 30)
     OR pg_catalog.length(pg_catalog.btrim(p_student_id)) > 60
     OR pg_catalog.length(pg_catalog.btrim(p_faculty)) > 120
     OR pg_catalog.length(pg_catalog.btrim(p_academic_year)) > 60
     OR (p_motivation IS NOT NULL AND pg_catalog.length(p_motivation) > 1500) THEN
    RAISE EXCEPTION 'One or more application fields are too long'
      USING ERRCODE = '22023';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.user_roles AS ur
    WHERE ur.user_id = v_user_id
      AND ur.role IN ('super_admin', 'admin', 'team_leader', 'member')
  ) THEN
    RAISE EXCEPTION 'This account already has a club role'
      USING ERRCODE = '23505';
  END IF;

  SELECT p.membership_status
  INTO v_profile_status
  FROM public.profiles AS p
  WHERE p.id = v_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_profile_status IN ('active', 'suspended') THEN
    RAISE EXCEPTION 'This account cannot submit a membership application'
      USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.membership_applications (
    applicant_user_id, full_name, email, phone,
    student_id, faculty, academic_year, motivation
  )
  VALUES (
    v_user_id,
    pg_catalog.btrim(p_full_name),
    v_email,
    NULLIF(pg_catalog.btrim(p_phone), ''),
    pg_catalog.btrim(p_student_id),
    pg_catalog.btrim(p_faculty),
    pg_catalog.btrim(p_academic_year),
    NULLIF(pg_catalog.btrim(p_motivation), '')
  )
  RETURNING id INTO v_application_id;

  UPDATE public.profiles
  SET
    full_name = pg_catalog.btrim(p_full_name),
    university_email = v_email,
    phone = NULLIF(pg_catalog.btrim(p_phone), ''),
    student_id = pg_catalog.btrim(p_student_id),
    faculty = pg_catalog.btrim(p_faculty),
    academic_year = pg_catalog.btrim(p_academic_year),
    membership_status = 'pending',
    updated_at = pg_catalog.now()
  WHERE id = v_user_id;

  RETURN v_application_id;
END;
$function$;

REVOKE ALL ON FUNCTION public.submit_membership_application(text,text,text,text,text,text)
FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.submit_membership_application(text,text,text,text,text,text)
TO authenticated;
