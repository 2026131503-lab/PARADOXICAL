BEGIN;
-- Admin-only atomic removal of an unpublished submission and its messages.
CREATE OR REPLACE FUNCTION public.remove_unpublished_submission(submission_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF NOT coalesce(public.is_catalogue_admin(), false) THEN
        RAISE EXCEPTION 'Administrator access required';
    END IF;
    PERFORM 1 FROM public.px_activity a
    WHERE a.id = $1 AND a.kind = 'submission'
      AND a.published_product_id IS NULL
    FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Submission not found or already published';
    END IF;
    DELETE FROM public.px_messages m WHERE m.submission_id = $1;
    DELETE FROM public.px_activity a WHERE a.id = $1;
END;
$$;
REVOKE ALL ON FUNCTION public.remove_unpublished_submission(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_unpublished_submission(uuid) TO authenticated;
COMMIT;
