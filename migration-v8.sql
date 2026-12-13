BEGIN;
ALTER TABLE public.catalogue_edits ADD COLUMN IF NOT EXISTS archived boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS featured boolean NOT NULL DEFAULT false, ADD COLUMN IF NOT EXISTS description text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS measurements text NOT NULL DEFAULT '';
ALTER TABLE public.px_activity ADD COLUMN IF NOT EXISTS fulfillment text NOT NULL DEFAULT 'Pending' CHECK(fulfillment IN ('Pending','Processing','Packed','Shipped','Delivered','Cancelled')), ADD COLUMN IF NOT EXISTS tracking text NOT NULL DEFAULT '';
GRANT UPDATE(fulfillment,tracking) ON public.px_activity TO authenticated;
DROP POLICY IF EXISTS "Order management" ON public.px_activity;
CREATE POLICY "Order management" ON public.px_activity FOR UPDATE TO authenticated USING(public.is_catalogue_admin() AND kind='order') WITH CHECK(public.is_catalogue_admin() AND kind='order');
ALTER TABLE public.px_content ADD COLUMN IF NOT EXISTS settings jsonb NOT NULL DEFAULT '{}';
COMMIT;
