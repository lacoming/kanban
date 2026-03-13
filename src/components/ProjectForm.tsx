'use client';

import { useState } from 'react';
import { PROJECT_COLORS } from '@/types';
import Modal from './Modal';

interface ProjectFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, color: string, description: string) => void;
  initial?: { name: string; color: string; description: string };
  title?: string;
}

export default function ProjectForm({ isOpen, onClose, onSubmit, initial, title = 'Новый проект' }: ProjectFormProps) {
  const [name, setName] = useState(initial?.name || '');
  const [color, setColor] = useState(initial?.color || PROJECT_COLORS[0]);
  const [description, setDescription] = useState(initial?.description || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit(name.trim(), color, description);
    setName('');
    setColor(PROJECT_COLORS[0]);
    setDescription('');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-sm text-white/60 mb-1.5">Название</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-white/20 transition-colors"
            placeholder="Название проекта"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-2">Цвет проекта</label>
          <div className="flex gap-2 flex-wrap">
            {PROJECT_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-8 h-8 rounded-full transition-all ${
                  color === c ? 'ring-2 ring-offset-2 ring-offset-[#1a1a2e] scale-110' : 'hover:scale-110'
                }`}
                style={{ backgroundColor: c, outlineColor: color === c ? c : undefined }}
              />
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-1.5">Техническое задание</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-white/20 transition-colors resize-none"
            placeholder="Опишите ТЗ проекта..."
          />
        </div>

        <button
          type="submit"
          className="w-full bg-white/10 hover:bg-white/15 text-white/90 font-medium py-2.5 rounded-xl transition-colors"
        >
          {initial ? 'Сохранить' : 'Создать проект'}
        </button>
      </form>
    </Modal>
  );
}
