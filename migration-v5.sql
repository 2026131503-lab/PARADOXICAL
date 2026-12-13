-- Run once on the existing V4 Supabase project. Preserves existing image overrides.
CREATE TABLE IF NOT EXISTS public.catalogue_edits (
 product_id integer PRIMARY KEY CHECK (product_id BETWEEN 1 AND 25),
 name text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
 brand text NOT NULL CHECK (length(brand) BETWEEN 1 AND 120),
 category text NOT NULL CHECK (length(category) BETWEEN 1 AND 120),
 size text NOT NULL CHECK (length(size) BETWEEN 1 AND 120),
 condition text NOT NULL CHECK (length(condition) BETWEEN 1 AND 120),
 price numeric(12,2) NOT NULL CHECK (price >= 0),
 stock integer NOT NULL CHECK (stock >= 0),
 images text[] NOT NULL CHECK (cardinality(images) BETWEEN 1 AND 21)
);
ALTER TABLE public.catalogue_edits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.catalogue_edits FROM anon, authenticated;
GRANT SELECT ON public.catalogue_edits TO anon, authenticated;
GRANT INSERT, UPDATE ON public.catalogue_edits TO authenticated;
DROP POLICY IF EXISTS "Catalogue public read" ON public.catalogue_edits;
CREATE POLICY "Catalogue public read" ON public.catalogue_edits FOR SELECT USING (true);
DROP POLICY IF EXISTS "Catalogue admin insert" ON public.catalogue_edits;
CREATE POLICY "Catalogue admin insert" ON public.catalogue_edits FOR INSERT TO authenticated WITH CHECK (public.is_catalogue_admin());
DROP POLICY IF EXISTS "Catalogue admin update" ON public.catalogue_edits;
CREATE POLICY "Catalogue admin update" ON public.catalogue_edits FOR UPDATE TO authenticated USING (public.is_catalogue_admin()) WITH CHECK (public.is_catalogue_admin());
