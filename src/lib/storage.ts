import { SupabaseClient } from '@supabase/supabase-js';
import { Project, Task, Column } from '@/types';

// --- Projects ---

export async function fetchProjects(supabase: SupabaseClient): Promise<Project[]> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .order('created_at', { ascending: true });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    color: row.color,
    description: row.description,
    columns: (row.columns as Column[]) ?? [],
    archived: row.archived,
    createdAt: row.created_at,
  }));
}

export async function insertProject(supabase: SupabaseClient, project: Project, userId: string) {
  const { error } = await supabase.from('projects').insert({
    id: project.id,
    user_id: userId,
    name: project.name,
    color: project.color,
    description: project.description,
    columns: project.columns,
    archived: project.archived,
    created_at: project.createdAt,
  });
  if (error) throw error;
}

export async function updateProjectDb(supabase: SupabaseClient, id: string, updates: Record<string, unknown>) {
  const dbUpdates: Record<string, unknown> = {};
  if ('name' in updates) dbUpdates.name = updates.name;
  if ('color' in updates) dbUpdates.color = updates.color;
  if ('description' in updates) dbUpdates.description = updates.description;
  if ('columns' in updates) dbUpdates.columns = updates.columns;
  if ('archived' in updates) dbUpdates.archived = updates.archived;

  const { error } = await supabase.from('projects').update(dbUpdates).eq('id', id);
  if (error) throw error;
}

export async function deleteProjectDb(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
}

// --- Tasks ---

export async function fetchTasks(supabase: SupabaseClient): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('order', { ascending: true });

  if (error) throw error;

  return (data ?? []).map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    projectId: row.project_id,
    columnId: row.column_id,
    deadline: row.deadline ?? '',
    createdAt: row.created_at,
    priority: row.priority,
    order: row.order,
  }));
}

export async function insertTask(supabase: SupabaseClient, task: Task, userId: string) {
  const { error } = await supabase.from('tasks').insert({
    id: task.id,
    user_id: userId,
    title: task.title,
    description: task.description,
    project_id: task.projectId,
    column_id: task.columnId,
    deadline: task.deadline || null,
    priority: task.priority,
    order: task.order,
    created_at: task.createdAt,
  });
  if (error) throw error;
}

export async function updateTaskDb(supabase: SupabaseClient, id: string, updates: Record<string, unknown>) {
  const dbUpdates: Record<string, unknown> = {};
  if ('title' in updates) dbUpdates.title = updates.title;
  if ('description' in updates) dbUpdates.description = updates.description;
  if ('columnId' in updates) dbUpdates.column_id = updates.columnId;
  if ('deadline' in updates) dbUpdates.deadline = (updates.deadline as string) || null;
  if ('priority' in updates) dbUpdates.priority = updates.priority;
  if ('order' in updates) dbUpdates.order = updates.order;

  const { error } = await supabase.from('tasks').update(dbUpdates).eq('id', id);
  if (error) throw error;
}

export async function deleteTaskDb(supabase: SupabaseClient, id: string) {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function deleteTasksByProject(supabase: SupabaseClient, projectId: string) {
  const { error } = await supabase.from('tasks').delete().eq('project_id', projectId);
  if (error) throw error;
}

export async function deleteTasksByColumn(supabase: SupabaseClient, projectId: string, columnId: string) {
  const { error } = await supabase.from('tasks').delete().eq('project_id', projectId).eq('column_id', columnId);
  if (error) throw error;
}

// --- localStorage helpers (for migration) ---

const PROJECTS_KEY = 'kanban_projects';
const TASKS_KEY = 'kanban_tasks';

export function getLocalProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(PROJECTS_KEY);
  return data ? JSON.parse(data) : [];
}

export function getLocalTasks(): Task[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(TASKS_KEY);
  return data ? JSON.parse(data) : [];
}

export function clearLocalData() {
  localStorage.removeItem(PROJECTS_KEY);
  localStorage.removeItem(TASKS_KEY);
}
