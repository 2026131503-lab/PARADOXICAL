BEGIN;
ALTER TABLE public.px_activity DROP CONSTRAINT IF EXISTS px_activity_fulfillment_check;
UPDATE public.px_activity SET fulfillment=CASE fulfillment WHEN 'Pending' THEN 'Placed Order' WHEN 'Processing' THEN 'Waiting for Courier' WHEN 'Packed' THEN 'Waiting for Courier' WHEN 'Shipped' THEN 'In Transit' ELSE fulfillment END;
ALTER TABLE public.px_activity ALTER COLUMN fulfillment SET DEFAULT 'Placed Order';
ALTER TABLE public.px_activity ADD CONSTRAINT px_activity_fulfillment_check CHECK (fulfillment IN ('Placed Order','Waiting for Courier','In Transit','Out for Delivery','Delivered','Cancelled'));
CREATE OR REPLACE FUNCTION public.px_assign_tracking() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$
BEGIN
 IF NEW.kind='order' THEN
  IF TG_OP='UPDATE' THEN
   IF OLD.tracking<>'' THEN NEW.tracking:=OLD.tracking;
   ELSIF NEW.fulfillment<>'Cancelled' THEN NEW.tracking:='PX'||to_char(NEW.created_at AT TIME ZONE 'UTC','YYYYMMDD')||'-'||upper(replace(NEW.id::text,'-','')); END IF;
  ELSE NEW.tracking:=''; NEW.fulfillment:='Placed Order'; END IF;
 END IF;
 RETURN NEW;
END; $$;
DROP TRIGGER IF EXISTS px_assign_tracking ON public.px_activity;
CREATE TRIGGER px_assign_tracking BEFORE INSERT OR UPDATE OF fulfillment,tracking ON public.px_activity FOR EACH ROW EXECUTE FUNCTION public.px_assign_tracking();
COMMIT;
