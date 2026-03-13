'use client';

import { useState } from 'react';
import { Task } from '@/types';
import Modal from './Modal';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (title: string, description: string, deadline: string, priority: Task['priority']) => void;
  initial?: Task;
}

export default function TaskForm({ isOpen, onClose, onSubmit, initial }: TaskFormProps) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [deadline, setDeadline] = useState(
    initial?.deadline ? new Date(initial.deadline).toISOString().slice(0, 16) : ''
  );
  const [priority, setPriority] = useState<Task['priority']>(initial?.priority || 'medium');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !deadline) return;
    onSubmit(title.trim(), description, new Date(deadline).toISOString(), priority);
    if (!initial) {
      setTitle('');
      setDescription('');
      setDeadline('');
      setPriority('medium');
    }
    onClose();
  };

  const priorities: { value: Task['priority']; label: string }[] = [
    { value: 'low', label: 'Низкий' },
    { value: 'medium', label: 'Средний' },
    { value: 'high', label: 'Высокий' },
  ];

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initial ? 'Редактировать задачу' : 'Новая задача'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-white/60 mb-1.5">Название</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-white/20 transition-colors"
            placeholder="Что нужно сделать?"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-1.5">Описание</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none focus:border-white/20 transition-colors resize-none"
            placeholder="Подробности задачи..."
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-1.5">Дедлайн</label>
          <input
            type="datetime-local"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-white/20 transition-colors [color-scheme:dark]"
          />
        </div>

        <div>
          <label className="block text-sm text-white/60 mb-2">Приоритет</label>
          <div className="flex gap-2">
            {priorities.map((p) => (
              <button
                key={p.value}
                type="button"
                onClick={() => setPriority(p.value)}
                className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                  priority === p.value
                    ? p.value === 'high'
                      ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/30'
                      : p.value === 'medium'
                      ? 'bg-blue-500/20 text-blue-400 ring-1 ring-blue-500/30'
                      : 'bg-slate-500/20 text-slate-400 ring-1 ring-slate-500/30'
                    : 'bg-white/5 text-white/40 hover:bg-white/10'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-white/10 hover:bg-white/15 text-white/90 font-medium py-2.5 rounded-xl transition-colors"
        >
          {initial ? 'Сохранить' : 'Создать задачу'}
        </button>
      </form>
    </Modal>
  );
}
