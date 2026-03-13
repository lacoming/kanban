'use client';

import { useState, useCallback } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import { motion } from 'framer-motion';
import { Project, Task } from '@/types';
import KanbanColumn from './KanbanColumn';
import TaskForm from './TaskForm';
import ProjectSpec from './ProjectSpec';

interface KanbanBoardProps {
  project: Project;
  tasks: Task[];
  onAddTask: (projectId: string, columnId: string, title: string, desc: string, deadline: string, priority: Task['priority']) => void;
  onUpdateTask: (id: string, updates: Partial<Omit<Task, 'id'>>) => void;
  onDeleteTask: (id: string) => void;
  onMoveTask: (taskId: string, newColumnId: string, newOrder: number) => void;
  onUpdateProject: (id: string, updates: Partial<Omit<Project, 'id'>>) => void;
  onAddColumn: (projectId: string, title: string) => void;
  onEditColumn: (projectId: string, columnId: string, title: string) => void;
  onDeleteColumn: (projectId: string, columnId: string) => void;
}

export default function KanbanBoard({
  project,
  tasks,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  onMoveTask,
  onUpdateProject,
  onAddColumn,
  onEditColumn,
  onDeleteColumn,
}: KanbanBoardProps) {
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [targetColumnId, setTargetColumnId] = useState<string>('');
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  const sortedColumns = [...project.columns].sort((a, b) => a.order - b.order);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = useCallback((event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    const overId = over.id as string;

    // Check if dropping over a column
    const overColumn = project.columns.find((c) => c.id === overId);
    if (overColumn && activeTask.columnId !== overColumn.id) {
      onMoveTask(activeTask.id, overColumn.id, activeTask.order);
      return;
    }

    // Check if dropping over a task
    const overTask = tasks.find((t) => t.id === overId);
    if (overTask && activeTask.columnId !== overTask.columnId) {
      onMoveTask(activeTask.id, overTask.columnId, overTask.order);
    }
  }, [tasks, project.columns, onMoveTask]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    const overId = over.id as string;
    const overColumn = project.columns.find((c) => c.id === overId);
    const overTask = tasks.find((t) => t.id === overId);

    if (overColumn) {
      const columnTasks = tasks.filter((t) => t.columnId === overColumn.id && t.id !== activeTask.id);
      onMoveTask(activeTask.id, overColumn.id, columnTasks.length);
    } else if (overTask) {
      onMoveTask(activeTask.id, overTask.columnId, overTask.order);
    }
  }, [tasks, project.columns, onMoveTask]);

  const handleAddTask = (columnId: string) => {
    setTargetColumnId(columnId);
    setEditingTask(null);
    setTaskFormOpen(true);
  };

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setTargetColumnId(task.columnId);
    setTaskFormOpen(true);
  };

  const handleTaskSubmit = (title: string, description: string, deadline: string, priority: Task['priority']) => {
    if (editingTask) {
      onUpdateTask(editingTask.id, { title, description, deadline, priority });
    } else {
      onAddTask(project.id, targetColumnId, title, description, deadline, priority);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <ProjectSpec
        description={project.description}
        onSave={(desc) => onUpdateProject(project.id, { description: desc })}
        color={project.color}
      />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-thin">
          {sortedColumns.map((column) => (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={tasks.filter((t) => t.columnId === column.id)}
              projectColor={project.color}
              onAddTask={handleAddTask}
              onEditTask={handleEditTask}
              onDeleteTask={onDeleteTask}
              onEditColumn={(colId, title) => onEditColumn(project.id, colId, title)}
              onDeleteColumn={(colId) => onDeleteColumn(project.id, colId)}
            />
          ))}

          {/* Add column button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => {
              const title = prompt('Название колонки:');
              if (title?.trim()) onAddColumn(project.id, title.trim());
            }}
            className="w-72 shrink-0 h-fit rounded-2xl border border-dashed border-white/[0.08] hover:border-white/20 p-6 flex items-center justify-center gap-2 text-white/30 hover:text-white/60 transition-all group"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span className="text-sm font-medium">Колонка</span>
          </motion.button>
        </div>

        <DragOverlay>
          {activeTask && (
            <div className="rounded-xl border border-white/10 bg-[#1a1a2e] p-3.5 shadow-2xl shadow-black/50 opacity-90 w-72">
              <div className="text-sm text-white/90">{activeTask.title}</div>
            </div>
          )}
        </DragOverlay>
      </DndContext>

      <TaskForm
        isOpen={taskFormOpen}
        onClose={() => { setTaskFormOpen(false); setEditingTask(null); }}
        onSubmit={handleTaskSubmit}
        initial={editingTask || undefined}
      />
    </motion.div>
  );
}
