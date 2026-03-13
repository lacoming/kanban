'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PROJECT_COLORS } from '@/types';
import type { GitHubRepo } from '@/lib/github';
import Modal from './Modal';

interface GitHubImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingProjectNames: string[];
  onImport: (repos: { name: string; color: string; description: string }[]) => void;
}

export default function GitHubImportModal({ isOpen, onClose, existingProjectNames, onImport }: GitHubImportModalProps) {
  const [repos, setRepos] = useState<GitHubRepo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [search, setSearch] = useState('');
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setLoading(true);
    setError('');
    setSelected(new Set());
    setSearch('');

    fetch('/api/github/repos')
      .then((res) => {
        if (!res.ok) throw new Error('Не удалось загрузить репозитории');
        return res.json();
      })
      .then((data) => setRepos(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [isOpen]);

  const filteredRepos = repos.filter((r) =>
    r.name.toLowerCase().includes(search.toLowerCase()) ||
    (r.description?.toLowerCase().includes(search.toLowerCase()))
  );

  const existingNames = new Set(existingProjectNames.map((n) => n.toLowerCase()));

  const toggleRepo = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filteredRepos.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filteredRepos.map((r) => r.id)));
    }
  };

  const handleImport = () => {
    setImporting(true);
    const toImport = repos
      .filter((r) => selected.has(r.id))
      .map((r, i) => ({
        name: r.name,
        color: PROJECT_COLORS[i % PROJECT_COLORS.length],
        description: r.description || '',
      }));
    onImport(toImport);
    setImporting(false);
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Импорт из GitHub">
      <div className="w-full max-w-xl">

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 border-2 border-white/20 border-t-white/60 rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="text-red-400 text-sm py-8 text-center">{error}</div>
        )}

        {!loading && !error && (
          <>
            <div className="flex items-center gap-2 mb-3">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск репозиториев..."
                className="flex-1 px-3 py-2 rounded-lg bg-white/[0.06] border border-white/[0.08] text-sm text-white/90 placeholder:text-white/30 outline-none focus:border-white/20"
              />
              <button
                onClick={toggleAll}
                className="px-3 py-2 rounded-lg text-xs font-medium text-white/40 hover:text-white/60 hover:bg-white/5 transition-colors shrink-0"
              >
                {selected.size === filteredRepos.length ? 'Снять все' : 'Выбрать все'}
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-1 scrollbar-thin mb-4">
              <AnimatePresence>
                {filteredRepos.map((repo) => {
                  const alreadyExists = existingNames.has(repo.name.toLowerCase());
                  return (
                    <motion.label
                      key={repo.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                        selected.has(repo.id) ? 'bg-white/[0.06]' : 'hover:bg-white/[0.03]'
                      } ${alreadyExists ? 'opacity-50' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={selected.has(repo.id)}
                        onChange={() => toggleRepo(repo.id)}
                        disabled={alreadyExists}
                        className="mt-1 accent-indigo-500"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-white/80 truncate">{repo.name}</span>
                          {repo.private && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-white/10 text-white/40">private</span>
                          )}
                          {alreadyExists && (
                            <span className="px-1.5 py-0.5 rounded text-[10px] bg-yellow-500/20 text-yellow-400">уже есть</span>
                          )}
                        </div>
                        {repo.description && (
                          <p className="text-xs text-white/30 mt-0.5 line-clamp-2">{repo.description}</p>
                        )}
                        <div className="flex items-center gap-3 mt-1">
                          {repo.language && (
                            <span className="text-[10px] text-white/25">{repo.language}</span>
                          )}
                          {repo.stargazers_count > 0 && (
                            <span className="text-[10px] text-white/25">★ {repo.stargazers_count}</span>
                          )}
                        </div>
                      </div>
                    </motion.label>
                  );
                })}
              </AnimatePresence>

              {filteredRepos.length === 0 && (
                <p className="text-center text-white/30 text-sm py-8">
                  {search ? 'Ничего не найдено' : 'Нет репозиториев'}
                </p>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
              <span className="text-xs text-white/30">
                Выбрано: {selected.size} из {filteredRepos.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg text-xs text-white/40 hover:text-white/60 hover:bg-white/5 transition-colors"
                >
                  Отмена
                </button>
                <button
                  onClick={handleImport}
                  disabled={selected.size === 0 || importing}
                  className="px-4 py-2 rounded-lg text-xs font-medium bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {importing ? 'Импорт...' : `Импортировать (${selected.size})`}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
