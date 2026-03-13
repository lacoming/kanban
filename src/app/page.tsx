'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useKanban } from '@/hooks/useKanban';
import { useAuth } from '@/components/AuthProvider';
import KanbanBoard from '@/components/KanbanBoard';
import ProjectForm from '@/components/ProjectForm';
import ArchiveView from '@/components/ArchiveView';
import ImportLocalData from '@/components/ImportLocalData';
import GitHubImportModal from '@/components/GitHubImportModal';
import { Project } from '@/types';

export default function Home() {
  const { user, signOut } = useAuth();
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
    setProjects,
    setTasks,
  } = useKanban();

  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [showArchive, setShowArchive] = useState(false);
  const [projectFormOpen, setProjectFormOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [showGitHubImport, setShowGitHubImport] = useState(false);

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
              onClick={() => setShowGitHubImport(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/40 hover:text-white/60 hover:bg-white/5 transition-all"
            >
              <span className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                Импорт
              </span>
            </button>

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

            {user && (
              <button
                onClick={signOut}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/30 hover:text-white/50 hover:bg-white/5 transition-all"
                title={user.email || user.user_metadata?.user_name || ''}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="max-w-[1800px] mx-auto px-6 py-5">
        {/* localStorage migration banner */}
        <ImportLocalData
          onImported={(importedProjects, importedTasks) => {
            setProjects((prev) => [...prev, ...importedProjects]);
            setTasks((prev) => [...prev, ...importedTasks]);
          }}
        />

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

      <GitHubImportModal
        isOpen={showGitHubImport}
        onClose={() => setShowGitHubImport(false)}
        existingProjectNames={projects.map((p) => p.name)}
        onImport={(repos) => {
          repos.forEach((repo) => {
            addProject(repo.name, repo.color, repo.description);
          });
          setShowGitHubImport(false);
        }}
      />
    </div>
  );
}
