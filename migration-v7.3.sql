BEGIN;
-- Preserve existing submissions; replace only the payload size check.
ALTER TABLE public.px_activity DROP CONSTRAINT IF EXISTS px_activity_payload_check;
ALTER TABLE public.px_activity ADD CONSTRAINT px_activity_payload_check CHECK(octet_length(payload::text)<9000000);
CREATE TABLE IF NOT EXISTS public.px_messages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), submission_id uuid NOT NULL REFERENCES public.px_activity(id), sender uuid NOT NULL DEFAULT auth.uid(), from_admin boolean NOT NULL, body text NOT NULL DEFAULT '' CHECK(length(body)<=2000), photos jsonb NOT NULL DEFAULT '[]' CHECK(jsonb_typeof(photos)='array' AND jsonb_array_length(photos)<=6 AND octet_length(photos::text)<8500000), created_at timestamptz NOT NULL DEFAULT now(), CHECK(length(trim(body))>0 OR jsonb_array_length(photos)>0)
);
ALTER TABLE public.px_messages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.px_messages FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.px_messages TO authenticated;
GRANT INSERT(submission_id,from_admin,body,photos) ON public.px_messages TO authenticated;
CREATE POLICY "Conversation read" ON public.px_messages FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.px_activity a WHERE a.id=submission_id AND a.kind='submission' AND (a.owner=auth.uid() OR public.is_catalogue_admin())));
CREATE POLICY "Conversation send" ON public.px_messages FOR INSERT TO authenticated WITH CHECK(sender=auth.uid() AND from_admin=public.is_catalogue_admin() AND EXISTS(SELECT 1 FROM public.px_activity a WHERE a.id=submission_id AND a.kind='submission' AND (a.owner=auth.uid() OR public.is_catalogue_admin())));
CREATE INDEX IF NOT EXISTS px_messages_thread_idx ON public.px_messages(submission_id,created_at);
COMMIT;
