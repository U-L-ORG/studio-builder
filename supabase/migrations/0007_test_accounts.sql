-- Studio Builder: test accounts.
-- A login shared with friends who try the builder. It works like any other, except that it can't publish, can't change
-- its own password, email, name or photo (one friend could lock the others out), and can't see other people's profiles.
-- Changes nothing for anyone else. How to make one: docs/SUPABASE.md, "A test login for friends".

-- The mark is in app metadata: only the project's administrators can set it, never the person.
create or replace function public.is_test_account() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from auth.users where id = auth.uid() and raw_app_meta_data -> 'test_account' = 'true'::jsonb)
$$;
revoke execute on function public.is_test_account() from public, anon;
grant execute on function public.is_test_account() to authenticated;

-- ─── Publishing ─────────────────────────────────────────────────────────────

-- As in 0004, with one addition. The `publish` function and the builder's server decide who may publish by calling
-- project_role through the API. A test account gets at most 'viewer' as the answer to that call, which both refuse.
-- The access rules use this function too, but not through that address, so a test account edits its projects as usual.
create or replace function public.project_role(pid uuid) returns text
language sql stable security definer set search_path = public as $$
  select case
    when r in ('owner', 'editor') and current_setting('request.path', true) like '%/rpc/project_role' and public.is_test_account() then 'viewer'
    else r
  end
  from (
    select role as r from project_members where project_id = pid and user_id = auth.uid()
    union all
    select public.as_project_role(m.role) from projects p
      join workspace_members m on m.workspace_id = p.workspace_id and m.user_id = auth.uid()
      where p.id = pid
  ) x order by array_position(array['owner', 'editor', 'commenter', 'viewer'], r) limit 1
$$;

-- ─── Profiles ───────────────────────────────────────────────────────────────

-- Restrictive: these narrow the rules from 0002. People who share a project still show up in it by name.
drop policy if exists "test accounts read only their own profile" on profiles;
create policy "test accounts read only their own profile" on profiles as restrictive for select to authenticated
  using (id = (select auth.uid()) or not (select public.is_test_account()));
drop policy if exists "test accounts keep their profile" on profiles;
create policy "test accounts keep their profile" on profiles as restrictive for update to authenticated
  using (not (select public.is_test_account()));

-- ─── The login ──────────────────────────────────────────────────────────────

-- To change a test account's password, take the mark off first.
create or replace function public.guard_test_login() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'The password and email of a test account can''t be changed.';
end $$;
revoke execute on function public.guard_test_login() from public, anon, authenticated;
drop trigger if exists guard_test_login on auth.users;
create trigger guard_test_login before update on auth.users for each row
  when (old.raw_app_meta_data -> 'test_account' = 'true'::jsonb and new.raw_app_meta_data -> 'test_account' = 'true'::jsonb
    and (new.encrypted_password is distinct from old.encrypted_password or new.email is distinct from old.email))
  execute function public.guard_test_login();

notify pgrst, 'reload schema';
