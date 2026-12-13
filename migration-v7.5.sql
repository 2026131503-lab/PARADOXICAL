BEGIN;
-- Only the submission owner or administrator may retrieve its owner's display name.
CREATE OR REPLACE FUNCTION public.px_submission_name(thread_id uuid)
RETURNS text LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
 SELECT COALESCE(NULLIF(btrim(u.raw_user_meta_data->>'full_name'),''),NULLIF(btrim(u.raw_user_meta_data->>'name'),''),split_part(u.email,'@',1),'Customer')
 FROM public.px_activity a JOIN auth.users u ON u.id=a.owner
 WHERE a.id=thread_id AND a.kind='submission'
 AND (a.owner=auth.uid() OR public.is_catalogue_admin());
$$;
REVOKE ALL ON FUNCTION public.px_submission_name(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.px_submission_name(uuid) TO authenticated;
COMMIT;
