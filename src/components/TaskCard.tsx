'use client';

import { useState, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { Task } from '@/types';
import { getDeadlineStatus, formatTimeLeft, STATUS_COLORS } from '@/lib/deadline';

interface TaskCardProps {
  task: Task;
  projectColor: string;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_LABELS = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };
const PRIORITY_STYLES = {
  low: 'bg-slate-500/20 text-slate-400',
  medium: 'bg-blue-500/20 text-blue-400',
  high: 'bg-rose-500/20 text-rose-400',
};

export default function TaskCard({ task, projectColor, onEdit, onDelete }: TaskCardProps) {
  const [timeLeft, setTimeLeft] = useState(formatTimeLeft(task.deadline));
  const [status, setStatus] = useState(getDeadlineStatus(task.deadline));

  useEffect(() => {
    const update = () => {
      setTimeLeft(formatTimeLeft(task.deadline));
      setStatus(getDeadlineStatus(task.deadline));
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, [task.deadline]);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const colors = STATUS_COLORS[status];

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: isDragging ? 0.5 : 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`group relative rounded-xl border border-white/[0.06] bg-white/[0.03] p-3.5 cursor-grab active:cursor-grabbing backdrop-blur-sm transition-all hover:border-white/[0.12] hover:bg-white/[0.05] ${isDragging ? 'z-50 shadow-2xl shadow-black/50' : ''}`}
    >
      {/* Project color accent */}
      <div
        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-full"
        style={{ backgroundColor: projectColor }}
      />

      <div className="pl-2.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h4 className="text-sm font-medium text-white/90 leading-snug">{task.title}</h4>
          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(task); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-1 rounded-md hover:bg-white/10 text-white/40 hover:text-white/80 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(task.id); }}
              onPointerDown={(e) => e.stopPropagation()}
              className="p-1 rounded-md hover:bg-red-500/20 text-white/40 hover:text-red-400 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {task.description && (
          <p className="text-xs text-white/40 mb-2.5 line-clamp-2 leading-relaxed">{task.description}</p>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex items-center text-[10px] font-medium px-1.5 py-0.5 rounded-md ${PRIORITY_STYLES[task.priority]}`}>
            {PRIORITY_LABELS[task.priority]}
          </span>

          <div className={`inline-flex items-center gap-1.5 text-[10px] font-medium px-2 py-1 rounded-lg ${colors.bg}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${colors.dot} ${status === 'red' || status === 'expired' ? 'animate-pulse' : ''}`} />
            <span className={colors.text}>{timeLeft}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
