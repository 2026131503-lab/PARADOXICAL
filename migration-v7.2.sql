BEGIN;
ALTER TABLE public.px_activity ADD COLUMN IF NOT EXISTS remarks text NOT NULL DEFAULT '', ADD COLUMN IF NOT EXISTS published_product_id integer REFERENCES public.catalogue_edits(product_id);
GRANT UPDATE(remarks) ON public.px_activity TO authenticated;
CREATE OR REPLACE FUNCTION public.publish_submission(sid uuid, product jsonb) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE r public.px_activity%ROWTYPE; pid integer;
BEGIN
 IF NOT public.is_catalogue_admin() THEN RAISE EXCEPTION 'Admin required'; END IF;
 SELECT * INTO r FROM public.px_activity WHERE id=sid AND kind='submission' FOR UPDATE;
 IF NOT FOUND OR r.status <> 'accepted' THEN RAISE EXCEPTION 'Accepted submission required'; END IF;
 IF r.published_product_id IS NOT NULL THEN RAISE EXCEPTION 'Already published'; END IF;
 pid := (product->>'product_id')::integer;
 INSERT INTO public.catalogue_edits(product_id,name,brand,category,size,condition,price,stock,images) VALUES(pid,product->>'name',product->>'brand',product->>'category',product->>'size',product->>'condition',(product->>'price')::numeric,(product->>'stock')::integer,ARRAY(SELECT jsonb_array_elements_text(product->'images')));
 UPDATE public.px_activity SET published_product_id=pid WHERE id=sid;
 RETURN pid;
END; $$;
REVOKE ALL ON FUNCTION public.publish_submission(uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.publish_submission(uuid,jsonb) TO authenticated;
COMMIT;
