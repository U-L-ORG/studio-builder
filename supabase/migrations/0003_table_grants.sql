-- Studio Builder: table permissions for signed-in users.
-- Row level security decides which rows; these grants decide which operations and columns.
-- Newer Supabase projects don't grant access to new tables by default, and older ones grant everything,
-- so clear both and allow only what the app uses.

revoke all on all tables in schema public from public, anon, authenticated;

grant usage on schema public to authenticated;

grant select on profiles, projects, project_members, pages, page_versions, comments, assets to authenticated;

-- Not email: sharing finds people by it, so it must stay the one they signed in with.
grant update (display_name) on profiles to authenticated;

-- Projects are created, and members added, only through create_project, share_project and join_project.
grant update (name, doc, link_role), delete on projects to authenticated;
grant update (role), delete on project_members to authenticated;

grant insert, update (route, tree, updated_at), delete on pages to authenticated;
grant insert, update (label, auto), delete on page_versions to authenticated;
grant insert, update (body, resolved), delete on comments to authenticated;
grant insert, delete on assets to authenticated;
