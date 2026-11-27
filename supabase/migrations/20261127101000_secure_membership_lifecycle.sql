-- BUC Debate Club: Secure membership lifecycle
-- Registration is handled by Supabase Auth.
-- Applications require an authenticated, email-confirmed account.
-- Approval activates the profile and grants member role atomically.

-- One pending application per account.
CREATE UNIQUE INDEX IF NOT EXISTS
  idx_membership_applications_one_pending_per_user
ON public.membership_applications (applicant_user_id)
WHERE applicant_user_id IS NOT NULL
  AND status = 'pending';

-- Remove direct client-side application insertion and updates.
REVOKE INSERT ON public.membership_applications
FROM PUBLIC, anon, authenticated;

REVOKE UPDATE ON public.membership_applications
FROM PUBLIC, anon, authenticated;

-- Submit an application using the authenticated user's verified email.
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
SET search_path = ''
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

  IF p_phone IS NOT NULL AND pg_catalog.length(p_phone) > 30
     OR p_student_id IS NOT NULL AND pg_catalog.length(p_student_id) > 60
     OR p_faculty IS NOT NULL AND pg_catalog.length(p_faculty) > 120
     OR p_academic_year IS NOT NULL AND pg_catalog.length(p_academic_year) > 60
     OR p_motivation IS NOT NULL AND pg_catalog.length(p_motivation) > 1500 THEN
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
    applicant_user_id,
    full_name,
    email,
    phone,
    student_id,
    faculty,
    academic_year,
    motivation
  )
  VALUES (
    v_user_id,
    pg_catalog.btrim(p_full_name),
    v_email,
    NULLIF(pg_catalog.btrim(p_phone), ''),
    NULLIF(pg_catalog.btrim(p_student_id), ''),
    NULLIF(pg_catalog.btrim(p_faculty), ''),
    NULLIF(pg_catalog.btrim(p_academic_year), ''),
    NULLIF(pg_catalog.btrim(p_motivation), '')
  )
  RETURNING id INTO v_application_id;

  UPDATE public.profiles
  SET
    full_name = pg_catalog.btrim(p_full_name),
    university_email = v_email,
    phone = NULLIF(pg_catalog.btrim(p_phone), ''),
    student_id = NULLIF(pg_catalog.btrim(p_student_id), ''),
    faculty = NULLIF(pg_catalog.btrim(p_faculty), ''),
    academic_year = NULLIF(pg_catalog.btrim(p_academic_year), ''),
    membership_status = 'pending',
    updated_at = pg_catalog.now()
  WHERE id = v_user_id;

  RETURN v_application_id;
END;
$function$;

REVOKE ALL
ON FUNCTION public.submit_membership_application(
  text, text, text, text, text, text
)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
ON FUNCTION public.submit_membership_application(
  text, text, text, text, text, text
)
TO authenticated;

-- Review and activate membership in one database transaction.
CREATE OR REPLACE FUNCTION public.review_membership_application(
  p_application_id uuid,
  p_decision text,
  p_review_notes text DEFAULT NULL
)
RETURNS TABLE (
  application_id uuid,
  application_status text,
  reviewed_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  v_applicant_user_id uuid;
  v_application_email text;
  v_applicant_email text;
  v_email_confirmed_at timestamptz;
  v_reviewed_at timestamptz := pg_catalog.now();
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_club_admin() THEN
    RAISE EXCEPTION 'Not authorized'
      USING ERRCODE = '42501';
  END IF;

  IF p_decision IS NULL
     OR p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid review decision'
      USING ERRCODE = '22023';
  END IF;

  IF p_review_notes IS NOT NULL
     AND pg_catalog.length(p_review_notes) > 1000 THEN
    RAISE EXCEPTION 'Review notes are too long'
      USING ERRCODE = '22023';
  END IF;

  SELECT ma.applicant_user_id, ma.email
  INTO v_applicant_user_id, v_application_email
  FROM public.membership_applications AS ma
  WHERE ma.id = p_application_id
    AND ma.status = 'pending'
    AND ma.reviewed_by IS NULL
    AND ma.reviewed_at IS NULL
  FOR UPDATE;

  IF NOT FOUND OR v_applicant_user_id IS NULL THEN
    RAISE EXCEPTION 'Application not found, unlinked, or already reviewed'
      USING ERRCODE = 'P0002';
  END IF;

  IF v_applicant_user_id = auth.uid() THEN
    RAISE EXCEPTION 'You cannot review your own application'
      USING ERRCODE = '42501';
  END IF;

  IF p_decision = 'approved' THEN
      IF EXISTS (
        SELECT 1
        FROM public.user_roles AS ur
        WHERE ur.user_id = v_applicant_user_id
      ) THEN
        RAISE EXCEPTION 'Applicant already has a club role'
          USING ERRCODE = '23505';
      END IF;

    SELECT u.email, u.email_confirmed_at
    INTO v_applicant_email, v_email_confirmed_at
    FROM auth.users AS u
    WHERE u.id = v_applicant_user_id;

    IF v_applicant_email IS NULL
       OR v_email_confirmed_at IS NULL
       OR pg_catalog.lower(pg_catalog.btrim(v_applicant_email))
          <> pg_catalog.lower(pg_catalog.btrim(v_application_email)) THEN
      RAISE EXCEPTION 'Applicant email is no longer verified or does not match'
        USING ERRCODE = '23514';
    END IF;

    UPDATE public.profiles
    SET
      membership_status = 'active',
      updated_at = v_reviewed_at
    WHERE id = v_applicant_user_id
      AND membership_status = 'pending';

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Applicant profile is not eligible for activation'
        USING ERRCODE = '23514';
    END IF;

    INSERT INTO public.user_roles (user_id, role, assigned_by)
    VALUES (v_applicant_user_id, 'member', auth.uid())
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    UPDATE public.profiles
    SET
      membership_status = 'rejected',
      updated_at = v_reviewed_at
    WHERE id = v_applicant_user_id
      AND membership_status = 'pending';

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Applicant profile is not eligible for rejection'
        USING ERRCODE = '23514';
    END IF;
  END IF;

  RETURN QUERY
  UPDATE public.membership_applications AS ma
  SET
    status = p_decision,
    reviewed_by = auth.uid(),
    reviewed_at = v_reviewed_at,
    review_notes = NULLIF(pg_catalog.btrim(p_review_notes), '')
  WHERE ma.id = p_application_id
  RETURNING ma.id, ma.status, ma.reviewed_at;
END;
$function$;

REVOKE ALL
ON FUNCTION public.review_membership_application(uuid, text, text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
ON FUNCTION public.review_membership_application(uuid, text, text)
TO authenticated;
