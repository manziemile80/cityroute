
-- Fix mutable search_path
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

-- Revoke public execute on security definer functions
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.notify_route_drivers() from public, anon, authenticated;

-- Replace permissive insert policy on notifications. Since trigger uses SECURITY DEFINER,
-- it bypasses RLS anyway. Restrict direct inserts to admins only.
drop policy if exists "System inserts notifications" on public.notifications;
create policy "Admins insert notifications" on public.notifications
  for insert to authenticated
  with check (public.has_role(auth.uid(),'admin'));
