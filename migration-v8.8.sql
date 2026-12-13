-- Existing rows retain unknown listing dates. New rows get their creation time.
BEGIN;
ALTER TABLE public.catalogue_edits ADD COLUMN IF NOT EXISTS listed_at timestamptz;
ALTER TABLE public.catalogue_edits ALTER COLUMN listed_at SET DEFAULT now();
COMMIT;
