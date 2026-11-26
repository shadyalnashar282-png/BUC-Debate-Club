-- Secure membership application review.
-- Only admins and super admins may approve or reject pending applications.
-- This function does not create accounts or assign member roles.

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
BEGIN
  -- Require an authenticated admin.
  IF auth.uid() IS NULL OR NOT public.is_club_admin() THEN
    RAISE EXCEPTION 'Not authorized'
      USING ERRCODE = '42501';
  END IF;

  -- Accept only explicit review decisions.
  IF p_decision IS NULL OR p_decision NOT IN ('approved', 'rejected') THEN
    RAISE EXCEPTION 'Invalid review decision'
      USING ERRCODE = '22023';
  END IF;

  -- Keep review notes within a reasonable limit.
  IF p_review_notes IS NOT NULL AND length(p_review_notes) > 1000 THEN
    RAISE EXCEPTION 'Review notes are too long'
      USING ERRCODE = '22023';
  END IF;

  -- Update only an untouched pending application.
  RETURN QUERY
  UPDATE public.membership_applications AS ma
  SET
    status = p_decision,
    reviewed_by = auth.uid(),
    reviewed_at = pg_catalog.now(),
    review_notes = NULLIF(pg_catalog.btrim(p_review_notes), '')
  WHERE ma.id = p_application_id
    AND ma.status = 'pending'
    AND ma.reviewed_by IS NULL
    AND ma.reviewed_at IS NULL
  RETURNING ma.id, ma.status, ma.reviewed_at;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Application not found or already reviewed'
      USING ERRCODE = 'P0002';
  END IF;
END;
$function$;

-- Restrict direct RPC invocation to authenticated users.
REVOKE ALL
ON FUNCTION public.review_membership_application(uuid, text, text)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
ON FUNCTION public.review_membership_application(uuid, text, text)
TO authenticated;
