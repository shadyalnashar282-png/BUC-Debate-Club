-- Prevent direct client-side edits to membership applications.
-- Application review will be handled by a dedicated secure RPC.

DROP POLICY IF EXISTS "Admins review applications"
ON public.membership_applications;

REVOKE UPDATE
ON TABLE public.membership_applications
FROM anon, authenticated;
