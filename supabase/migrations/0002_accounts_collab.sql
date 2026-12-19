-- Studio Builder: accounts, sharing, live collaboration and comments.
-- Fixes the 0001 access rules (the members policy referred to itself, which Postgres rejects as infinite recursion)
-- and turns on row level security for every table, so nothing is readable with the public key alone.

-- ─── Helpers ────────────────────────────────────────────────────────────────

-- The caller's role in a project, or null. Security definer so policies can use it without recursion.
create or replace function public.project_role(pid uuid) returns text
language sql stable security definer set search_path = public as $$
  select role from project_members where project_id = pid and user_id = auth.uid()
$$;

-- Same, from text (storage paths and realtime topics). Never raises on a malformed id.
create or replace function public.project_role_text(pid text) returns text
language sql stable security definer set search_path = public as $$
  select role from project_members where project_id::text = pid and user_id = auth.uid()
$$;

-- ─── Profiles ───────────────────────────────────────────────────────────────

alter table profiles add column if not exists email text;
create unique index if not exists profiles_email_key on profiles (lower(email));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, display_name)
  values (new.id, new.email, split_part(new.email, '@', 1))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Users who signed up before this migration.
insert into profiles (id, email, display_name)
select id, email, split_part(email, '@', 1) from auth.users
on conflict (id) do update set email = excluded.email;

-- ─── Projects ───────────────────────────────────────────────────────────────

-- Projects no longer need a workspace (one studio, one tool). Workspaces stay for later.
alter table projects alter column workspace_id drop not null;
-- Theme, settings, CMS collections, saved presets and reusable blocks (src/lib/project.ts).
alter table projects add column if not exists doc jsonb not null default '{}';
-- Anyone signed in who has the link joins with this role. Null = invited people only.
alter table projects add column if not exists link_role text check (link_role in ('viewer', 'commenter', 'editor'));
alter table projects add column if not exists updated_at timestamptz not null default now();

-- Only owners change link access or ownership.
create or replace function public.guard_project_update() returns trigger
language plpgsql set search_path = public as $$
begin
  if (new.link_role is distinct from old.link_role or new.owner_id is distinct from old.owner_id)
     and public.project_role(old.id) is distinct from 'owner' then
    raise exception 'Only the owner can change who has access.';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists guard_project_update on projects;
create trigger guard_project_update before update on projects
  for each row execute function public.guard_project_update();

-- Create a project with its home page; the caller becomes its owner.
create or replace function public.create_project(p_name text, p_doc jsonb, p_tree jsonb) returns uuid
language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first.'; end if;
  insert into projects (name, owner_id, doc) values (coalesce(nullif(trim(p_name), ''), 'Untitled project'), auth.uid(), p_doc)
    returning id into pid;
  insert into project_members (project_id, user_id, role) values (pid, auth.uid(), 'owner');
  insert into pages (project_id, route, tree) values (pid, '/', p_tree);
  return pid;
end $$;

-- Owner adds someone by email. They need to have signed in once.
create or replace function public.share_project(pid uuid, p_email text, p_role text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if public.project_role(pid) is distinct from 'owner' then raise exception 'Only the owner can share this project.'; end if;
  if p_role not in ('editor', 'commenter', 'viewer') then raise exception 'Unknown role.'; end if;
  select id into uid from profiles where lower(email) = lower(trim(p_email));
  if uid is null then raise exception 'No one with that email has signed in yet. Ask them to sign in once, then share again.'; end if;
  if uid = auth.uid() then raise exception 'You already own this project.'; end if;
  insert into project_members (project_id, user_id, role) values (pid, uid, p_role)
    on conflict (project_id, user_id) do update set role = excluded.role;
end $$;

-- Join through a shared link. Returns the caller's role, or null if the link isn't shared.
create or replace function public.join_project(pid uuid) returns text
language plpgsql security definer set search_path = public as $$
declare r text; lr text;
begin
  if auth.uid() is null then return null; end if;
  r := public.project_role(pid);
  if r is not null then return r; end if;
  select link_role into lr from projects where id = pid;
  if lr is null then return null; end if;
  insert into project_members (project_id, user_id, role) values (pid, auth.uid(), lr);
  return lr;
end $$;

-- ─── Pages, versions, comments, assets ──────────────────────────────────────

alter table page_versions add column if not exists label text not null default '';
alter table page_versions add column if not exists auto boolean not null default false;
create index if not exists page_versions_page on page_versions (page_id, created_at desc);

create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references pages(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  block_id text,                                   -- the block it is pinned to; null = whole page
  parent_id uuid references comments(id) on delete cascade,
  author_id uuid not null references profiles(id) on delete cascade default auth.uid(),
  body text not null check (length(body) between 1 and 5000),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists comments_page on comments (page_id, created_at);

-- Only the author edits the text; anyone who can comment can resolve.
create or replace function public.guard_comment_update() returns trigger
language plpgsql set search_path = public as $$
begin
  if new.body is distinct from old.body and old.author_id <> auth.uid() then
    raise exception 'Only the author can edit a comment.';
  end if;
  if new.author_id <> old.author_id or new.page_id <> old.page_id or new.project_id <> old.project_id then
    raise exception 'A comment can''t be moved.';
  end if;
  return new;
end $$;
drop trigger if exists guard_comment_update on comments;
create trigger guard_comment_update before update on comments
  for each row execute function public.guard_comment_update();

create table if not exists assets (
  id text primary key,                             -- referenced from blocks as "asset:<id>"
  project_id uuid not null references projects(id) on delete cascade,
  path text not null,                              -- storage path: <project_id>/<id>.<ext>
  name text not null,
  type text not null,
  size bigint not null,
  width int,
  height int,
  created_by uuid references profiles(id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists assets_project on assets (project_id, created_at desc);

insert into storage.buckets (id, name, public, file_size_limit)
values ('assets', 'assets', false, 52428800)
on conflict (id) do nothing;

-- ─── Row level security ─────────────────────────────────────────────────────

alter table profiles enable row level security;
alter table workspaces enable row level security;
alter table workspace_members enable row level security;
alter table projects enable row level security;
alter table project_members enable row level security;
alter table pages enable row level security;
alter table page_versions enable row level security;
alter table presets enable row level security;
alter table integrations enable row level security;
alter table user_ai_keys enable row level security;
alter table cms_collections enable row level security;
alter table cms_items enable row level security;
alter table comments enable row level security;
alter table assets enable row level security;
-- workspaces, workspace_members, presets, integrations, user_ai_keys and cms_* have no policies yet:
-- closed to the public key until the features that use them land.

drop policy if exists "members read projects" on projects;
drop policy if exists "members read pages" on pages;
drop policy if exists "editors write pages" on pages;
drop policy if exists "members see members" on project_members;

-- An internal tool: signed-in staff can see each other's names to share projects.
create policy "signed in read profiles" on profiles for select to authenticated using (true);
create policy "own profile" on profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

create policy "members read projects" on projects for select to authenticated
  using (public.project_role(id) is not null);
create policy "editors update projects" on projects for update to authenticated
  using (public.project_role(id) in ('owner', 'editor'));
create policy "owners delete projects" on projects for delete to authenticated
  using (public.project_role(id) = 'owner');

create policy "members see members" on project_members for select to authenticated
  using (public.project_role(project_id) is not null);
create policy "owners change roles" on project_members for update to authenticated
  using (public.project_role(project_id) = 'owner' and user_id <> auth.uid())
  with check (role in ('editor', 'commenter', 'viewer'));
create policy "owners remove, anyone leaves" on project_members for delete to authenticated
  using ((public.project_role(project_id) = 'owner' and user_id <> auth.uid()) or (user_id = auth.uid() and role <> 'owner'));

create policy "members read pages" on pages for select to authenticated
  using (public.project_role(project_id) is not null);
create policy "editors write pages" on pages for all to authenticated
  using (public.project_role(project_id) in ('owner', 'editor'))
  with check (public.project_role(project_id) in ('owner', 'editor'));

create policy "members read versions" on page_versions for select to authenticated
  using (public.project_role((select project_id from pages where id = page_id)) is not null);
create policy "editors write versions" on page_versions for all to authenticated
  using (public.project_role((select project_id from pages where id = page_id)) in ('owner', 'editor'))
  with check (public.project_role((select project_id from pages where id = page_id)) in ('owner', 'editor'));

create policy "members read comments" on comments for select to authenticated
  using (public.project_role(project_id) is not null);
create policy "commenters add comments" on comments for insert to authenticated
  with check (
    author_id = auth.uid()
    and public.project_role(project_id) in ('owner', 'editor', 'commenter')
    and exists (select 1 from pages where id = page_id and pages.project_id = comments.project_id)
  );
create policy "commenters resolve, authors edit" on comments for update to authenticated
  using (public.project_role(project_id) in ('owner', 'editor', 'commenter'));
create policy "authors and owners delete comments" on comments for delete to authenticated
  using (author_id = auth.uid() or public.project_role(project_id) = 'owner');

create policy "members read assets" on assets for select to authenticated
  using (public.project_role(project_id) is not null);
create policy "editors write assets" on assets for all to authenticated
  using (public.project_role(project_id) in ('owner', 'editor'))
  with check (public.project_role(project_id) in ('owner', 'editor'));

-- Files: <project_id>/<file>. Members read, editors upload and delete.
create policy "members read files" on storage.objects for select to authenticated
  using (bucket_id = 'assets' and public.project_role_text((storage.foldername(name))[1]) is not null);
create policy "editors upload files" on storage.objects for insert to authenticated
  with check (bucket_id = 'assets' and public.project_role_text((storage.foldername(name))[1]) in ('owner', 'editor'));
create policy "editors delete files" on storage.objects for delete to authenticated
  using (bucket_id = 'assets' and public.project_role_text((storage.foldername(name))[1]) in ('owner', 'editor'));

-- Live editing and presence use private realtime channels named project:<id>. Members only.
create policy "members listen" on realtime.messages for select to authenticated
  using (realtime.topic() like 'project:%' and public.project_role_text(substring(realtime.topic() from 9)) is not null);
create policy "members send" on realtime.messages for insert to authenticated
  with check (realtime.topic() like 'project:%' and public.project_role_text(substring(realtime.topic() from 9)) is not null);

-- Callable by signed-in users only (functions are executable by everyone by default).
revoke execute on function public.project_role(uuid), public.project_role_text(text),
  public.create_project(text, jsonb, jsonb), public.share_project(uuid, text, text), public.join_project(uuid)
  from public, anon;
grant execute on function public.project_role(uuid), public.project_role_text(text),
  public.create_project(text, jsonb, jsonb), public.share_project(uuid, text, text), public.join_project(uuid)
  to authenticated;
