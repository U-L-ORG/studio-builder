-- Studio Builder initial schema. Run with the Supabase CLI: supabase db push

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  theme text not null default 'light' check (theme in ('light','dark','system')),
  created_at timestamptz not null default now()
);

create table workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references profiles(id),
  ai_policy text not null default 'personal' check (ai_policy in ('personal','shared','off')),
  created_at timestamptz not null default now()
);

create table workspace_members (
  workspace_id uuid references workspaces(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text not null check (role in ('owner','admin','editor','viewer')),
  primary key (workspace_id, user_id)
);

create table projects (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references workspaces(id) on delete cascade,
  owner_id uuid not null references profiles(id),
  name text not null,
  kind text not null default 'site' check (kind in ('site','app')),
  tokens jsonb not null default '{}',           -- design tokens
  created_at timestamptz not null default now()
);

create table project_members (
  project_id uuid references projects(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  role text not null check (role in ('owner','editor','commenter','viewer')),
  primary key (project_id, user_id)
);

create table pages (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  route text not null,
  tree jsonb not null,                           -- Page tree, see src/lib/schema.ts
  updated_at timestamptz not null default now(),
  unique (project_id, route)
);

create table page_versions (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references pages(id) on delete cascade,
  tree jsonb not null,
  author_id uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table presets (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  name text not null,
  kind text not null check (kind in ('motion','section','template','theme')),
  tree jsonb not null,
  tags text[] not null default '{}',
  version int not null default 1,
  created_by uuid references profiles(id),
  created_at timestamptz not null default now()
);

create table integrations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid references workspaces(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,   -- null = workspace-level
  service text not null,                                      -- github | vercel | supabase | ...
  secret_ref text not null,                                   -- pointer into the vault, never the secret
  status text not null default 'connected',
  created_at timestamptz not null default now()
);

create table user_ai_keys (
  user_id uuid primary key references profiles(id) on delete cascade,
  provider text not null default 'anthropic',
  secret_ref text not null,                                   -- encrypted in the vault
  monthly_cap_usd numeric not null default 50,
  used_usd numeric not null default 0
);

create table cms_collections (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references projects(id) on delete cascade,
  slug text not null,
  fields jsonb not null,
  unique (project_id, slug)
);

create table cms_items (
  id uuid primary key default gen_random_uuid(),
  collection_id uuid not null references cms_collections(id) on delete cascade,
  data jsonb not null,
  status text not null default 'draft' check (status in ('draft','scheduled','published')),
  publish_at timestamptz,
  updated_at timestamptz not null default now()
);

-- Row level security: members of a project can read; editors and owners can write.
alter table projects enable row level security;
alter table project_members enable row level security;
alter table pages enable row level security;

create policy "members read projects" on projects for select
  using (exists (select 1 from project_members m where m.project_id = projects.id and m.user_id = auth.uid()));

create policy "members read pages" on pages for select
  using (exists (select 1 from project_members m where m.project_id = pages.project_id and m.user_id = auth.uid()));

create policy "editors write pages" on pages for all
  using (exists (select 1 from project_members m where m.project_id = pages.project_id and m.user_id = auth.uid() and m.role in ('owner','editor')));

create policy "members see members" on project_members for select
  using (user_id = auth.uid() or exists (select 1 from project_members m where m.project_id = project_members.project_id and m.user_id = auth.uid()));
