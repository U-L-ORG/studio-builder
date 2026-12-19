-- Studio Builder: team workspaces.
-- A project lives in one workspace. Everyone in the workspace can open it, with their workspace role.
-- Sharing a single project with someone outside the workspace still works as before.

-- ─── Tables ─────────────────────────────────────────────────────────────────

alter table workspace_members drop constraint if exists workspace_members_role_check;
alter table workspace_members add constraint workspace_members_role_check
  check (role in ('owner', 'admin', 'editor', 'commenter', 'viewer'));
create index if not exists workspace_members_user on workspace_members (user_id);

create table if not exists folders (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  name text not null check (length(trim(name)) between 1 and 80),
  created_at timestamptz not null default now()
);
create index if not exists folders_workspace on folders (workspace_id);

-- People invited before their first sign-in. Claimed by accept_invites().
create table if not exists workspace_invites (
  workspace_id uuid not null references workspaces(id) on delete cascade,
  email text not null check (email = lower(trim(email))),
  role text not null check (role in ('admin', 'editor', 'commenter', 'viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, email)
);

-- One invite link per workspace. Making a new one stops the old one.
create table if not exists workspace_links (
  workspace_id uuid primary key references workspaces(id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  role text not null check (role in ('editor', 'commenter', 'viewer')),
  created_at timestamptz not null default now()
);

create table if not exists project_views (
  project_id uuid not null references projects(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  viewed_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

alter table projects add column if not exists folder_id uuid references folders(id) on delete set null;
alter table projects add column if not exists archived_at timestamptz;
create index if not exists projects_workspace on projects (workspace_id);

-- ─── Roles ──────────────────────────────────────────────────────────────────

create or replace function public.workspace_role(ws uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from workspace_members where workspace_id = ws and user_id = auth.uid()
$$;

-- A workspace role as a project role: the workspace's owner and admins manage every project in it.
create or replace function public.as_project_role(r text) returns text
language sql immutable set search_path = public as $$
  select case when r = 'admin' then 'owner' else r end
$$;

-- The caller's role in a project: the stronger of their own share and their workspace role. Null = no access.
-- Every access rule from 0002 (pages, versions, comments, files, live channels) goes through this.
create or replace function public.project_role(pid uuid) returns text
language sql stable security definer set search_path = public as $$
  select r from (
    select role as r from project_members where project_id = pid and user_id = auth.uid()
    union all
    select public.as_project_role(m.role) from projects p
      join workspace_members m on m.workspace_id = p.workspace_id and m.user_id = auth.uid()
      where p.id = pid
  ) x order by array_position(array['owner', 'editor', 'commenter', 'viewer'], r) limit 1
$$;

create or replace function public.project_role_text(pid text) returns text
language sql stable security definer set search_path = public as $$
  select public.project_role(id) from projects where id::text = pid
$$;

-- ─── Workspaces ─────────────────────────────────────────────────────────────

-- For triggers and the functions below; not callable by users.
create or replace function public.new_workspace(uid uuid, p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
declare ws uuid;
begin
  insert into workspaces (name, owner_id) values (coalesce(nullif(left(trim(p_name), 80), ''), 'My workspace'), uid) returning id into ws;
  insert into workspace_members (workspace_id, user_id, role) values (ws, uid, 'owner');
  return ws;
end $$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, display_name)
  values (new.id, new.email, split_part(new.email, '@', 1))
  on conflict (id) do update set email = excluded.email;
  if not exists (select 1 from workspaces where owner_id = new.id) then
    perform public.new_workspace(new.id, split_part(new.email, '@', 1) || '''s workspace');
  end if;
  return new;
end $$;

-- People and projects from before this migration: everyone gets a workspace, and their projects move into it.
do $$
declare p record;
begin
  for p in select id, coalesce(nullif(display_name, ''), split_part(email, '@', 1)) as who from profiles where not exists (select 1 from workspaces w where w.owner_id = profiles.id) loop
    perform public.new_workspace(p.id, p.who || '''s workspace');
  end loop;
end $$;
insert into workspace_members (workspace_id, user_id, role) select id, owner_id, 'owner' from workspaces
  on conflict (workspace_id, user_id) do update set role = 'owner';
alter table projects disable trigger guard_project_update;
update projects set workspace_id = (select w.id from workspaces w where w.owner_id = projects.owner_id order by w.created_at, w.id limit 1)
  where workspace_id is null;
alter table projects enable trigger guard_project_update;
alter table projects alter column workspace_id set not null;

create or replace function public.create_workspace(p_name text) returns uuid
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if nullif(trim(p_name), '') is null then raise exception 'Give the workspace a name.'; end if;
  return public.new_workspace(auth.uid(), p_name);
end $$;

-- Only an empty workspace can be deleted, so projects are never lost with it.
create or replace function public.delete_workspace(ws uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.workspace_role(ws) is distinct from 'owner' then raise exception 'Only the owner can delete this workspace.'; end if;
  if exists (select 1 from projects where workspace_id = ws) then raise exception 'Move or delete its projects first, including archived ones.'; end if;
  if (select count(*) from workspaces where owner_id = auth.uid()) < 2 then raise exception 'This is your only workspace.'; end if;
  delete from workspaces where id = ws;
end $$;

-- ─── People ─────────────────────────────────────────────────────────────────

-- Add someone by email. Returns 'added', or 'invited' when they haven't signed in yet.
create or replace function public.invite_to_workspace(ws uuid, p_email text, p_role text) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid; e text := lower(trim(p_email));
begin
  if coalesce(public.workspace_role(ws) in ('owner', 'admin'), false) = false then raise exception 'Only the owner and admins can invite people.'; end if;
  if p_role is null or p_role not in ('admin', 'editor', 'commenter', 'viewer') then raise exception 'Unknown role.'; end if;
  if e is null or e !~ '^[^@\s]+@[^@\s]+$' then raise exception 'That isn''t an email address.'; end if;
  select id into uid from profiles where lower(email) = e;
  if uid is null then
    insert into workspace_invites (workspace_id, email, role) values (ws, e, p_role)
      on conflict (workspace_id, email) do update set role = excluded.role;
    return 'invited';
  end if;
  if exists (select 1 from workspace_members where workspace_id = ws and user_id = uid) then raise exception 'They are already in this workspace.'; end if;
  insert into workspace_members (workspace_id, user_id, role) values (ws, uid, p_role);
  return 'added';
end $$;

-- Claim invites sent to the caller's confirmed email. Returns how many workspaces they joined.
create or replace function public.accept_invites() returns int
language plpgsql security definer set search_path = public as $$
declare e text; n int;
begin
  select lower(email) into e from auth.users where id = auth.uid() and email_confirmed_at is not null;
  if e is null then return 0; end if;
  insert into workspace_members (workspace_id, user_id, role)
    select workspace_id, auth.uid(), role from workspace_invites where email = e
    on conflict (workspace_id, user_id) do nothing;
  get diagnostics n = row_count;
  delete from workspace_invites where email = e;
  return n;
end $$;

-- Turn the invite link on with a role (always a new link), or off with null.
create or replace function public.set_workspace_link(ws uuid, p_role text) returns uuid
language plpgsql security definer set search_path = public as $$
declare t uuid;
begin
  if coalesce(public.workspace_role(ws) in ('owner', 'admin'), false) = false then raise exception 'Only the owner and admins can change the invite link.'; end if;
  delete from workspace_links where workspace_id = ws;
  if p_role is null then return null; end if;
  insert into workspace_links (workspace_id, role) values (ws, p_role) returning token into t;
  return t;
end $$;

-- Join with an invite link. Returns the workspace, or null if the link is off or was replaced.
create or replace function public.join_workspace(p_token uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare l workspace_links;
begin
  if auth.uid() is null then return null; end if;
  select * into l from workspace_links where token = p_token;
  if l.workspace_id is null then return null; end if;
  insert into workspace_members (workspace_id, user_id, role) values (l.workspace_id, auth.uid(), l.role)
    on conflict (workspace_id, user_id) do nothing;
  return l.workspace_id;
end $$;

-- Leaving or being removed ends all access to the workspace's projects. Projects they made go to its owner.
create or replace function public.after_workspace_leave() returns trigger
language plpgsql security definer set search_path = public as $$
declare boss uuid;
begin
  select owner_id into boss from workspaces where id = old.workspace_id;
  if boss is null or boss = old.user_id then return old; end if;
  update projects set owner_id = boss where workspace_id = old.workspace_id and owner_id = old.user_id;
  delete from project_members m using projects p
    where m.project_id = p.id and p.workspace_id = old.workspace_id and m.user_id = old.user_id;
  return old;
end $$;
drop trigger if exists after_workspace_leave on workspace_members;
create trigger after_workspace_leave after delete on workspace_members
  for each row execute function public.after_workspace_leave();

-- Deleting an account takes its empty workspaces along. One with projects or other people blocks the deletion, so nothing is lost.
create or replace function public.before_profile_delete() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from workspaces w where w.owner_id = old.id
    and not exists (select 1 from projects p where p.workspace_id = w.id)
    and not exists (select 1 from workspace_members m where m.workspace_id = w.id and m.user_id <> old.id);
  return old;
end $$;
drop trigger if exists before_profile_delete on profiles;
create trigger before_profile_delete before delete on profiles
  for each row execute function public.before_profile_delete();

-- ─── Projects ───────────────────────────────────────────────────────────────

-- Who may change what on a project. Functions that run as the database owner check access themselves.
create or replace function public.guard_project_update() returns trigger
language plpgsql set search_path = public as $$
begin
  if current_user = 'authenticated' then
    if (new.link_role is distinct from old.link_role or new.owner_id is distinct from old.owner_id)
       and public.project_role(old.id) is distinct from 'owner' then
      raise exception 'Only the owner can change who has access.';
    end if;
    if new.archived_at is distinct from old.archived_at and public.project_role(old.id) is distinct from 'owner' then
      raise exception 'Only the project''s owner or a workspace admin can archive it.';
    end if;
    if new.folder_id is distinct from old.folder_id
       and coalesce(public.workspace_role(old.workspace_id) in ('owner', 'admin', 'editor'), false) = false then
      raise exception 'Only people who can edit in this workspace can file its projects.';
    end if;
  end if;
  if new.folder_id is not null and new.folder_id is distinct from old.folder_id
     and not exists (select 1 from folders f where f.id = new.folder_id and f.workspace_id = new.workspace_id) then
    raise exception 'That folder is in another workspace.';
  end if;
  -- Filing or archiving isn't an edit.
  if new.doc is distinct from old.doc or new.name is distinct from old.name then new.updated_at := now(); end if;
  return new;
end $$;

-- Editing a page counts as editing its project.
create or replace function public.touch_project() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update projects set updated_at = now() where id = new.project_id;
  return new;
end $$;
drop trigger if exists touch_project on pages;
create trigger touch_project after insert or update of tree, route on pages
  for each row execute function public.touch_project();

drop function if exists public.create_project(text, jsonb, jsonb);
create or replace function public.create_project(p_name text, p_doc jsonb, p_tree jsonb, p_workspace uuid default null, p_folder uuid default null) returns uuid
language plpgsql security definer set search_path = public as $$
declare pid uuid; ws uuid := p_workspace;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  if ws is null then select id into ws from workspaces where owner_id = auth.uid() order by created_at, id limit 1; end if;
  if coalesce(public.workspace_role(ws) in ('owner', 'admin', 'editor'), false) = false then raise exception 'You can''t add projects to this workspace.'; end if;
  if p_folder is not null and not exists (select 1 from folders where id = p_folder and workspace_id = ws) then raise exception 'That folder is in another workspace.'; end if;
  insert into projects (name, owner_id, doc, workspace_id, folder_id)
    values (coalesce(nullif(trim(p_name), ''), 'Untitled project'), auth.uid(), p_doc, ws, p_folder) returning id into pid;
  insert into project_members (project_id, user_id, role) values (pid, auth.uid(), 'owner');
  insert into pages (project_id, route, tree) values (pid, '/', p_tree);
  return pid;
end $$;

create or replace function public.move_project(pid uuid, ws uuid) returns void
language plpgsql security definer set search_path = public as $$
begin
  if public.project_role(pid) is distinct from 'owner' then raise exception 'Only the project''s owner or a workspace admin can move it.'; end if;
  if coalesce(public.workspace_role(ws) in ('owner', 'admin', 'editor'), false) = false then raise exception 'You can''t add projects to that workspace.'; end if;
  update projects set workspace_id = ws, folder_id = null where id = pid;
end $$;

-- Owner or workspace admin shares one project by email. Never changes the project's owner.
create or replace function public.share_project(pid uuid, p_email text, p_role text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if public.project_role(pid) is distinct from 'owner' then raise exception 'Only the owner can share this project.'; end if;
  if p_role is null or p_role not in ('editor', 'commenter', 'viewer') then raise exception 'Unknown role.'; end if;
  select id into uid from profiles where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'No one with that email has signed in yet. Ask them to sign in once, then share again.'; end if;
  if uid = auth.uid() then raise exception 'You already have full access to this project.'; end if;
  if exists (select 1 from project_members where project_id = pid and user_id = uid and role = 'owner') then raise exception 'They own this project.'; end if;
  insert into project_members (project_id, user_id, role) values (pid, uid, p_role)
    on conflict (project_id, user_id) do update set role = excluded.role;
end $$;

-- Open a project: join through its shared link if needed, and remember when it was viewed.
create or replace function public.join_project(pid uuid) returns text
language plpgsql security definer set search_path = public as $$
declare r text;
begin
  if auth.uid() is null then return null; end if;
  r := public.project_role(pid);
  if r is null then
    select link_role into r from projects where id = pid;
    if r is null then return null; end if;
    insert into project_members (project_id, user_id, role) values (pid, auth.uid(), r);
  end if;
  insert into project_views (project_id, user_id) values (pid, auth.uid())
    on conflict (project_id, user_id) do update set viewed_at = now();
  return r;
end $$;

-- Every project the caller can open, with their role and when they last viewed it.
create or replace function public.my_projects()
returns table (id uuid, name text, workspace_id uuid, folder_id uuid, archived_at timestamptz, updated_at timestamptz, viewed_at timestamptz, role text)
language sql stable security definer set search_path = public as $$
  select p.id, p.name, p.workspace_id, p.folder_id, p.archived_at, p.updated_at, v.viewed_at, public.project_role(p.id)
  from projects p
  left join project_views v on v.project_id = p.id and v.user_id = auth.uid()
  where p.id in (
    select project_id from project_members where user_id = auth.uid()
    union
    select q.id from projects q join workspace_members m on m.workspace_id = q.workspace_id where m.user_id = auth.uid()
  )
$$;

-- Everyone who can open a project. via: 'workspace' when their access comes from (or includes) the workspace.
create or replace function public.project_people(pid uuid)
returns table (user_id uuid, role text, email text, display_name text, via text)
language sql stable security definer set search_path = public as $$
  select distinct on (x.user_id) x.user_id, x.role, f.email, f.display_name,
    case when bool_or(x.via = 'workspace') over (partition by x.user_id) then 'workspace' else 'project' end
  from (
    select m.user_id, m.role, 'project' as via from project_members m where m.project_id = pid
    union all
    select m.user_id, public.as_project_role(m.role), 'workspace' from workspace_members m
      join projects p on p.workspace_id = m.workspace_id where p.id = pid
  ) x join profiles f on f.id = x.user_id
  where public.project_role(pid) is not null
  order by x.user_id, array_position(array['owner', 'editor', 'commenter', 'viewer'], x.role)
$$;

-- ─── Access rules ───────────────────────────────────────────────────────────

alter table folders enable row level security;
alter table workspace_invites enable row level security;
alter table workspace_links enable row level security;
alter table project_views enable row level security;
-- project_views has no policies: it is only read and written through the functions above.

create policy "members read workspace" on workspaces for select to authenticated
  using (public.workspace_role(id) is not null);
create policy "admins rename workspace" on workspaces for update to authenticated
  using (public.workspace_role(id) in ('owner', 'admin'));

create policy "members see workspace members" on workspace_members for select to authenticated
  using (public.workspace_role(workspace_id) is not null);
create policy "admins change workspace roles" on workspace_members for update to authenticated
  using (public.workspace_role(workspace_id) in ('owner', 'admin') and role <> 'owner' and user_id <> auth.uid())
  with check (role in ('admin', 'editor', 'commenter', 'viewer'));
create policy "admins remove, anyone leaves" on workspace_members for delete to authenticated
  using (role <> 'owner' and (user_id = auth.uid() or public.workspace_role(workspace_id) in ('owner', 'admin')));

create policy "members read folders" on folders for select to authenticated
  using (public.workspace_role(workspace_id) is not null);
create policy "editors write folders" on folders for all to authenticated
  using (public.workspace_role(workspace_id) in ('owner', 'admin', 'editor'))
  with check (public.workspace_role(workspace_id) in ('owner', 'admin', 'editor'));

create policy "admins read invites" on workspace_invites for select to authenticated
  using (public.workspace_role(workspace_id) in ('owner', 'admin'));
create policy "admins cancel invites" on workspace_invites for delete to authenticated
  using (public.workspace_role(workspace_id) in ('owner', 'admin'));
create policy "admins read invite link" on workspace_links for select to authenticated
  using (public.workspace_role(workspace_id) in ('owner', 'admin'));

-- Workspace admins count as owners of a project, so protect the real owner's own row.
drop policy if exists "owners change roles" on project_members;
create policy "owners change roles" on project_members for update to authenticated
  using (public.project_role(project_id) = 'owner' and user_id <> auth.uid() and role <> 'owner')
  with check (role in ('editor', 'commenter', 'viewer'));
drop policy if exists "owners remove, anyone leaves" on project_members;
create policy "owners remove, anyone leaves" on project_members for delete to authenticated
  using (role <> 'owner' and (user_id = auth.uid() or public.project_role(project_id) = 'owner'));

-- ─── Grants ─────────────────────────────────────────────────────────────────

revoke all on workspaces, workspace_members, folders, workspace_invites, workspace_links, project_views from public, anon, authenticated;
grant select on workspaces, workspace_members, folders, workspace_invites, workspace_links to authenticated;
grant update (name) on workspaces to authenticated;
grant update (role), delete on workspace_members to authenticated;
grant insert (workspace_id, name), update (name), delete on folders to authenticated;
grant delete on workspace_invites to authenticated;
grant update (folder_id, archived_at) on projects to authenticated;

revoke execute on function public.new_workspace(uuid, text) from public, anon, authenticated;
revoke execute on function public.handle_new_user(), public.touch_project(), public.after_workspace_leave(), public.before_profile_delete() from public, anon, authenticated;
revoke execute on function
  public.workspace_role(uuid), public.as_project_role(text), public.create_workspace(text), public.delete_workspace(uuid),
  public.invite_to_workspace(uuid, text, text), public.accept_invites(), public.set_workspace_link(uuid, text), public.join_workspace(uuid),
  public.create_project(text, jsonb, jsonb, uuid, uuid), public.move_project(uuid, uuid), public.my_projects(), public.project_people(uuid)
  from public, anon;
grant execute on function
  public.workspace_role(uuid), public.as_project_role(text), public.create_workspace(text), public.delete_workspace(uuid),
  public.invite_to_workspace(uuid, text, text), public.accept_invites(), public.set_workspace_link(uuid, text), public.join_workspace(uuid),
  public.create_project(text, jsonb, jsonb, uuid, uuid), public.move_project(uuid, uuid), public.my_projects(), public.project_people(uuid)
  to authenticated;

-- Tell the API about the new functions straight away.
notify pgrst, 'reload schema';
