-- Studio Builder: publishing.
-- A release is one staged copy of a site. Owners (and workspace admins) can put a release live.
-- Only the `publish` function writes here, with the service role; people can read.

create table if not exists project_sites (
  project_id uuid primary key references projects(id) on delete cascade,
  vercel_id text not null,
  vercel_name text not null,
  created_at timestamptz not null default now()
);

create table if not exists releases (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  note text not null default '' check (length(note) <= 200),
  created_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  -- Exactly what was staged: text files with their content, uploads with their id and SHA-1. Going live rebuilds from this.
  files jsonb not null,
  stage_id text not null,
  stage_url text not null,
  stage_status text not null default 'building' check (stage_status in ('building', 'ready', 'failed')),
  stage_error text,
  review text check (review in ('requested', 'declined')),
  review_by uuid references profiles(id) on delete set null,
  review_note text check (length(review_note) <= 500),
  live_id text,
  live_url text,
  live_status text check (live_status in ('building', 'ready', 'failed')),
  live_error text,
  live_by uuid references profiles(id) on delete set null,
  live_at timestamptz
);
create index if not exists releases_project on releases (project_id, created_at desc);

alter table project_sites enable row level security;
alter table releases enable row level security;
-- project_sites has no policies: only the function uses it.
create policy "members read releases" on releases for select to authenticated
  using (public.project_role(project_id) is not null);

revoke all on project_sites, releases from public, anon, authenticated;
grant select (id, project_id, note, created_by, created_at, stage_url, stage_status, stage_error, review, review_by, review_note,
  live_url, live_status, live_error, live_by, live_at) on releases to authenticated;
grant select, insert, update on project_sites, releases to service_role;

notify pgrst, 'reload schema';
