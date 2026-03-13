'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProjectSpecProps {
  description: string;
  onSave: (description: string) => void;
  color: string;
}

export default function ProjectSpec({ description, onSave, color }: ProjectSpecProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState(description);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    onSave(text);
    setIsEditing(false);
  };

  return (
    <div className="mb-4">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 text-sm text-white/50 hover:text-white/80 transition-colors"
      >
        <svg
          className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-90' : ''}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        Техническое задание
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="mt-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              {isEditing ? (
                <div className="space-y-3">
                  <textarea
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    rows={8}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-white/80 placeholder-white/20 outline-none focus:border-white/20 transition-colors resize-none"
                    placeholder="Опишите ТЗ проекта..."
                    autoFocus
                  />
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={() => { setText(description); setIsEditing(false); }}
                      className="px-3 py-1.5 text-xs text-white/40 hover:text-white/70 transition-colors"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleSave}
                      className="px-4 py-1.5 text-xs rounded-lg text-white/90 transition-colors"
                      style={{ backgroundColor: color + '33' }}
                    >
                      Сохранить
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => setIsEditing(true)}
                  className="text-sm text-white/50 whitespace-pre-wrap cursor-pointer hover:text-white/70 transition-colors min-h-[60px]"
                >
                  {description || 'Нажмите, чтобы добавить ТЗ...'}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
