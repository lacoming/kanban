-- Kanban Board - Supabase Schema
-- Run this in Supabase SQL Editor

create table projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  color text not null default '#6366f1',
  description text not null default '',
  columns jsonb not null default '[]',
  archived boolean not null default false,
  created_at timestamptz not null default now()
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid not null references projects(id) on delete cascade,
  column_id text not null,
  title text not null,
  description text not null default '',
  deadline timestamptz,
  priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
  "order" integer not null default 0,
  created_at timestamptz not null default now()
);

-- Row Level Security
alter table projects enable row level security;
alter table tasks enable row level security;

create policy "Users own projects" on projects
  for all using (auth.uid() = user_id);

create policy "Users own tasks" on tasks
  for all using (auth.uid() = user_id);

-- Indexes
create index idx_projects_user_id on projects(user_id);
create index idx_tasks_project_id on tasks(project_id);
create index idx_tasks_user_id on tasks(user_id);
