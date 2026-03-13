'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useKanban } from '@/hooks/useKanban';
import KanbanBoard from '@/components/KanbanBoard';
import ProjectForm from '@/components/ProjectForm';
import ArchiveView from '@/components/ArchiveView';
import { Project } from '@/types';

export default function Home() {
  const {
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
  } = useKanban();

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [showArchive, setShowArchive] = useState(false);
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  const activeProjects = projects.filter((p) => !p.archived);
  const archivedProjects = projects.filter((p) => p.archived);
  const activeProject = projects.find((p) => p.id === activeProjectId);

  // Auto-select first project
  if (loaded && !activeProjectId && activeProjects.length > 0 && !showArchive) {
    setActiveProjectId(activeProjects[0].id);
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#0f0f1a]/80 backdrop-blur-xl border-b border-white/[0.04]">
        <div className="max-w-[1800px] mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
            </div>
            <h1 className="text-base font-semibold text-white/90 tracking-tight">Kanban</h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => { setShowArchive(!showArchive); if (!showArchive) setActiveProjectId(null); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                showArchive ? 'bg-white/10 text-white/80' : 'text-white/40 hover:text-white/60 hover:bg-white/5'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                Архив
                {archivedProjects.length > 0 && (
                  <span className="bg-white/10 px-1.5 py-0.5 rounded-full text-[10px]">{archivedProjects.length}</span>
                )}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto px-6 py-5">
        {showArchive ? (
          <div>
            <h2 className="text-lg font-semibold text-white/80 mb-5">Архив проектов</h2>
            <ArchiveView
              projects={archivedProjects}
              onRestore={(id) => { restoreProject(id); if (archivedProjects.length <= 1) setShowArchive(false); }}
              onDelete={deleteProject}
            />
          </div>
        ) : (
          <>
            {/* Project tabs */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 scrollbar-thin">
              <AnimatePresence mode="popLayout">
                {activeProjects.map((project) => (
                  <motion.button
                    key={project.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    onClick={() => setActiveProjectId(project.id)}
                    className={`group relative flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all shrink-0 ${
                      activeProjectId === project.id
                        ? 'bg-white/[0.08] text-white/90'
                        : 'text-white/40 hover:text-white/70 hover:bg-white/[0.03]'
                    }`}
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: project.color }}
                    />
                    {project.name}

                    {activeProjectId === project.id && (
                      <span className="flex gap-1 ml-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); setEditingProject(project); setProjectFormOpen(true); }}
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-white/10 text-white/30 hover:text-white/70 transition-all"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                          </svg>
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); archiveProject(project.id); setActiveProjectId(null); }}
                          className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-white/10 text-white/30 hover:text-white/70 transition-all"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                          </svg>
                        </button>
                      </span>
                    )}
                  </motion.button>
                ))}
              </AnimatePresence>

              <button
                onClick={() => { setEditingProject(null); setProjectFormOpen(true); }}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-white/30 hover:text-white/60 hover:bg-white/[0.03] transition-all shrink-0"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Проект
              </button>
            </div>

            {/* Board content */}
            {activeProject ? (
              <KanbanBoard
                key={activeProject.id}
                project={activeProject}
                tasks={tasks.filter((t) => t.projectId === activeProject.id)}
                onAddTask={addTask}
                onUpdateTask={updateTask}
                onDeleteTask={deleteTask}
                onMoveTask={moveTask}
                onUpdateProject={updateProject}
                onAddColumn={addColumn}
                onEditColumn={updateColumn}
                onDeleteColumn={deleteColumn}
              />
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center py-32"
              >
                <div className="w-20 h-20 rounded-2xl bg-white/[0.03] flex items-center justify-center mb-5">
                  <svg className="w-10 h-10 text-white/15" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <p className="text-white/30 text-sm mb-4">Создайте первый проект</p>
                <button
                  onClick={() => { setEditingProject(null); setProjectFormOpen(true); }}
                  className="px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/10 text-white/70 text-sm font-medium transition-colors"
                >
                  Новый проект
                </button>
              </motion.div>
            )}
          </>
        )}
      </div>

      <ProjectForm
        isOpen={projectFormOpen}
        onClose={() => { setProjectFormOpen(false); setEditingProject(null); }}
        onSubmit={(name, color, description) => {
          if (editingProject) {
            updateProject(editingProject.id, { name, color, description });
          } else {
            const p = addProject(name, color, description);
            setActiveProjectId(p.id);
          }
        }}
        initial={editingProject ? { name: editingProject.name, color: editingProject.color, description: editingProject.description } : undefined}
        title={editingProject ? 'Редактировать проект' : 'Новый проект'}
      />
    </div>
  );
}
