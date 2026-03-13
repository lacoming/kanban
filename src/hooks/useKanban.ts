'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Project, Task, Column, DEFAULT_COLUMNS } from '@/types';
import { createClient } from '@/lib/supabase/client';
import {
  fetchProjects,
  fetchTasks,
  insertProject,
  updateProjectDb,
  deleteProjectDb,
  insertTask,
  updateTaskDb,
  deleteTaskDb,
  deleteTasksByProject,
  deleteTasksByColumn,
} from '@/lib/storage';

export function useKanban() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);
  const supabaseRef = useRef(createClient());
  const userIdRef = useRef<string>('');

  const supabase = supabaseRef.current;

  // Load data from Supabase on mount
  useEffect(() => {
    async function load() {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) userIdRef.current = user.id;
        const [p, t] = await Promise.all([fetchProjects(supabase), fetchTasks(supabase)]);
        setProjects(p);
        setTasks(t);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoaded(true);
      }
    }
    load();
  }, [supabase]);

  // --- Projects ---

  const addProject = useCallback((name: string, color: string, description: string) => {
    const columns: Column[] = DEFAULT_COLUMNS.map((col) => ({
      ...col,
      id: uuidv4(),
    }));
    const project: Project = {
      id: uuidv4(),
      name,
      color,
      description,
      columns,
      archived: false,
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => [...prev, project]);
    insertProject(supabase, project, userIdRef.current).catch((err) => {
      console.error('Failed to insert project:', err);
      setProjects((prev) => prev.filter((p) => p.id !== project.id));
    });
    return project;
  }, [supabase]);

  const updateProject = useCallback((id: string, updates: Partial<Omit<Project, 'id'>>) => {
    setProjects((prev) => {
      const old = prev.find((p) => p.id === id);
      if (!old) return prev;
      const updated = prev.map((p) => (p.id === id ? { ...p, ...updates } : p));
      updateProjectDb(supabase, id, updates).catch((err) => {
        console.error('Failed to update project:', err);
        setProjects((cur) => cur.map((p) => (p.id === id ? old : p)));
      });
      return updated;
    });
  }, [supabase]);

  const archiveProject = useCallback((id: string) => {
    updateProject(id, { archived: true });
  }, [updateProject]);

  const restoreProject = useCallback((id: string) => {
    updateProject(id, { archived: false });
  }, [updateProject]);

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.projectId !== id));
    deleteTasksByProject(supabase, id).catch((err) => console.error('Failed to delete tasks:', err));
    deleteProjectDb(supabase, id).catch((err) => console.error('Failed to delete project:', err));
  }, [supabase]);

  // --- Columns ---

  const addColumn = useCallback((projectId: string, title: string) => {
    setProjects((prev) => {
      const project = prev.find((p) => p.id === projectId);
      if (!project) return prev;
      const maxOrder = Math.max(...project.columns.map((c) => c.order), -1);
      const newColumns = [...project.columns, { id: uuidv4(), title, order: maxOrder + 1 }];
      const updated = prev.map((p) => (p.id === projectId ? { ...p, columns: newColumns } : p));
      updateProjectDb(supabase, projectId, { columns: newColumns }).catch((err) =>
        console.error('Failed to add column:', err)
      );
      return updated;
    });
  }, [supabase]);

  const updateColumn = useCallback((projectId: string, columnId: string, title: string) => {
    setProjects((prev) => {
      const project = prev.find((p) => p.id === projectId);
      if (!project) return prev;
      const newColumns = project.columns.map((c) => (c.id === columnId ? { ...c, title } : c));
      const updated = prev.map((p) => (p.id === projectId ? { ...p, columns: newColumns } : p));
      updateProjectDb(supabase, projectId, { columns: newColumns }).catch((err) =>
        console.error('Failed to update column:', err)
      );
      return updated;
    });
  }, [supabase]);

  const deleteColumn = useCallback((projectId: string, columnId: string) => {
    setProjects((prev) => {
      const project = prev.find((p) => p.id === projectId);
      if (!project) return prev;
      const newColumns = project.columns.filter((c) => c.id !== columnId);
      const updated = prev.map((p) => (p.id === projectId ? { ...p, columns: newColumns } : p));
      updateProjectDb(supabase, projectId, { columns: newColumns }).catch((err) =>
        console.error('Failed to delete column:', err)
      );
      return updated;
    });
    setTasks((prev) => prev.filter((t) => !(t.projectId === projectId && t.columnId === columnId)));
    deleteTasksByColumn(supabase, projectId, columnId).catch((err) =>
      console.error('Failed to delete column tasks:', err)
    );
  }, [supabase]);

  // --- Tasks ---

  const addTask = useCallback(
    (projectId: string, columnId: string, title: string, description: string, deadline: string, priority: Task['priority']) => {
      const projectTasks = tasks.filter((t) => t.projectId === projectId && t.columnId === columnId);
      const maxOrder = Math.max(...projectTasks.map((t) => t.order), -1);
      const task: Task = {
        id: uuidv4(),
        title,
        description,
        projectId,
        columnId,
        deadline,
        createdAt: new Date().toISOString(),
        priority,
        order: maxOrder + 1,
      };
      setTasks((prev) => [...prev, task]);
      insertTask(supabase, task, userIdRef.current).catch((err) => {
        console.error('Failed to insert task:', err);
        setTasks((prev) => prev.filter((t) => t.id !== task.id));
      });
      return task;
    },
    [tasks, supabase]
  );

  const updateTask = useCallback((id: string, updates: Partial<Omit<Task, 'id'>>) => {
    setTasks((prev) => {
      const old = prev.find((t) => t.id === id);
      if (!old) return prev;
      const updated = prev.map((t) => (t.id === id ? { ...t, ...updates } : t));
      updateTaskDb(supabase, id, updates).catch((err) => {
        console.error('Failed to update task:', err);
        setTasks((cur) => cur.map((t) => (t.id === id ? old : t)));
      });
      return updated;
    });
  }, [supabase]);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    deleteTaskDb(supabase, id).catch((err) => console.error('Failed to delete task:', err));
  }, [supabase]);

  const moveTask = useCallback((taskId: string, newColumnId: string, newOrder: number) => {
    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, columnId: newColumnId, order: newOrder };
        }
        return t;
      });
      updateTaskDb(supabase, taskId, { columnId: newColumnId, order: newOrder }).catch((err) =>
        console.error('Failed to move task:', err)
      );
      return updated;
    });
  }, [supabase]);

  return {
    projects,
    tasks,
    loaded,
    addProject,
    updateProject,
    archiveProject,
    restoreProject,
    deleteProject,
    addColumn,
    updateColumn,
    deleteColumn,
    addTask,
    updateTask,
    deleteTask,
    moveTask,
    setProjects,
    setTasks,
  };
}
