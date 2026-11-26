-- Restrict admin-check helpers to authenticated users.
-- Anonymous visitors do not need to invoke these functions directly.

REVOKE EXECUTE
ON FUNCTION public.is_club_admin()
FROM PUBLIC, anon;

REVOKE EXECUTE
ON FUNCTION public.is_club_super_admin()
FROM PUBLIC, anon;

GRANT EXECUTE
ON FUNCTION public.is_club_admin()
TO authenticated;

GRANT EXECUTE
ON FUNCTION public.is_club_super_admin()
TO authenticated;
