-- Run once in a new Supabase project. Add the admin UUID after creating the user.
create table public.catalogue_admins (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.catalogue_admins enable row level security;
revoke all on public.catalogue_admins from anon, authenticated;
create function public.is_catalogue_admin() returns boolean language sql stable security definer set search_path = '' as $$ select exists(select 1 from public.catalogue_admins where user_id = auth.uid()); $$;
revoke all on function public.is_catalogue_admin() from public;
grant execute on function public.is_catalogue_admin() to authenticated;
create table public.product_images (product_id integer not null check(product_id between 1 and 25), slot integer not null check(slot between 0 and 20), url text not null, primary key(product_id,slot));
alter table public.product_images enable row level security;
grant select on public.product_images to anon, authenticated;
grant insert, update on public.product_images to authenticated;
create policy "Public catalogue reads" on public.product_images for select using (true);
create policy "Admin inserts" on public.product_images for insert to authenticated with check (public.is_catalogue_admin());
create policy "Admin updates" on public.product_images for update to authenticated using (public.is_catalogue_admin()) with check (public.is_catalogue_admin());
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values ('catalogue','catalogue',true,2097152,array['image/jpeg','image/png','image/webp']);
create policy "Admin uploads" on storage.objects for insert to authenticated with check (bucket_id='catalogue' and public.is_catalogue_admin());
-- Replace UUID below with the actual Auth user ID, then run separately:
-- insert into public.catalogue_admins(user_id) values ('YOUR-ADMIN-UUID');
