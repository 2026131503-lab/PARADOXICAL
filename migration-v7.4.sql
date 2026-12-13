BEGIN;
ALTER TABLE public.px_messages ADD COLUMN IF NOT EXISTS read_at timestamptz;
GRANT UPDATE(read_at) ON public.px_messages TO authenticated;
DROP POLICY IF EXISTS "Recipient marks read" ON public.px_messages;
CREATE POLICY "Recipient marks read" ON public.px_messages FOR UPDATE TO authenticated
USING (read_at IS NULL AND from_admin <> public.is_catalogue_admin() AND EXISTS (SELECT 1 FROM public.px_activity a WHERE a.id=submission_id AND a.kind='submission' AND (a.owner=auth.uid() OR public.is_catalogue_admin())))
WITH CHECK (read_at IS NOT NULL AND from_admin <> public.is_catalogue_admin() AND EXISTS (SELECT 1 FROM public.px_activity a WHERE a.id=submission_id AND a.kind='submission' AND (a.owner=auth.uid() OR public.is_catalogue_admin())));
COMMIT;
