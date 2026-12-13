-- Run after migration-v5.sql. Preserve all existing rows and RLS policies.
BEGIN;
ALTER TABLE public.catalogue_edits DROP CONSTRAINT IF EXISTS catalogue_edits_product_id_check;
ALTER TABLE public.catalogue_edits ADD CONSTRAINT catalogue_edits_product_id_check CHECK (product_id > 0);
COMMIT;
