'use client';

import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Project, Task, Column, DEFAULT_COLUMNS } from '@/types';
import { getProjects, saveProjects, getTasks, saveTasks } from '@/lib/storage';

export function useKanban() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setProjects(getProjects());
    setTasks(getTasks());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) saveProjects(projects);
  }, [projects, loaded]);

  useEffect(() => {
    if (loaded) saveTasks(tasks);
  }, [tasks, loaded]);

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
    return project;
  }, []);

  const updateProject = useCallback((id: string, updates: Partial<Omit<Project, 'id'>>) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  }, []);

  const archiveProject = useCallback((id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, archived: true } : p))
    );
  }, []);

  const restoreProject = useCallback((id: string) => {
    setProjects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, archived: false } : p))
    );
  }, []);

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
    setTasks((prev) => prev.filter((t) => t.projectId !== id));
  }, []);

  const addColumn = useCallback((projectId: string, title: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        const maxOrder = Math.max(...p.columns.map((c) => c.order), -1);
        return {
          ...p,
          columns: [...p.columns, { id: uuidv4(), title, order: maxOrder + 1 }],
        };
      })
    );
  }, []);

  const updateColumn = useCallback((projectId: string, columnId: string, title: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          columns: p.columns.map((c) => (c.id === columnId ? { ...c, title } : c)),
        };
      })
    );
  }, []);

  const deleteColumn = useCallback((projectId: string, columnId: string) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return { ...p, columns: p.columns.filter((c) => c.id !== columnId) };
      })
    );
    setTasks((prev) => prev.filter((t) => !(t.projectId === projectId && t.columnId === columnId)));
  }, []);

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
      return task;
    },
    [tasks]
  );

  const updateTask = useCallback((id: string, updates: Partial<Omit<Task, 'id'>>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...updates } : t)));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const moveTask = useCallback((taskId: string, newColumnId: string, newOrder: number) => {
    setTasks((prev) => {
      const updated = prev.map((t) => {
        if (t.id === taskId) {
          return { ...t, columnId: newColumnId, order: newOrder };
        }
        return t;
      });
      return updated;
    });
  }, []);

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
  };
}
