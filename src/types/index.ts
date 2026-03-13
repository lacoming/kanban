export interface Task {
  id: string;
  title: string;
  description: string;
  projectId: string;
  columnId: string;
  deadline: string; // ISO date string
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  order: number;
}

export interface Column {
  id: string;
  title: string;
  order: number;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  description: string; // ТЗ
  columns: Column[];
  archived: boolean;
  createdAt: string;
}

export const DEFAULT_COLUMNS: Omit<Column, 'id'>[] = [
  { title: 'Backlog', order: 0 },
  { title: 'To Do', order: 1 },
  { title: 'In Progress', order: 2 },
  { title: 'Code Review', order: 3 },
  { title: 'Testing', order: 4 },
  { title: 'Done', order: 5 },
];

export const PROJECT_COLORS = [
  '#6366f1', // indigo
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#ef4444', // red
  '#f97316', // orange
  '#eab308', // yellow
  '#22c55e', // green
  '#14b8a6', // teal
  '#06b6d4', // cyan
  '#3b82f6', // blue
];
