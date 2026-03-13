'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Project } from '@/types';

interface ArchiveViewProps {
  projects: Project[];
  onRestore: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ArchiveView({ projects, onRestore, onDelete }: ArchiveViewProps) {
  if (projects.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-32 text-white/30"
      >
        <svg className="w-16 h-16 mb-4 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        </svg>
        <p className="text-sm">Архив пуст</p>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
    >
      <AnimatePresence>
        {projects.map((project) => (
          <motion.div
            key={project.id}
            layout
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: project.color }} />
              <h3 className="text-sm font-semibold text-white/80">{project.name}</h3>
            </div>
            {project.description && (
              <p className="text-xs text-white/40 mb-4 line-clamp-3">{project.description}</p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => onRestore(project.id)}
                className="flex-1 py-2 rounded-xl text-xs font-medium bg-white/5 hover:bg-white/10 text-white/60 hover:text-white/90 transition-colors"
              >
                Восстановить
              </button>
              <button
                onClick={() => onDelete(project.id)}
                className="py-2 px-3 rounded-xl text-xs font-medium bg-red-500/10 hover:bg-red-500/20 text-red-400/60 hover:text-red-400 transition-colors"
              >
                Удалить
              </button>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
