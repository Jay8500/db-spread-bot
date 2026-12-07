-- Which schema of a connected project the bot reads. One Supabase project can
-- hold several apps (one schema each), so the user picks it per project.
alter table connected_projects
  add column if not exists db_schema text not null default 'public';

alter table connected_projects
  drop constraint if exists connected_projects_db_schema_check;
alter table connected_projects
  add constraint connected_projects_db_schema_check check (db_schema ~ '^[a-z_][a-z0-9_]{0,62}$');
