INSERT INTO public.user_roles (user_id, role)
VALUES ('d5b75c7b-873d-4f87-94d7-8ab315fc8f45'::uuid, 'super_admin')
ON CONFLICT (user_id, role) DO NOTHING;
